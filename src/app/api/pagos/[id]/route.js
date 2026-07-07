// Consulta del estado de una operación. Mientras esté pendiente reconsulta al
// banco, y cuando el banco reporta desenlace la confirma y la deja cerrada en
// la base. Los errores del banco no revientan, la operación sigue pendiente.

import { obtenerAdaptador } from '../../../../lib/pasarelas/index.js'
import { obtenerOperacion, actualizarOperacion } from '../../../../lib/operaciones.js'

function vistaPublica(operacion) {
  return {
    idOperacion: operacion.id,
    referencia: operacion.referencia,
    estado: operacion.estado,
    mensaje: operacion.mensaje,
    montoUsd: operacion.montoUsd,
    montoBs: operacion.montoBs,
    tasaBcv: operacion.tasaBcv,
    bancoCliente: operacion.bancoCliente,
    telefonoCliente: operacion.telefonoCliente,
    cedulaCliente: operacion.cedulaCliente,
    referenciaBanco: operacion.referenciaBanco,
    items: operacion.items,
    creadaEn: operacion.creadaEn,
    actualizadaEn: operacion.actualizadaEn,
  }
}

export async function GET(request, { params }) {
  const { id } = await params
  const operacion = obtenerOperacion(id)

  if (!operacion) {
    return Response.json({ error: 'Operación no encontrada' }, { status: 404 })
  }

  if (operacion.estado !== 'pendiente' || !operacion.idOperacionBanco) {
    return Response.json(vistaPublica(operacion))
  }

  try {
    const adaptador = obtenerAdaptador(operacion.adaptador)
    const consulta = await adaptador.consultarPago(operacion.idOperacionBanco)

    if (consulta.estado === 'pendiente') {
      return Response.json(vistaPublica(operacion))
    }

    const cierre = await adaptador.confirmarPago(operacion.idOperacionBanco)
    const actualizada = actualizarOperacion(operacion.id, {
      estado: cierre.estado,
      mensaje: cierre.mensaje,
      referenciaBanco: consulta.referenciaBanco,
    })
    return Response.json(vistaPublica(actualizada))
  } catch {
    return Response.json(vistaPublica(operacion))
  }
}
