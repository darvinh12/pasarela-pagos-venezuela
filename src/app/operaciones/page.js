import Link from 'next/link'
import { Inbox } from 'lucide-react'
import { listarOperaciones } from '../../lib/operaciones.js'
import { formatearBs } from '../../lib/moneda.js'
import EstadoBadge from '../../components/EstadoBadge.js'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Operaciones',
}

function formatearFecha(iso) {
  return new Intl.DateTimeFormat('es-VE', { dateStyle: 'short', timeStyle: 'medium' }).format(
    new Date(iso)
  )
}

export default function PaginaOperaciones() {
  const operaciones = listarOperaciones({ limite: 50 })

  return (
    <main id="contenido" className="min-h-[100dvh]">
      <div className="mx-auto max-w-[1400px] px-4 py-12 md:px-8 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-humo">Panel interno</p>
            <h1 className="mt-3 font-display text-3xl tracking-tight md:text-4xl">Operaciones</h1>
            <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-humo">
              Registro de cada intento de cobro contra la pasarela, con su estado y los datos del
              cliente enmascarados. Las últimas 50 operaciones, de la más reciente a la más vieja.
            </p>
          </div>
          <p className="font-mono text-sm text-humo">{operaciones.length} registradas</p>
        </div>

        {operaciones.length === 0 ? (
          <div className="mt-16 flex flex-col items-center rounded-3xl border border-dashed border-arena py-20 text-center">
            <div className="grid size-16 place-items-center rounded-full bg-arena">
              <Inbox className="size-7 text-humo" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="mt-5 font-display text-xl">Todavía no hay operaciones</p>
            <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-humo">
              Cuando alguien complete un checkout, cada intento de cobro aparecerá aquí con su
              estado final.
            </p>
            <Link
              href="/"
              className="mt-6 rounded-full bg-carbon px-6 py-3 text-sm font-medium text-marfil transition-transform active:scale-[0.98]"
            >
              Ir al catálogo
            </Link>
          </div>
        ) : (
          <div className="mt-10 overflow-x-auto rounded-3xl border border-arena bg-marfil">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-arena text-left text-xs uppercase tracking-[0.14em] text-humo">
                  <th scope="col" className="px-5 py-4 font-medium">Fecha</th>
                  <th scope="col" className="px-5 py-4 font-medium">Referencia</th>
                  <th scope="col" className="px-5 py-4 font-medium">Cliente</th>
                  <th scope="col" className="px-5 py-4 font-medium">Adaptador</th>
                  <th scope="col" className="px-5 py-4 text-right font-medium">Monto</th>
                  <th scope="col" className="px-5 py-4 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-arena">
                {operaciones.map((operacion) => (
                  <tr key={operacion.id} className="transition-colors hover:bg-crema/60">
                    <td className="px-5 py-4 font-mono text-xs text-humo">
                      {formatearFecha(operacion.creadaEn)}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/confirmacion/${operacion.id}`}
                        className="font-mono text-xs underline-offset-4 hover:underline"
                      >
                        {operacion.referencia}
                      </Link>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-humo">
                      {operacion.telefonoCliente}
                    </td>
                    <td className="px-5 py-4 text-xs text-humo">{operacion.adaptador}</td>
                    <td className="px-5 py-4 text-right font-mono">{formatearBs(operacion.montoBs)}</td>
                    <td className="px-5 py-4">
                      <EstadoBadge estado={operacion.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
