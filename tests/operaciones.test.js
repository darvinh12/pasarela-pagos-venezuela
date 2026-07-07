import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import os from 'node:os'

process.env.PASARELA_DB = path.join(os.tmpdir(), `pasarela-test-${process.pid}-${Date.now()}.db`)

const {
  crearOperacion,
  actualizarOperacion,
  obtenerOperacion,
  listarOperaciones,
} = await import('../src/lib/operaciones.js')

const base = {
  referencia: 'ORD-TEST01',
  adaptador: 'mock',
  montoUsd: '12.50',
  montoBs: '1293.75',
  tasaBcv: '103.50',
  telefono: '04141234567',
  cedula: 'V12345678',
  banco: '0102',
  items: [{ id: 'lampara-teide', nombre: 'Lámpara Teide', precioUsd: '12.50', cantidad: 1 }],
}

test('crearOperacion registra pendiente con datos enmascarados', () => {
  const operacion = crearOperacion(base)
  assert.ok(operacion.id)
  assert.equal(operacion.estado, 'pendiente')
  assert.equal(operacion.telefonoCliente, '0414*****67')
  assert.equal(operacion.cedulaCliente, 'V******78')
  assert.equal(operacion.montoBs, '1293.75')
  assert.deepEqual(operacion.items, base.items)
  assert.ok(operacion.creadaEn)
})

test('obtenerOperacion devuelve lo guardado y null si no existe', () => {
  const creada = crearOperacion(base)
  const leida = obtenerOperacion(creada.id)
  assert.deepEqual(leida, creada)
  assert.equal(obtenerOperacion('no-existe'), null)
})

test('actualizarOperacion cambia estado, mensaje y referencias del banco', () => {
  const creada = crearOperacion(base)
  const actualizada = actualizarOperacion(creada.id, {
    estado: 'aprobado',
    mensaje: 'Pago aprobado',
    idOperacionBanco: 'MOCK-A-5000-1-129375-1234',
    referenciaBanco: '0000011234',
  })
  assert.equal(actualizada.estado, 'aprobado')
  assert.equal(actualizada.mensaje, 'Pago aprobado')
  assert.equal(actualizada.idOperacionBanco, 'MOCK-A-5000-1-129375-1234')
  assert.equal(actualizada.referenciaBanco, '0000011234')
  assert.ok(actualizada.actualizadaEn >= creada.actualizadaEn)
})

test('listarOperaciones ordena descendente y respeta el límite', () => {
  for (let i = 0; i < 5; i++) {
    crearOperacion({ ...base, referencia: `ORD-LISTA${i}` })
  }
  const lista = listarOperaciones({ limite: 3 })
  assert.equal(lista.length, 3)
  assert.ok(lista[0].creadaEn >= lista[1].creadaEn)
  assert.ok(lista[1].creadaEn >= lista[2].creadaEn)
})
