import test from 'node:test'
import assert from 'node:assert/strict'
import { permitirPeticion } from '../src/lib/rate-limit.js'

test('permite hasta el límite y bloquea la siguiente', () => {
  const clave = `ip-limite-${Date.now()}`
  for (let i = 0; i < 8; i++) {
    assert.equal(permitirPeticion(clave), true, `la petición ${i + 1} debía pasar`)
  }
  assert.equal(permitirPeticion(clave), false)
})

test('claves distintas no comparten ventana', () => {
  const clave = `ip-a-${Date.now()}`
  for (let i = 0; i < 8; i++) permitirPeticion(clave)
  assert.equal(permitirPeticion(`ip-b-${Date.now()}`), true)
})

test('la ventana expira y vuelve a permitir', async () => {
  const clave = `ip-ventana-${Date.now()}`
  const opciones = { limite: 2, ventanaMs: 100 }
  assert.equal(permitirPeticion(clave, opciones), true)
  assert.equal(permitirPeticion(clave, opciones), true)
  assert.equal(permitirPeticion(clave, opciones), false)
  await new Promise((resolver) => setTimeout(resolver, 150))
  assert.equal(permitirPeticion(clave, opciones), true)
})
