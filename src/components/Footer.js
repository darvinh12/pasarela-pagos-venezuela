'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

function formatearFecha(iso) {
  try {
    return new Intl.DateTimeFormat('es-VE', { dateStyle: 'long' }).format(new Date(iso))
  } catch {
    return null
  }
}

export default function Footer({ tasaBcv }) {
  const [tasa, setTasa] = useState({ tasa: tasaBcv, fecha: null, fuente: 'entorno' })

  useEffect(() => {
    const controlador = new AbortController()
    fetch('/api/tasa', { signal: controlador.signal })
      .then((respuesta) => (respuesta.ok ? respuesta.json() : null))
      .then((datos) => {
        if (datos?.tasa) setTasa(datos)
      })
      .catch(() => {
        // Sin tasa en vivo se mantiene la del servidor.
      })
    return () => controlador.abort()
  }, [])

  const enVivo = tasa.fuente === 'bcv'
  const fecha = tasa.fecha ? formatearFecha(tasa.fecha) : null

  return (
    <footer className="border-t border-arena bg-marfil">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-12 md:grid-cols-3 md:px-8">
        <div>
          <p className="font-display text-lg">Meridiano</p>
          <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-humo">
            Tienda ficticia para validar la pasarela de pagos venezolana. Ningún producto existe y
            ningún cargo es real mientras el adaptador activo sea el banco de prueba.
          </p>
        </div>
        <div className="text-sm">
          <p className="text-xs uppercase tracking-[0.18em] text-humo">Enlaces</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href="/" className="text-humo transition-colors hover:text-carbon">
                Catálogo
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="text-humo transition-colors hover:text-carbon">
                Checkout
              </Link>
            </li>
            <li>
              <Link href="/operaciones" className="text-humo transition-colors hover:text-carbon">
                Panel de operaciones
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="text-xs uppercase tracking-[0.18em] text-humo">Pasarela</p>
          <ul className="mt-3 space-y-2 text-humo">
            <li>
              Tasa BCV{enVivo ? '' : ' de referencia'}:{' '}
              <span className="font-mono text-carbon">Bs {tasa.tasa} por USD</span>
            </li>
            {enVivo && fecha && <li className="text-xs">Actualizada por el BCV el {fecha}</li>}
            <li>Método de cobro: C2P con clave dinámica</li>
            <li>Adaptador activo: banco de prueba</li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
