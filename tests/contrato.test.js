import test from 'node:test'
import assert from 'node:assert/strict'
import { ESTADOS, BANCOS, validarDatosPago, validarDatosCliente } from '../src/lib/pasarelas/contrato.js'

const datosValidos = {
  montoBs: '1293.75',
  referencia: 'ORD-ABC123',
  telefonoCliente: '04141234567',
  cedulaCliente: 'V-12345678',
  bancoCliente: '0102',
}

test('ESTADOS expone exactamente los tres valores del contrato', () => {
  assert.deepEqual(ESTADOS, ['pendiente', 'aprobado', 'rechazado'])
})

test('BANCOS incluye los códigos previstos', () => {
  const codigos = BANCOS.map((banco) => banco.codigo)
  for (const codigo of ['0102', '0105', '0108', '0134', '0172', '0191']) {
    assert.ok(codigos.includes(codigo), `falta el banco ${codigo}`)
  }
})

test('datos válidos pasan y la cédula queda normalizada', () => {
  const resultado = validarDatosPago(datosValidos)
  assert.equal(resultado.valido, true)
  assert.equal(resultado.datos.cedulaCliente, 'V12345678')
  assert.equal(resultado.datos.telefonoCliente, '04141234567')
  assert.equal(resultado.datos.montoBs, '1293.75')
})

test('cédula en minúscula y sin guion también normaliza', () => {
  const resultado = validarDatosPago({ ...datosValidos, cedulaCliente: 'e1234567' })
  assert.equal(resultado.valido, true)
  assert.equal(resultado.datos.cedulaCliente, 'E1234567')
})

test('monto cero o mal formado se rechaza', () => {
  for (const montoBs of ['0.00', '12.5', '-1.00', '', undefined]) {
    const resultado = validarDatosPago({ ...datosValidos, montoBs })
    assert.equal(resultado.valido, false)
    assert.ok(resultado.errores.montoBs)
  }
})

test('referencia vacía se rechaza', () => {
  const resultado = validarDatosPago({ ...datosValidos, referencia: '' })
  assert.equal(resultado.valido, false)
  assert.ok(resultado.errores.referencia)
})

test('teléfono con prefijo no móvil o largo incorrecto se rechaza', () => {
  for (const telefonoCliente of ['04001234567', '0414123456', '041412345678', '4141234567']) {
    const resultado = validarDatosPago({ ...datosValidos, telefonoCliente })
    assert.equal(resultado.valido, false)
    assert.ok(resultado.errores.telefonoCliente)
  }
})

test('cédula inválida se rechaza', () => {
  for (const cedulaCliente of ['X123', 'V-12', '12345678', '']) {
    const resultado = validarDatosPago({ ...datosValidos, cedulaCliente })
    assert.equal(resultado.valido, false)
    assert.ok(resultado.errores.cedulaCliente)
  }
})

test('banco fuera de la lista se rechaza', () => {
  const resultado = validarDatosPago({ ...datosValidos, bancoCliente: '9999' })
  assert.equal(resultado.valido, false)
  assert.ok(resultado.errores.bancoCliente)
})

test('validarDatosCliente valida solo los campos del cliente', () => {
  const ok = validarDatosCliente({
    telefonoCliente: '04141234567',
    cedulaCliente: 'v-12345678',
    bancoCliente: '0134',
  })
  assert.equal(ok.valido, true)
  assert.equal(ok.datos.cedulaCliente, 'V12345678')

  const mal = validarDatosCliente({ telefonoCliente: '123', cedulaCliente: 'X', bancoCliente: '9999' })
  assert.equal(mal.valido, false)
  assert.ok(mal.errores.telefonoCliente)
  assert.ok(mal.errores.cedulaCliente)
  assert.ok(mal.errores.bancoCliente)
})

test('los errores acumulan todos los campos fallidos a la vez', () => {
  const resultado = validarDatosPago({})
  assert.equal(resultado.valido, false)
  for (const campo of ['montoBs', 'referencia', 'telefonoCliente', 'cedulaCliente', 'bancoCliente']) {
    assert.ok(resultado.errores[campo], `falta error de ${campo}`)
  }
})
