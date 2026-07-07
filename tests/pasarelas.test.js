import test from 'node:test'
import assert from 'node:assert/strict'
import { obtenerAdaptador } from '../src/lib/pasarelas/index.js'

test('sin variable de entorno el adaptador activo es el mock', () => {
  delete process.env.PASARELA_ACTIVA
  const adaptador = obtenerAdaptador()
  assert.equal(adaptador.nombre, 'mock')
  assert.equal(typeof adaptador.iniciarPago, 'function')
  assert.equal(typeof adaptador.consultarPago, 'function')
  assert.equal(typeof adaptador.confirmarPago, 'function')
})

test('PASARELA_ACTIVA selecciona el adaptador', () => {
  process.env.PASARELA_ACTIVA = 'mock'
  assert.equal(obtenerAdaptador().nombre, 'mock')
  delete process.env.PASARELA_ACTIVA
})

test('un adaptador inexistente lanza un error claro', () => {
  process.env.PASARELA_ACTIVA = 'banco-inexistente'
  assert.throws(() => obtenerAdaptador(), /banco-inexistente/)
  delete process.env.PASARELA_ACTIVA
})
