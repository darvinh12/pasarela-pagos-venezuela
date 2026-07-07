'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useCarrito } from './CarritoProvider.js'
import { formatearBs, formatearUsd, usdABs } from '../lib/moneda.js'
import IconoProducto from './IconoProducto.js'

export default function Carrito() {
  const { detalle, totalUsd, tasaBcv, abierto, setAbierto, cambiarCantidad, quitar } = useCarrito()
  const botonCerrarRef = useRef(null)

  useEffect(() => {
    if (!abierto) return
    botonCerrarRef.current?.focus()
    const alTeclear = (evento) => {
      if (evento.key === 'Escape') setAbierto(false)
    }
    document.addEventListener('keydown', alTeclear)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', alTeclear)
      document.body.style.overflow = ''
    }
  }, [abierto, setAbierto])

  return (
    <div aria-hidden={!abierto} className={abierto ? '' : 'pointer-events-none'}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Cerrar carrito"
        onClick={() => setAbierto(false)}
        className={`fixed inset-0 z-50 bg-carbon/40 transition-opacity duration-300 ${
          abierto ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-marfil shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          abierto ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-arena px-6 py-5">
          <h2 className="font-display text-lg">Tu carrito</h2>
          <button
            ref={botonCerrarRef}
            type="button"
            onClick={() => setAbierto(false)}
            className="rounded-full p-2 text-humo transition-colors hover:bg-crema hover:text-carbon"
            aria-label="Cerrar carrito"
          >
            <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {detalle.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="grid size-16 place-items-center rounded-full bg-crema">
              <ShoppingBag className="size-7 text-humo" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="font-display text-lg">Todavía no llevas nada</p>
            <p className="text-sm text-humo">
              Agrega productos del catálogo para probar el cobro C2P de punta a punta.
            </p>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              className="mt-2 rounded-full border border-carbon px-5 py-2 text-sm transition-transform active:scale-[0.97]"
            >
              Seguir mirando
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-arena overflow-y-auto px-6">
              {detalle.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-4">
                  <div
                    className={`grid size-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${item.tono}`}
                  >
                    <IconoProducto nombre={item.icono} className="size-6 text-carbon/70" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.nombre}</p>
                    <p className="text-sm text-humo">{formatearUsd(item.precioUsd)}</p>
                  </div>
                  <div className="flex items-center gap-1 rounded-full border border-arena">
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(item.id, item.cantidad - 1)}
                      className="p-1.5 text-humo transition-colors hover:text-carbon"
                      aria-label={`Quitar una unidad de ${item.nombre}`}
                    >
                      <Minus className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                    <span className="w-6 text-center font-mono text-sm" aria-live="polite">
                      {item.cantidad}
                    </span>
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(item.id, item.cantidad + 1)}
                      className="p-1.5 text-humo transition-colors hover:text-carbon"
                      aria-label={`Agregar una unidad de ${item.nombre}`}
                    >
                      <Plus className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => quitar(item.id)}
                    className="p-1.5 text-humo transition-colors hover:text-rechazado"
                    aria-label={`Eliminar ${item.nombre} del carrito`}
                  >
                    <Trash2 className="size-4" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="border-t border-arena px-6 py-5">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-humo">Subtotal</dt>
                  <dd className="font-mono">{formatearUsd(totalUsd)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-humo">Estimado en bolívares</dt>
                  <dd className="font-mono">{formatearBs(usdABs(totalUsd, tasaBcv))}</dd>
                </div>
              </dl>
              <p className="mt-2 text-xs text-humo">
                El monto en bolívares se congela con la tasa BCV al iniciar el pago.
              </p>
              <Link
                href="/checkout"
                onClick={() => setAbierto(false)}
                className="mt-4 block rounded-full bg-carbon py-3 text-center text-sm font-medium text-marfil transition-transform active:scale-[0.98]"
              >
                Ir al checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
