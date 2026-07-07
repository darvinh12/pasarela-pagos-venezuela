// Banco falso para desarrollar y demostrar la pasarela sin credenciales.
// No guarda estado propio. El desenlace de cada operación queda codificado en
// el idOperacion con el formato MOCK-<A|R|P>-<retardoMs>-<creadoEnMs>-<centavos>-<sufijo>,
// así el simulador sobrevive recargas del servidor y siempre responde igual.
//
// Atajos para demostraciones:
//   teléfono terminado en 00 → la solicitud siempre se rechaza
//   teléfono terminado en 99 → la solicitud nunca se aprueba (queda pendiente)
//   el resto se decide con un hash estable contra MOCK_TASA_RECHAZO (default 0.2)

import { validarDatosPago } from './contrato.js'
import { aCentavos, deCentavos } from '../moneda.js'

export const nombre = 'mock'

function hashCadena(texto) {
  let hash = 0
  for (let i = 0; i < texto.length; i++) {
    hash = (hash * 31 + texto.charCodeAt(i)) >>> 0
  }
  return hash
}

function tasaRechazo() {
  const valor = Number.parseFloat(process.env.MOCK_TASA_RECHAZO ?? '0.2')
  if (Number.isNaN(valor) || valor < 0 || valor > 1) return 0.2
  return valor
}

function parsearId(idOperacion) {
  const partes = typeof idOperacion === 'string' ? idOperacion.split('-') : []
  const [prefijo, desenlace, retardoMs, creadoEnMs, centavos, sufijo] = partes
  const valido =
    partes.length === 6 &&
    prefijo === 'MOCK' &&
    ['A', 'R', 'P'].includes(desenlace) &&
    /^\d+$/.test(retardoMs) &&
    /^\d+$/.test(creadoEnMs) &&
    /^\d+$/.test(centavos) &&
    /^\d+$/.test(sufijo)

  if (!valido) {
    throw new Error(`Operación desconocida para el adaptador mock: ${idOperacion}`)
  }

  return {
    desenlace,
    retardoMs: Number(retardoMs),
    creadoEnMs: Number(creadoEnMs),
    centavos: Number(centavos),
    sufijo,
  }
}

function resolver(idOperacion) {
  const { desenlace, retardoMs, creadoEnMs, centavos, sufijo } = parsearId(idOperacion)
  const resueltoEn = creadoEnMs + retardoMs
  const yaResolvio = Date.now() >= resueltoEn && desenlace !== 'P'

  let estado = 'pendiente'
  if (yaResolvio) estado = desenlace === 'A' ? 'aprobado' : 'rechazado'

  return {
    estado,
    montoBs: deCentavos(centavos),
    fecha: new Date(resueltoEn).toISOString(),
    referenciaBanco: yaResolvio ? `${String(creadoEnMs).slice(-6)}${sufijo}` : null,
  }
}

export async function iniciarPago(datos) {
  const validacion = validarDatosPago(datos)
  if (!validacion.valido) {
    const detalle = Object.values(validacion.errores)[0]
    return { idOperacion: null, estado: 'rechazado', mensaje: detalle }
  }

  const { montoBs, referencia, telefonoCliente } = validacion.datos
  const semilla = hashCadena(`${referencia}|${telefonoCliente}`)

  let desenlace
  if (telefonoCliente.endsWith('00')) desenlace = 'R'
  else if (telefonoCliente.endsWith('99')) desenlace = 'P'
  else desenlace = semilla % 100 < tasaRechazo() * 100 ? 'R' : 'A'

  const retardoMs = 4000 + (semilla % 6001)
  const sufijo = String(semilla % 10000).padStart(4, '0')
  const idOperacion = `MOCK-${desenlace}-${retardoMs}-${Date.now()}-${aCentavos(montoBs)}-${sufijo}`

  return {
    idOperacion,
    estado: 'pendiente',
    mensaje: 'Solicitud C2P enviada. El cliente debe aprobarla desde su banco con su clave dinámica.',
  }
}

export async function consultarPago(idOperacion) {
  const { estado, montoBs, fecha, referenciaBanco } = resolver(idOperacion)
  return { idOperacion, estado, montoBs, fecha, referenciaBanco }
}

export async function confirmarPago(idOperacion) {
  const { estado } = resolver(idOperacion)

  if (estado === 'aprobado') {
    return { idOperacion, estado, mensaje: 'Pago aprobado por el cliente desde su banco.' }
  }
  if (estado === 'rechazado') {
    return { idOperacion, estado, mensaje: 'La solicitud fue rechazada por el cliente o por el banco emisor.' }
  }
  return { idOperacion, estado: 'rechazado', mensaje: 'La operación no fue aprobada a tiempo.' }
}
