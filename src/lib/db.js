import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS operaciones (
    id TEXT PRIMARY KEY,
    referencia TEXT NOT NULL,
    adaptador TEXT NOT NULL,
    id_operacion_banco TEXT,
    monto_usd TEXT NOT NULL,
    monto_bs TEXT NOT NULL,
    tasa_bcv TEXT NOT NULL,
    estado TEXT NOT NULL CHECK (estado IN ('pendiente', 'aprobado', 'rechazado')),
    mensaje TEXT,
    telefono_cliente TEXT NOT NULL,
    cedula_cliente TEXT NOT NULL,
    banco_cliente TEXT NOT NULL,
    referencia_banco TEXT,
    items TEXT NOT NULL,
    creada_en TEXT NOT NULL,
    actualizada_en TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_operaciones_creada_en ON operaciones (creada_en DESC);
`

// Singleton en globalThis para que el hot reload de Next no abra conexiones nuevas.
export function obtenerDb() {
  if (!globalThis.__pasarelaDb) {
    const ruta = process.env.PASARELA_DB ?? path.join(process.cwd(), 'data', 'pasarela.db')
    mkdirSync(path.dirname(ruta), { recursive: true })
    const db = new Database(ruta)
    db.pragma('journal_mode = WAL')
    db.exec(ESQUEMA)
    globalThis.__pasarelaDb = db
  }
  return globalThis.__pasarelaDb
}
