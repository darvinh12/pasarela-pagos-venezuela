import test from 'node:test'
import assert from 'node:assert/strict'
import { iniciarPago, consultarPago, confirmarPago } from '../src/lib/pasarelas/mock.js'

const datos = {
  montoBs: '1293.75',
  referencia: 'ORD-TEST01',
  telefonoCliente: '04141234567',
  cedulaCliente: 'V12345678',
  bancoCliente: '0102',
}

function idViejo(desenlace, centavos = 129375) {
  const creadoEn = Date.now() - 60000
  return `MOCK-${desenlace}-5000-${creadoEn}-${centavos}-1234`
}

test('iniciarPago devuelve pendiente con id parseable', async () => {
  const resultado = await iniciarPago(datos)
  assert.equal(resultado.estado, 'pendiente')
  assert.ok(resultado.mensaje)
  const partes = resultado.idOperacion.split('-')
  assert.equal(partes[0], 'MOCK')
  assert.ok(['A', 'R', 'P'].includes(partes[1]))
  assert.equal(partes[4], '129375')
})

test('el desenlace es estable ante la misma entrada', async () => {
  const uno = await iniciarPago(datos)
  const dos = await iniciarPago(datos)
  assert.equal(uno.idOperacion.split('-')[1], dos.idOperacion.split('-')[1])
  assert.equal(uno.idOperacion.split('-')[2], dos.idOperacion.split('-')[2])
})

test('teléfono terminado en 00 fuerza rechazo y en 99 queda pendiente', async () => {
  const rechazado = await iniciarPago({ ...datos, telefonoCliente: '04141234500' })
  assert.equal(rechazado.idOperacion.split('-')[1], 'R')
  const eterno = await iniciarPago({ ...datos, telefonoCliente: '04141234599' })
  assert.equal(eterno.idOperacion.split('-')[1], 'P')
})

test('la tasa de rechazo del entorno manda sobre el hash', async () => {
  process.env.MOCK_TASA_RECHAZO = '1'
  const rechazado = await iniciarPago(datos)
  assert.equal(rechazado.idOperacion.split('-')[1], 'R')
  process.env.MOCK_TASA_RECHAZO = '0'
  const aprobado = await iniciarPago(datos)
  assert.equal(aprobado.idOperacion.split('-')[1], 'A')
  delete process.env.MOCK_TASA_RECHAZO
})

test('datos inválidos devuelven rechazado con mensaje', async () => {
  const resultado = await iniciarPago({ ...datos, telefonoCliente: '123' })
  assert.equal(resultado.estado, 'rechazado')
  assert.equal(resultado.idOperacion, null)
  assert.ok(resultado.mensaje)
})

test('consultarPago responde pendiente antes del retardo', async () => {
  const inicio = await iniciarPago(datos)
  const consulta = await consultarPago(inicio.idOperacion)
  assert.equal(consulta.estado, 'pendiente')
})

test('consultarPago resuelve aprobado o rechazado pasado el retardo', async () => {
  const aprobado = await consultarPago(idViejo('A'))
  assert.equal(aprobado.estado, 'aprobado')
  assert.equal(aprobado.montoBs, '1293.75')
  assert.ok(aprobado.fecha)
  assert.ok(aprobado.referenciaBanco)

  const rechazado = await consultarPago(idViejo('R'))
  assert.equal(rechazado.estado, 'rechazado')

  const eterno = await consultarPago(idViejo('P'))
  assert.equal(eterno.estado, 'pendiente')
})

test('consultarPago lanza ante un id desconocido', async () => {
  await assert.rejects(() => consultarPago('BASURA-123'), /desconocida/i)
})

test('confirmarPago cierra con el desenlace y castiga lo no resuelto', async () => {
  const aprobado = await confirmarPago(idViejo('A'))
  assert.equal(aprobado.estado, 'aprobado')
  assert.ok(aprobado.mensaje)

  const rechazado = await confirmarPago(idViejo('R'))
  assert.equal(rechazado.estado, 'rechazado')

  const vencido = await confirmarPago(idViejo('P'))
  assert.equal(vencido.estado, 'rechazado')
  assert.match(vencido.mensaje, /tiempo/i)
})
