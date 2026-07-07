// Única puerta de entrada de los cobros. El navegador manda ids de producto,
// cantidades y datos del cliente. Los precios, la tasa y la referencia se
// resuelven aquí, y el banco solo se toca a través del adaptador activo.

import { obtenerAdaptador } from '../../../lib/pasarelas/index.js'
import { validarDatosPago } from '../../../lib/pasarelas/contrato.js'
import { obtenerProducto } from '../../../lib/productos.js'
import { crearOperacion, actualizarOperacion } from '../../../lib/operaciones.js'
import { permitirPeticion } from '../../../lib/rate-limit.js'
import { aCentavos, deCentavos, usdABs } from '../../../lib/moneda.js'
import { obtenerTasaBcv } from '../../../lib/tasa-bcv.js'

function validarItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { errores: { items: 'El carrito está vacío' } }
  }

  const detalle = []
  let totalCentavosUsd = 0

  for (const item of items) {
    const producto = obtenerProducto(item?.id)
    const cantidad = item?.cantidad
    if (!producto) {
      return { errores: { items: `El producto "${item?.id}" no existe en el catálogo` } }
    }
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) {
      return { errores: { items: `Cantidad inválida para ${producto.nombre}` } }
    }
    totalCentavosUsd += aCentavos(producto.precioUsd) * cantidad
    detalle.push({ id: producto.id, nombre: producto.nombre, precioUsd: producto.precioUsd, cantidad })
  }

  return { detalle, montoUsd: deCentavos(totalCentavosUsd) }
}

function generarReferencia() {
  return `ORD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
}

export async function POST(request) {
  const ip = (request.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim()
  if (!permitirPeticion(`pagos:${ip}`)) {
    return Response.json({ error: 'Demasiadas solicitudes, espera un minuto e intenta de nuevo' }, { status: 429 })
  }

  let cuerpo
  try {
    cuerpo = await request.json()
  } catch {
    return Response.json({ errores: { general: 'El cuerpo de la petición no es JSON válido' } }, { status: 400 })
  }

  const { items, cliente } = cuerpo ?? {}

  const validacionItems = validarItems(items)
  if (validacionItems.errores) {
    return Response.json({ errores: validacionItems.errores }, { status: 400 })
  }

  const { tasa: tasaBcv } = await obtenerTasaBcv()
  const montoUsd = validacionItems.montoUsd
  const montoBs = usdABs(montoUsd, tasaBcv)
  const referencia = generarReferencia()

  const validacionCliente = validarDatosPago({
    montoBs,
    referencia,
    telefonoCliente: cliente?.telefono,
    cedulaCliente: cliente?.cedula,
    bancoCliente: cliente?.banco,
  })
  if (!validacionCliente.valido) {
    return Response.json({ errores: validacionCliente.errores }, { status: 400 })
  }

  const adaptador = obtenerAdaptador()
  const operacion = crearOperacion({
    referencia,
    adaptador: adaptador.nombre,
    montoUsd,
    montoBs,
    tasaBcv,
    telefono: validacionCliente.datos.telefonoCliente,
    cedula: validacionCliente.datos.cedulaCliente,
    banco: validacionCliente.datos.bancoCliente,
    items: validacionItems.detalle,
  })

  let resultado
  try {
    resultado = await adaptador.iniciarPago(validacionCliente.datos)
  } catch {
    // El banco no respondió. La operación queda pendiente y se puede reconsultar.
    resultado = {
      idOperacion: null,
      estado: 'pendiente',
      mensaje: 'El banco no respondió al iniciar el cobro. La operación quedó pendiente.',
    }
  }

  const actualizada = actualizarOperacion(operacion.id, {
    estado: resultado.estado,
    mensaje: resultado.mensaje,
    idOperacionBanco: resultado.idOperacion,
  })

  return Response.json({
    idOperacion: actualizada.id,
    estado: actualizada.estado,
    mensaje: actualizada.mensaje,
    referencia: actualizada.referencia,
    montoUsd: actualizada.montoUsd,
    montoBs: actualizada.montoBs,
    tasaBcv: actualizada.tasaBcv,
  })
}
