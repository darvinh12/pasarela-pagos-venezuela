'use client'

import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { useCarrito } from './CarritoProvider.js'

export default function Header() {
  const { cantidadTotal, setAbierto, hidratado } = useCarrito()

  return (
    <header className="sticky top-0 z-40 border-b border-arena bg-crema/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-4 md:px-8">
        <div className="flex items-baseline gap-3">
          <Link href="/" className="font-display text-xl tracking-tight">
            Meridiano
          </Link>
          <span className="hidden rounded-full border border-arena px-2.5 py-0.5 text-[11px] uppercase tracking-[0.14em] text-humo sm:inline">
            Demo de pasarela
          </span>
        </div>

        <nav className="flex items-center gap-2" aria-label="Principal">
          <Link
            href="/operaciones"
            className="rounded-full px-3 py-2 text-sm text-humo transition-colors hover:text-carbon"
          >
            Operaciones
          </Link>
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="relative flex items-center gap-2 rounded-full bg-carbon px-4 py-2 text-sm text-marfil transition-transform active:scale-[0.97]"
          >
            <ShoppingBag className="size-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Carrito</span>
            {hidratado && cantidadTotal > 0 && (
              <span
                className="grid size-5 place-items-center rounded-full bg-ambar text-[11px] font-semibold text-marfil"
                aria-label={`${cantidadTotal} productos en el carrito`}
              >
                {cantidadTotal}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  )
}
