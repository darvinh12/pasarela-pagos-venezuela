// Contrato común de toda pasarela. Cada adaptador en este directorio exporta
// iniciarPago, consultarPago y confirmarPago con estas formas exactas:
//
// iniciarPago({ montoBs, referencia, telefonoCliente, cedulaCliente, bancoCliente })
//   → { idOperacion, estado: 'pendiente' | 'aprobado' | 'rechazado', mensaje }
//
// consultarPago(idOperacion)
//   → { idOperacion, estado, montoBs, fecha, referenciaBanco }
//
// confirmarPago(idOperacion)
//   → { idOperacion, estado: 'aprobado' | 'rechazado', mensaje }
//
// Ningún adaptador expone códigos ni detalles propios del banco hacia afuera.

export const ESTADOS = ['pendiente', 'aprobado', 'rechazado']

export const BANCOS = [
  { codigo: '0102', nombre: 'Banco de Venezuela' },
  { codigo: '0105', nombre: 'Mercantil' },
  { codigo: '0108', nombre: 'BBVA Provincial' },
  { codigo: '0134', nombre: 'Banesco' },
  { codigo: '0172', nombre: 'Bancamiga' },
  { codigo: '0191', nombre: 'BNC' },
]

const PATRON_MONTO = /^\d+\.\d{2}$/
const PATRON_TELEFONO = /^04(12|14|16|24|26)\d{7}$/
const PATRON_CEDULA = /^([VE])-?(\d{6,9})$/i

// Valida solo los datos que escribe el cliente en el formulario. El checkout
// la usa en el navegador y validarDatosPago la reutiliza en el servidor.
export function validarDatosCliente({ telefonoCliente, cedulaCliente, bancoCliente } = {}) {
  const errores = {}

  if (typeof telefonoCliente !== 'string' || !PATRON_TELEFONO.test(telefonoCliente)) {
    errores.telefonoCliente = 'El teléfono debe ser un móvil venezolano de 11 dígitos, por ejemplo 04141234567'
  }

  let cedulaNormalizada = null
  if (typeof cedulaCliente === 'string') {
    const coincidencia = cedulaCliente.trim().match(PATRON_CEDULA)
    if (coincidencia) {
      cedulaNormalizada = `${coincidencia[1].toUpperCase()}${coincidencia[2]}`
    }
  }
  if (!cedulaNormalizada) {
    errores.cedulaCliente = 'La cédula debe tener el formato V12345678 o E12345678'
  }

  if (!BANCOS.some((banco) => banco.codigo === bancoCliente)) {
    errores.bancoCliente = 'Selecciona un banco emisor válido'
  }

  if (Object.keys(errores).length > 0) {
    return { valido: false, errores }
  }

  return {
    valido: true,
    datos: { telefonoCliente, cedulaCliente: cedulaNormalizada, bancoCliente },
  }
}

export function validarDatosPago(datos = {}) {
  const { montoBs, referencia } = datos
  const errores = {}

  if (typeof montoBs !== 'string' || !PATRON_MONTO.test(montoBs) || montoBs === '0.00') {
    errores.montoBs = 'El monto debe ser un string en bolívares con dos decimales y mayor que cero'
  }

  if (typeof referencia !== 'string' || referencia.trim() === '') {
    errores.referencia = 'La referencia de la orden es obligatoria'
  }

  const cliente = validarDatosCliente(datos)
  if (!cliente.valido) {
    Object.assign(errores, cliente.errores)
  }

  if (Object.keys(errores).length > 0) {
    return { valido: false, errores }
  }

  return {
    valido: true,
    datos: {
      montoBs,
      referencia: referencia.trim(),
      ...cliente.datos,
    },
  }
}
