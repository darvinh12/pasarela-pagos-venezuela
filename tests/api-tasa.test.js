import test from 'node:test'
import assert from 'node:assert/strict'

process.env.TASA_BCV = '103.50'

const { GET } = await import('../src/app/api/tasa/route.js')

const fetchOriginal = globalThis.fetch

test.afterEach(() => {
  globalThis.fetch = fetchOriginal
})

test('GET /api/tasa devuelve la tasa en vivo con su fecha y fuente', async () => {
  globalThis.__tasaBcv = { valor: null, expira: 0 }
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ promedio: 674.9305, fechaActualizacion: '2026-07-07T00:00:00-04:00' }),
  })

  const respuesta = await GET()
  assert.equal(respuesta.status, 200)
  const cuerpo = await respuesta.json()
  assert.equal(cuerpo.tasa, '674.93')
  assert.equal(cuerpo.fuente, 'bcv')
  assert.equal(cuerpo.fecha, '2026-07-07T00:00:00-04:00')
})

test('GET /api/tasa responde con el respaldo si la fuente cae', async () => {
  globalThis.__tasaBcv = { valor: null, expira: 0 }
  globalThis.fetch = async () => {
    throw new Error('sin red')
  }

  const respuesta = await GET()
  assert.equal(respuesta.status, 200)
  const cuerpo = await respuesta.json()
  assert.equal(cuerpo.tasa, '103.50')
  assert.equal(cuerpo.fuente, 'entorno')
})
