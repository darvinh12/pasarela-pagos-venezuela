'use client'

import { Plus } from 'lucide-react'
import { useCarrito } from './CarritoProvider.js'
import { formatearUsd } from '../lib/moneda.js'
import IconoProducto from './IconoProducto.js'

export default function TarjetaProducto({ producto, clase = '' }) {
  const { agregar } = useCarrito()

  return (
    <article
      className={`tarjeta-revela group flex flex-col overflow-hidden rounded-3xl border border-arena bg-marfil ${clase}`}
    >
      <div
        className={`relative grid h-44 place-items-center overflow-hidden bg-gradient-to-br md:h-52 ${producto.tono}`}
      >
        <IconoProducto
          nombre={producto.icono}
          className="size-16 text-carbon/60 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-3 md:size-20"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <h3 className="font-display text-lg leading-snug">{producto.nombre}</h3>
        <p className="text-sm leading-relaxed text-humo">{producto.descripcion}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <p className="font-mono text-base">{formatearUsd(producto.precioUsd)}</p>
          <button
            type="button"
            onClick={() => agregar(producto.id)}
            className="flex items-center gap-1.5 rounded-full border border-carbon px-4 py-2 text-sm transition-all hover:bg-carbon hover:text-marfil active:scale-[0.96]"
          >
            <Plus className="size-4" strokeWidth={1.5} aria-hidden="true" />
            Agregar
          </button>
        </div>
      </div>
    </article>
  )
}
