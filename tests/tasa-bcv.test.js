import test from 'node:test'
import assert from 'node:assert/strict'

process.env.TASA_BCV = '103.50'
process.env.TASA_BCV_TTL_MS = '30000'

const { obtenerTasaBcv } = await import('../src/lib/tasa-bcv.js')

const fetchOriginal = globalThis.fetch

function reiniciar() {
  globalThis.__tasaBcv = { valor: null, expira: 0 }
}

function fetchExitoso(promedio, fecha = '2026-07-07T00:00:00-04:00') {
  return async () => ({
    ok: true,
    json: async () => ({ fuente: 'oficial', promedio, fechaActualizacion: fecha }),
  })
}

test.afterEach(() => {
  globalThis.fetch = fetchOriginal
})

test('devuelve la tasa en vivo de la fuente y la redondea a dos decimales', async () => {
  reiniciar()
  globalThis.fetch = fetchExitoso(674.9305)
  const resultado = await obtenerTasaBcv()
  assert.equal(resultado.tasa, '674.93')
  assert.equal(resultado.fuente, 'bcv')
  assert.equal(resultado.enVivo, true)
  assert.equal(resultado.fecha, '2026-07-07T00:00:00-04:00')
})

test('cachea el valor y no vuelve a llamar a la fuente dentro del TTL', async () => {
  reiniciar()
  let llamadas = 0
  globalThis.fetch = async () => {
    llamadas += 1
    return { ok: true, json: async () => ({ promedio: 700.0, fechaActualizacion: 'x' }) }
  }
  await obtenerTasaBcv()
  await obtenerTasaBcv()
  assert.equal(llamadas, 1)
})

test('forzar salta la caché y vuelve a consultar', async () => {
  reiniciar()
  let llamadas = 0
  globalThis.fetch = async () => {
    llamadas += 1
    return { ok: true, json: async () => ({ promedio: 700.0, fechaActualizacion: 'x' }) }
  }
  await obtenerTasaBcv()
  await obtenerTasaBcv({ forzar: true })
  assert.equal(llamadas, 2)
})

test('si la fuente falla y no hay caché, cae a la tasa del entorno', async () => {
  reiniciar()
  globalThis.fetch = async () => {
    throw new Error('sin red')
  }
  const resultado = await obtenerTasaBcv()
  assert.equal(resultado.tasa, '103.50')
  assert.equal(resultado.fuente, 'entorno')
  assert.equal(resultado.enVivo, false)
})

test('si la fuente falla pero hay caché previa, conserva el último valor bueno', async () => {
  reiniciar()
  globalThis.fetch = fetchExitoso(674.9305)
  await obtenerTasaBcv()
  globalThis.fetch = async () => {
    throw new Error('sin red')
  }
  const resultado = await obtenerTasaBcv({ forzar: true })
  assert.equal(resultado.tasa, '674.93')
  assert.equal(resultado.enVivo, false)
})

test('una respuesta con promedio inválido cae al respaldo', async () => {
  reiniciar()
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ promedio: null }) })
  const resultado = await obtenerTasaBcv()
  assert.equal(resultado.tasa, '103.50')
  assert.equal(resultado.fuente, 'entorno')
})

test('un estado HTTP no ok cae al respaldo', async () => {
  reiniciar()
  globalThis.fetch = async () => ({ ok: false, status: 503, json: async () => ({}) })
  const resultado = await obtenerTasaBcv()
  assert.equal(resultado.fuente, 'entorno')
})
