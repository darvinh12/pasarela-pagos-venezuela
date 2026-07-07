import test from 'node:test'
import assert from 'node:assert/strict'
import {
  aCentavos,
  deCentavos,
  usdABs,
  sumarMontos,
  formatearBs,
  formatearUsd,
  numeroAMonto,
} from '../src/lib/moneda.js'

test('aCentavos convierte string con dos decimales a entero', () => {
  assert.equal(aCentavos('12.50'), 1250)
  assert.equal(aCentavos('0.01'), 1)
  assert.equal(aCentavos('0.00'), 0)
  assert.equal(aCentavos('1293.75'), 129375)
})

test('aCentavos rechaza formatos inválidos', () => {
  for (const invalido of ['12.5', '12', '12.505', '-1.00', 'abc', '', null, 12.5]) {
    assert.throws(() => aCentavos(invalido), /Monto inválido/)
  }
})

test('deCentavos vuelve a string con dos decimales', () => {
  assert.equal(deCentavos(1250), '12.50')
  assert.equal(deCentavos(5), '0.05')
  assert.equal(deCentavos(0), '0.00')
  assert.equal(deCentavos(129375), '1293.75')
})

test('usdABs congela la conversión con redondeo half-up', () => {
  assert.equal(usdABs('12.50', '103.50'), '1293.75')
  assert.equal(usdABs('0.01', '103.50'), '1.04')
  assert.equal(usdABs('100.00', '103.50'), '10350.00')
})

test('sumarMontos acumula sin errores de flotante', () => {
  assert.equal(sumarMontos(['10.00', '2.50']), '12.50')
  assert.equal(sumarMontos(['0.10', '0.20']), '0.30')
  assert.equal(sumarMontos([]), '0.00')
})

test('numeroAMonto redondea un número a string con dos decimales', () => {
  assert.equal(numeroAMonto(674.9305), '674.93')
  assert.equal(numeroAMonto(103.5), '103.50')
  assert.equal(numeroAMonto(103.505), '103.51')
  assert.equal(numeroAMonto(1), '1.00')
})

test('numeroAMonto rechaza valores no positivos o no finitos', () => {
  for (const invalido of [0, -1, NaN, Infinity, '103.50', null, undefined]) {
    assert.throws(() => numeroAMonto(invalido), /Número inválido/)
  }
})

test('formatearBs y formatearUsd usan formato venezolano', () => {
  assert.equal(formatearBs('1293.75'), 'Bs 1.293,75')
  assert.equal(formatearBs('10350.00'), 'Bs 10.350,00')
  assert.equal(formatearUsd('12.50'), '$12,50')
  assert.equal(formatearUsd('1250.00'), '$1.250,00')
})
