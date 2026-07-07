'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowDown, ShieldCheck } from 'lucide-react'
import { gsap, ScrollTrigger } from '../lib/gsap.js'
import TarjetaProducto from './TarjetaProducto.js'

// Anchos por posición sobre una grilla de 6 columnas. La asimetría es
// deliberada: ancho destacado, tríada, par invertido y cierre a todo lo ancho.
const SPANS = [
  'lg:col-span-4',
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-4',
  'lg:col-span-6',
]

export default function Catalogo({ productos }) {
  const contenedorRef = useRef(null)

  useEffect(() => {
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hero-revela', {
          y: 42,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.1,
        })
        ScrollTrigger.batch('.tarjeta-revela', {
          start: 'top 88%',
          once: true,
          onEnter: (lote) =>
            gsap.fromTo(
              lote,
              { y: 44, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08 }
            ),
        })
      })
    }, contenedorRef)

    return () => {
      ctx.revert()
      mm.revert()
    }
  }, [])

  return (
    <div ref={contenedorRef}>
      <section className="mx-auto max-w-[1400px] px-4 pt-16 pb-20 md:px-8 md:pt-24 md:pb-28">
        <div className="max-w-3xl">
          <p className="hero-revela text-xs uppercase tracking-[0.22em] text-humo">
            Meridiano · Casa y escritorio
          </p>
          <h1 className="hero-revela mt-5 font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
            Objetos que
            <br />
            se quedan contigo.
          </h1>
          <p className="hero-revela mt-6 max-w-[52ch] text-base leading-relaxed text-humo">
            Esta tienda es una demostración, los productos son ficticios. Lo que sí es real es el
            checkout, cobra en bolívares a través de una pasarela C2P conectada por un adaptador
            intercambiable de banco.
          </p>
          <div className="hero-revela mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#catalogo"
              className="flex items-center gap-2 rounded-full bg-carbon px-6 py-3 text-sm font-medium text-marfil transition-transform active:scale-[0.98]"
            >
              Ver el catálogo
              <ArrowDown className="size-4" strokeWidth={1.5} aria-hidden="true" />
            </a>
            <span className="flex items-center gap-2 text-sm text-humo">
              <ShieldCheck className="size-4 text-aprobado" strokeWidth={1.5} aria-hidden="true" />
              Pago C2P aprobado desde tu propio banco
            </span>
          </div>
        </div>
      </section>

      <section id="catalogo" className="mx-auto max-w-[1400px] scroll-mt-24 px-4 pb-24 md:px-8">
        <div className="mb-8 flex items-end justify-between border-t border-arena pt-8">
          <h2 className="font-display text-2xl md:text-3xl">Catálogo</h2>
          <p className="font-mono text-sm text-humo">{productos.length} piezas</p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {productos.map((producto, indice) => (
            <TarjetaProducto key={producto.id} producto={producto} clase={SPANS[indice] ?? 'lg:col-span-2'} />
          ))}
        </div>
      </section>
    </div>
  )
}
