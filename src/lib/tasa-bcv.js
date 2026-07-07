// Obtiene la tasa oficial BCV de una fuente pública (DolarAPI por defecto),
// la cachea en memoria y cae a la tasa del entorno si la fuente no responde.
// La tasa que devuelve es la que /api/pagos congela en la orden al crearla.
//
// Devuelve siempre { tasa, fecha, fuente, enVivo }:
//   tasa   string con dos decimales, por ejemplo "674.93"
//   fecha  fecha de actualización que reporta la fuente, o null
//   fuente 'bcv' cuando el dato vino de la fuente, 'entorno' cuando es respaldo
//   enVivo true solo si esta llamada acaba de traer el dato de la fuente

import { numeroAMonto } from './moneda.js'

const FUENTE_DEFAULT = 'https://ve.dolarapi.com/v1/dolares/oficial'
const TTL_DEFAULT_MS = 30 * 60 * 1000
const TIMEOUT_MS = 4000

function tasaRespaldo() {
  return process.env.TASA_BCV ?? '103.50'
}

function cache() {
  if (!globalThis.__tasaBcv) {
    globalThis.__tasaBcv = { valor: null, expira: 0 }
  }
  return globalThis.__tasaBcv
}

async function consultarFuente() {
  const url = process.env.TASA_BCV_URL ?? FUENTE_DEFAULT
  const controlador = new AbortController()
  const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_MS)
  try {
    const respuesta = await fetch(url, { signal: controlador.signal, cache: 'no-store' })
    if (!respuesta.ok) {
      throw new Error(`La fuente de tasa respondió ${respuesta.status}`)
    }
    const datos = await respuesta.json()
    return {
      tasa: numeroAMonto(datos.promedio),
      fecha: datos.fechaActualizacion ?? null,
      fuente: 'bcv',
      enVivo: true,
    }
  } finally {
    clearTimeout(temporizador)
  }
}

export async function obtenerTasaBcv({ forzar = false } = {}) {
  const registro = cache()
  const ahora = Date.now()

  if (!forzar && registro.valor && ahora < registro.expira) {
    return { ...registro.valor, enVivo: false }
  }

  try {
    const resultado = await consultarFuente()
    const ttl = Number(process.env.TASA_BCV_TTL_MS ?? TTL_DEFAULT_MS)
    registro.valor = { tasa: resultado.tasa, fecha: resultado.fecha, fuente: 'bcv' }
    registro.expira = ahora + (Number.isFinite(ttl) && ttl > 0 ? ttl : TTL_DEFAULT_MS)
    return resultado
  } catch {
    // La fuente cayó. Si tenemos un último valor bueno lo conservamos, si no
    // usamos la tasa del entorno para que el cobro nunca se quede sin tasa.
    if (registro.valor) {
      return { ...registro.valor, enVivo: false }
    }
    return { tasa: tasaRespaldo(), fecha: null, fuente: 'entorno', enVivo: false }
  }
}
