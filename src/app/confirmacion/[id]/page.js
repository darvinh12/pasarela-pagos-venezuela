import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CheckCircle2, Clock3, XCircle } from 'lucide-react'
import { obtenerOperacion } from '../../../lib/operaciones.js'
import { BANCOS } from '../../../lib/pasarelas/contrato.js'
import { formatearBs, formatearUsd } from '../../../lib/moneda.js'
import EstadoBadge from '../../../components/EstadoBadge.js'
import Reconsultar from '../../../components/Reconsultar.js'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Confirmación',
}

const CABECERAS = {
  aprobado: {
    Icono: CheckCircle2,
    clases: 'bg-aprobado/10 text-aprobado',
    titulo: 'Pago aprobado',
    detalle: 'El banco confirmó el cobro. Gracias por probar la pasarela de punta a punta.',
  },
  rechazado: {
    Icono: XCircle,
    clases: 'bg-rechazado/10 text-rechazado',
    titulo: 'Pago rechazado',
    detalle: 'El banco no aprobó la operación. No se realizó ningún cargo.',
  },
  pendiente: {
    Icono: Clock3,
    clases: 'bg-pendiente/10 text-pendiente',
    titulo: 'Pago pendiente',
    detalle: 'El banco todavía no reporta un desenlace. Puedes reconsultar cuando quieras.',
  },
}

function formatearFecha(iso) {
  return new Intl.DateTimeFormat('es-VE', { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(iso)
  )
}

export default async function PaginaConfirmacion({ params }) {
  const { id } = await params
  const operacion = obtenerOperacion(id)
  if (!operacion) notFound()

  const cabecera = CABECERAS[operacion.estado] ?? CABECERAS.pendiente
  const banco = BANCOS.find((entrada) => entrada.codigo === operacion.bancoCliente)

  return (
    <main id="contenido" className="min-h-[100dvh]">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-12 md:px-8 lg:grid-cols-12 lg:py-16">
        <section className="lg:col-span-7">
          <div className={`grid size-16 place-items-center rounded-full ${cabecera.clases}`}>
            <cabecera.Icono className="size-8" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <h1 className="mt-6 font-display text-4xl tracking-tight md:text-5xl">{cabecera.titulo}</h1>
          <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-humo">{cabecera.detalle}</p>
          {operacion.mensaje && (
            <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-humo">
              Mensaje del banco: {operacion.mensaje}
            </p>
          )}

          <dl className="mt-10 grid max-w-lg grid-cols-1 gap-x-8 gap-y-5 border-t border-arena pt-8 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-humo">Referencia</dt>
              <dd className="mt-1 font-mono">{operacion.referencia}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-humo">Estado</dt>
              <dd className="mt-1">
                <EstadoBadge estado={operacion.estado} />
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-humo">Fecha</dt>
              <dd className="mt-1">{formatearFecha(operacion.actualizadaEn)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-humo">Referencia del banco</dt>
              <dd className="mt-1 font-mono">{operacion.referenciaBanco ?? 'Sin asignar'}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-humo">Banco emisor</dt>
              <dd className="mt-1">{banco ? banco.nombre : operacion.bancoCliente}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-humo">Cliente</dt>
              <dd className="mt-1 font-mono">
                {operacion.telefonoCliente} · {operacion.cedulaCliente}
              </dd>
            </div>
          </dl>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            {operacion.estado === 'pendiente' && <Reconsultar idOperacion={operacion.id} />}
            <Link
              href="/"
              className="flex items-center gap-2 rounded-full bg-carbon px-6 py-3 text-sm font-medium text-marfil transition-transform active:scale-[0.98]"
            >
              <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" />
              Volver al catálogo
            </Link>
          </div>
        </section>

        <aside className="lg:col-span-5">
          <div className="rounded-3xl border border-arena bg-marfil p-6">
            <h2 className="font-display text-lg">Detalle de la orden</h2>
            <ul className="mt-4 divide-y divide-arena">
              {operacion.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3 text-sm">
                  <p className="flex-1 truncate">{item.nombre}</p>
                  <p className="font-mono text-xs text-humo">×{item.cantidad}</p>
                  <p className="font-mono">{formatearUsd(item.precioUsd)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-arena pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-humo">Subtotal</dt>
                <dd className="font-mono">{formatearUsd(operacion.montoUsd)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-humo">Tasa BCV congelada</dt>
                <dd className="font-mono">Bs {operacion.tasaBcv} / USD</dd>
              </div>
              <div className="flex items-baseline justify-between pt-2">
                <dt className="font-medium">Total</dt>
                <dd className="font-display text-2xl">{formatearBs(operacion.montoBs)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </main>
  )
}
