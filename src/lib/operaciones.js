// Repositorio de la tabla operaciones. Toda operación se registra antes de
// llamar al banco y se actualiza con su respuesta, así ningún cobro queda sin
// rastro aunque el banco no responda.

import { randomUUID } from 'node:crypto'
import { obtenerDb } from './db.js'
import { mascararTelefono, mascararCedula } from './mascara.js'

function aObjeto(fila) {
  if (!fila) return null
  return {
    id: fila.id,
    referencia: fila.referencia,
    adaptador: fila.adaptador,
    idOperacionBanco: fila.id_operacion_banco,
    montoUsd: fila.monto_usd,
    montoBs: fila.monto_bs,
    tasaBcv: fila.tasa_bcv,
    estado: fila.estado,
    mensaje: fila.mensaje,
    telefonoCliente: fila.telefono_cliente,
    cedulaCliente: fila.cedula_cliente,
    bancoCliente: fila.banco_cliente,
    referenciaBanco: fila.referencia_banco,
    items: JSON.parse(fila.items),
    creadaEn: fila.creada_en,
    actualizadaEn: fila.actualizada_en,
  }
}

export function crearOperacion({ referencia, adaptador, montoUsd, montoBs, tasaBcv, telefono, cedula, banco, items }) {
  const db = obtenerDb()
  const id = randomUUID()
  const ahora = new Date().toISOString()

  db.prepare(
    `INSERT INTO operaciones (
      id, referencia, adaptador, monto_usd, monto_bs, tasa_bcv, estado, mensaje,
      telefono_cliente, cedula_cliente, banco_cliente, items, creada_en, actualizada_en
    ) VALUES (?, ?, ?, ?, ?, ?, 'pendiente', NULL, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    referencia,
    adaptador,
    montoUsd,
    montoBs,
    tasaBcv,
    mascararTelefono(telefono),
    mascararCedula(cedula),
    banco,
    JSON.stringify(items),
    ahora,
    ahora
  )

  return obtenerOperacion(id)
}

export function actualizarOperacion(id, { estado, mensaje, idOperacionBanco, referenciaBanco } = {}) {
  const db = obtenerDb()

  db.prepare(
    `UPDATE operaciones SET
      estado = COALESCE(?, estado),
      mensaje = COALESCE(?, mensaje),
      id_operacion_banco = COALESCE(?, id_operacion_banco),
      referencia_banco = COALESCE(?, referencia_banco),
      actualizada_en = ?
    WHERE id = ?`
  ).run(estado ?? null, mensaje ?? null, idOperacionBanco ?? null, referenciaBanco ?? null, new Date().toISOString(), id)

  return obtenerOperacion(id)
}

export function obtenerOperacion(id) {
  const fila = obtenerDb().prepare('SELECT * FROM operaciones WHERE id = ?').get(id)
  return aObjeto(fila)
}

export function listarOperaciones({ limite = 50 } = {}) {
  const filas = obtenerDb()
    .prepare('SELECT * FROM operaciones ORDER BY creada_en DESC LIMIT ?')
    .all(limite)
  return filas.map(aObjeto)
}
