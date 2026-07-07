import test from 'node:test'
import assert from 'node:assert/strict'
import { mascararTelefono, mascararCedula } from '../src/lib/mascara.js'

test('mascararTelefono conserva prefijo y últimos dos dígitos', () => {
  assert.equal(mascararTelefono('04141234567'), '0414*****67')
  assert.equal(mascararTelefono('04261112233'), '0426*****33')
})

test('mascararCedula conserva letra y últimos dos dígitos', () => {
  assert.equal(mascararCedula('V12345678'), 'V******78')
  assert.equal(mascararCedula('E1234567'), 'E*****67')
})

test('entradas demasiado cortas no se filtran', () => {
  assert.equal(mascararTelefono('123'), '***')
  assert.equal(mascararCedula('V1'), '***')
})
