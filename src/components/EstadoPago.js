'use client'

import { CheckCircle2, Smartphone, Timer } from 'lucide-react'
import { formatearBs } from '../lib/moneda.js'

function formatearRestante(segundos) {
  const minutos = Math.floor(segundos / 60)
  const resto = String(segundos % 60).padStart(2, '0')
  return `${minutos}:${resto}`
}

export default function EstadoPago({ operacion, intentos, maxIntentos }) {
  const restante = Math.max(0, (maxIntentos - intentos) * 3)

  return (
    <section
      aria-live="polite"
      className="rounded-3xl border border-arena bg-marfil p-8 md:p-10"
    >
      <p className="text-xs uppercase tracking-[0.2em] text-humo">Orden {operacion.referencia}</p>
      <h1 className="mt-3 font-display text-3xl tracking-tight md:text-4xl">
        Aprueba el pago desde tu banco
      </h1>
      <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-humo">
        Enviamos una solicitud de cobro C2P por {formatearBs(operacion.montoBs)}. Entra a tu banco,
        busca la solicitud de Meridiano y apruébala con tu clave dinámica.
      </p>

      <ol className="mt-8 space-y-5">
        <li className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-aprobado" strokeWidth={1.5} aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Solicitud enviada al banco</p>
            <p className="text-sm text-humo">El cobro quedó registrado con la tasa congelada.</p>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <span className="relative mt-1 flex size-4 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-pendiente/50 motion-reduce:animate-none" />
            <span className="relative inline-flex size-4 rounded-full bg-pendiente" />
          </span>
          <div>
            <p className="text-sm font-medium">Esperando tu aprobación</p>
            <p className="flex items-center gap-1.5 text-sm text-humo">
              <Smartphone className="size-4" strokeWidth={1.5} aria-hidden="true" />
              Aprueba la solicitud en la app o el SMS de tu banco emisor.
            </p>
          </div>
        </li>
        <li className="flex items-start gap-3 opacity-60">
          <Timer className="mt-0.5 size-5 shrink-0 text-humo" strokeWidth={1.5} aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Confirmación automática</p>
            <p className="text-sm text-humo">
              Consultamos al banco cada 3 segundos. Tiempo restante{' '}
              <span className="font-mono text-carbon">{formatearRestante(restante)}</span>
            </p>
          </div>
        </li>
      </ol>

      <p className="mt-8 text-xs text-humo">
        No cierres esta página. Si el tiempo se agota, la operación queda pendiente y puedes
        reconsultarla después.
      </p>
    </section>
  )
}
