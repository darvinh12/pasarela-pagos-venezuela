import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import os from 'node:os'

process.env.PASARELA_DB = path.join(os.tmpdir(), `pasarela-api-test-${process.pid}-${Date.now()}.db`)
process.env.PASARELA_ACTIVA = 'mock'
process.env.TASA_BCV = '103.50'
process.env.MOCK_TASA_RECHAZO = '0'

// Sin red en las pruebas: la tasa cae al respaldo del entorno (103.50), así los
// montos esperados son estables. Un test puntual inyecta una tasa en vivo.
globalThis.__tasaBcv = { valor: null, expira: 0 }
globalThis.fetch = async () => {
  throw new Error('sin red en test')
}

const { POST } = await import('../src/app/api/pagos/route.js')
const { GET } = await import('../src/app/api/pagos/[id]/route.js')
const { actualizarOperacion, obtenerOperacion } = await import('../src/lib/operaciones.js')

let contadorIp = 0

function peticionPost(body, ip = `10.0.0.${++contadorIp}`) {
  return new Request('http://localhost/api/pagos', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
}

function peticionGet(id) {
  return GET(new Request(`http://localhost/api/pagos/${id}`), { params: Promise.resolve({ id }) })
}

const compraValida = {
  items: [{ id: 'libreta-avila', cantidad: 2 }],
  cliente: { telefono: '04141234511', cedula: 'V-12345678', banco: '0102' },
}

function idBancoViejo(desenlace) {
  return `MOCK-${desenlace}-5000-${Date.now() - 60000}-196650-1234`
}

test('POST crea la operación, congela montos y responde pendiente', async () => {
  const respuesta = await POST(peticionPost(compraValida))
  assert.equal(respuesta.status, 200)
  const cuerpo = await respuesta.json()
  assert.ok(cuerpo.idOperacion)
  assert.equal(cuerpo.estado, 'pendiente')
  assert.match(cuerpo.referencia, /^ORD-/)
  assert.equal(cuerpo.montoUsd, '19.00')
  assert.equal(cuerpo.montoBs, '1966.50')
  assert.equal(cuerpo.tasaBcv, '103.50')

  const guardada = obtenerOperacion(cuerpo.idOperacion)
  assert.equal(guardada.estado, 'pendiente')
  assert.ok(guardada.idOperacionBanco.startsWith('MOCK-A-'))
  assert.equal(guardada.telefonoCliente, '0414*****11')
})

test('POST congela la tasa BCV en vivo cuando la fuente responde', async () => {
  const fetchSinRed = globalThis.fetch
  globalThis.__tasaBcv = { valor: null, expira: 0 }
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ promedio: 674.9305, fechaActualizacion: '2026-07-07T00:00:00-04:00' }),
  })
  try {
    const cuerpo = await (await POST(peticionPost(compraValida))).json()
    assert.equal(cuerpo.tasaBcv, '674.93')
    assert.equal(cuerpo.montoUsd, '19.00')
    assert.equal(cuerpo.montoBs, '12823.67')
  } finally {
    globalThis.fetch = fetchSinRed
    globalThis.__tasaBcv = { valor: null, expira: 0 }
  }
})

test('GET devuelve pendiente mientras el banco no resuelve', async () => {
  const post = await (await POST(peticionPost(compraValida))).json()
  const respuesta = await peticionGet(post.idOperacion)
  assert.equal(respuesta.status, 200)
  const cuerpo = await respuesta.json()
  assert.equal(cuerpo.estado, 'pendiente')
})

test('GET cierra la operación aprobada y la persiste', async () => {
  const post = await (await POST(peticionPost(compraValida))).json()
  actualizarOperacion(post.idOperacion, { idOperacionBanco: idBancoViejo('A') })

  const cuerpo = await (await peticionGet(post.idOperacion)).json()
  assert.equal(cuerpo.estado, 'aprobado')
  assert.ok(cuerpo.referenciaBanco)

  const guardada = obtenerOperacion(post.idOperacion)
  assert.equal(guardada.estado, 'aprobado')

  const relectura = await (await peticionGet(post.idOperacion)).json()
  assert.equal(relectura.estado, 'aprobado')
})

test('GET cierra en rechazado cuando el banco rechaza', async () => {
  const post = await (await POST(peticionPost(compraValida))).json()
  actualizarOperacion(post.idOperacion, { idOperacionBanco: idBancoViejo('R') })

  const cuerpo = await (await peticionGet(post.idOperacion)).json()
  assert.equal(cuerpo.estado, 'rechazado')
  assert.equal(obtenerOperacion(post.idOperacion).estado, 'rechazado')
})

test('POST valida items contra el catálogo del servidor', async () => {
  for (const items of [[], [{ id: 'no-existe', cantidad: 1 }], [{ id: 'libreta-avila', cantidad: 0 }], undefined]) {
    const respuesta = await POST(peticionPost({ ...compraValida, items }))
    assert.equal(respuesta.status, 400)
    const cuerpo = await respuesta.json()
    assert.ok(cuerpo.errores)
  }
})

test('POST valida los datos del cliente', async () => {
  const respuesta = await POST(
    peticionPost({ ...compraValida, cliente: { telefono: '123', cedula: 'X', banco: '9999' } })
  )
  assert.equal(respuesta.status, 400)
  const cuerpo = await respuesta.json()
  assert.ok(cuerpo.errores.telefonoCliente)
  assert.ok(cuerpo.errores.cedulaCliente)
  assert.ok(cuerpo.errores.bancoCliente)
})

test('GET responde 404 ante una operación desconocida', async () => {
  const respuesta = await peticionGet('no-existe')
  assert.equal(respuesta.status, 404)
})

test('POST corta las ráfagas con 429', async () => {
  const ip = '10.9.9.9'
  let ultima
  for (let i = 0; i < 9; i++) {
    ultima = await POST(peticionPost(compraValida, ip))
  }
  assert.equal(ultima.status, 429)
})
