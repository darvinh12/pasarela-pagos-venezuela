'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, ArrowLeft, Clock3, Info, LoaderCircle, ShoppingBag } from 'lucide-react'
import { useCarrito } from './CarritoProvider.js'
import EstadoPago from './EstadoPago.js'
import IconoProducto from './IconoProducto.js'
import { BANCOS, validarDatosCliente } from '../lib/pasarelas/contrato.js'
import { formatearBs, formatearUsd, usdABs } from '../lib/moneda.js'

const MAX_INTENTOS = 40

function Campo({ etiqueta, ayuda, error, children }) {
  return (
    <div className="flex flex-col gap-2">
      {etiqueta}
      {children}
      {error ? (
        <p className="flex items-center gap-1.5 text-sm text-rechazado" role="alert">
          <AlertCircle className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          {error}
        </p>
      ) : (
        ayuda && <p className="text-xs text-humo">{ayuda}</p>
      )}
    </div>
  )
}

export default function CheckoutCliente({ tasaBcv }) {
  const router = useRouter()
  const { detalle, totalUsd, hidratado, vaciar, tasaBcv: tasaContexto } = useCarrito()
  // El contexto trae la tasa en vivo; el prop del servidor es el respaldo inicial.
  const tasaVigente = tasaContexto ?? tasaBcv

  const [fase, setFase] = useState('formulario')
  const [telefono, setTelefono] = useState('')
  const [cedula, setCedula] = useState('')
  const [banco, setBanco] = useState('')
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [operacion, setOperacion] = useState(null)
  const [itemsCongelados, setItemsCongelados] = useState(null)
  const [intentos, setIntentos] = useState(0)

  useEffect(() => {
    if (fase !== 'esperando' || !operacion) return

    let activo = true
    let intento = 0
    const controlador = new AbortController()

    const intervalo = setInterval(async () => {
      intento += 1
      if (activo) setIntentos(intento)
      try {
        const respuesta = await fetch(`/api/pagos/${operacion.idOperacion}`, {
          signal: controlador.signal,
        })
        if (!respuesta.ok || !activo) return
        const datos = await respuesta.json()

        if (datos.estado !== 'pendiente') {
          clearInterval(intervalo)
          if (datos.estado === 'aprobado') vaciar()
          router.push(`/confirmacion/${operacion.idOperacion}`)
          return
        }
        if (intento >= MAX_INTENTOS) {
          clearInterval(intervalo)
          setFase('vencido')
        }
      } catch {
        // Falla de red puntual, el próximo tick vuelve a intentar.
      }
    }, 3000)

    return () => {
      activo = false
      controlador.abort()
      clearInterval(intervalo)
    }
  }, [fase, operacion, router, vaciar])

  async function manejarEnvio(evento) {
    evento.preventDefault()
    setErrorGeneral('')

    const datosCliente = {
      telefonoCliente: telefono.replace(/[\s-]/g, ''),
      cedulaCliente: cedula.replace(/[\s.]/g, ''),
      bancoCliente: banco,
    }

    const validacion = validarDatosCliente(datosCliente)
    if (!validacion.valido) {
      setErrores(validacion.errores)
      return
    }

    setErrores({})
    setFase('enviando')

    try {
      const respuesta = await fetch('/api/pagos', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          items: detalle.map((item) => ({ id: item.id, cantidad: item.cantidad })),
          cliente: {
            telefono: validacion.datos.telefonoCliente,
            cedula: validacion.datos.cedulaCliente,
            banco: validacion.datos.bancoCliente,
          },
        }),
      })
      const datos = await respuesta.json()

      if (respuesta.status === 400) {
        setErrores(datos.errores ?? {})
        setErrorGeneral(datos.errores?.items ?? datos.errores?.general ?? '')
        setFase('formulario')
        return
      }
      if (!respuesta.ok) {
        setErrorGeneral(datos.error ?? 'No se pudo iniciar el pago. Intenta de nuevo.')
        setFase('formulario')
        return
      }

      setOperacion(datos)
      setItemsCongelados(detalle)
      setIntentos(0)
      setFase('esperando')
    } catch {
      setErrorGeneral('Sin conexión con el servidor. Revisa tu red e intenta de nuevo.')
      setFase('formulario')
    }
  }

  if (!hidratado) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-16 md:px-8">
        <div className="max-w-xl space-y-4" aria-hidden="true">
          <div className="h-8 w-2/3 animate-pulse rounded-full bg-arena" />
          <div className="h-4 w-full animate-pulse rounded-full bg-arena" />
          <div className="h-4 w-5/6 animate-pulse rounded-full bg-arena" />
          <div className="h-40 w-full animate-pulse rounded-3xl bg-arena" />
        </div>
      </div>
    )
  }

  if (fase === 'formulario' && detalle.length === 0) {
    return (
      <div className="mx-auto flex max-w-[1400px] flex-col items-center px-4 py-24 text-center md:px-8">
        <div className="grid size-16 place-items-center rounded-full bg-arena">
          <ShoppingBag className="size-7 text-humo" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <h1 className="mt-6 font-display text-3xl">El carrito está vacío</h1>
        <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-humo">
          Para probar el checkout agrega al menos un producto del catálogo. Todo el flujo de cobro
          funciona de punta a punta con el banco de prueba.
        </p>
        <Link
          href="/"
          className="mt-8 flex items-center gap-2 rounded-full bg-carbon px-6 py-3 text-sm font-medium text-marfil transition-transform active:scale-[0.98]"
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" />
          Volver al catálogo
        </Link>
      </div>
    )
  }

  const montoBsMostrado = operacion?.montoBs ?? usdABs(totalUsd, tasaVigente)

  return (
    <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-12 md:px-8 lg:grid-cols-12 lg:py-16">
      <div className="lg:col-span-7">
        {fase === 'esperando' ? (
          <EstadoPago operacion={operacion} intentos={intentos} maxIntentos={MAX_INTENTOS} />
        ) : fase === 'vencido' ? (
          <section className="rounded-3xl border border-arena bg-marfil p-8 md:p-10">
            <div className="grid size-14 place-items-center rounded-full bg-pendiente/10">
              <Clock3 className="size-7 text-pendiente" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-display text-3xl tracking-tight">El tiempo se agotó</h1>
            <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-humo">
              No recibimos la aprobación del banco en dos minutos. La operación{' '}
              <span className="font-mono text-carbon">{operacion.referencia}</span> quedó pendiente,
              no se cobró nada todavía. Puedes reconsultarla cuando quieras.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/confirmacion/${operacion.idOperacion}`}
                className="rounded-full bg-carbon px-6 py-3 text-sm font-medium text-marfil transition-transform active:scale-[0.98]"
              >
                Ver estado de la operación
              </Link>
              <Link
                href="/"
                className="rounded-full border border-carbon px-6 py-3 text-sm transition-transform active:scale-[0.98]"
              >
                Volver al catálogo
              </Link>
            </div>
          </section>
        ) : (
          <section>
            <p className="text-xs uppercase tracking-[0.2em] text-humo">Checkout</p>
            <h1 className="mt-3 font-display text-3xl tracking-tight md:text-4xl">
              Paga con C2P desde tu banco
            </h1>
            <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-humo">
              Escribe los datos con los que tu banco identifica tu cuenta. Te llegará una solicitud
              de cobro y la apruebas con tu clave dinámica, sin tarjetas.
            </p>

            {errorGeneral && (
              <p
                className="mt-6 flex items-start gap-2 rounded-2xl border border-rechazado/30 bg-rechazado/5 px-4 py-3 text-sm text-rechazado"
                role="alert"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                {errorGeneral}
              </p>
            )}

            <form onSubmit={manejarEnvio} noValidate className="mt-8 grid max-w-lg gap-6">
              <Campo
                etiqueta={
                  <label htmlFor="telefono" className="text-sm font-medium">
                    Teléfono afiliado a pago móvil
                  </label>
                }
                ayuda="Once dígitos, por ejemplo 04141234567"
                error={errores.telefonoCliente}
              >
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="04141234567"
                  value={telefono}
                  onChange={(evento) => setTelefono(evento.target.value)}
                  className="rounded-2xl border border-arena bg-marfil px-4 py-3 font-mono text-base placeholder:text-humo/60"
                  aria-invalid={Boolean(errores.telefonoCliente)}
                />
              </Campo>

              <Campo
                etiqueta={
                  <label htmlFor="cedula" className="text-sm font-medium">
                    Cédula del titular
                  </label>
                }
                ayuda="Con la letra adelante, por ejemplo V12345678"
                error={errores.cedulaCliente}
              >
                <input
                  id="cedula"
                  name="cedula"
                  type="text"
                  autoComplete="off"
                  placeholder="V12345678"
                  value={cedula}
                  onChange={(evento) => setCedula(evento.target.value)}
                  className="rounded-2xl border border-arena bg-marfil px-4 py-3 font-mono text-base uppercase placeholder:normal-case placeholder:text-humo/60"
                  aria-invalid={Boolean(errores.cedulaCliente)}
                />
              </Campo>

              <Campo
                etiqueta={
                  <label htmlFor="banco" className="text-sm font-medium">
                    Banco emisor
                  </label>
                }
                ayuda="El banco desde el que aprobarás la solicitud"
                error={errores.bancoCliente}
              >
                <select
                  id="banco"
                  name="banco"
                  value={banco}
                  onChange={(evento) => setBanco(evento.target.value)}
                  className="appearance-none rounded-2xl border border-arena bg-marfil px-4 py-3 text-base"
                  aria-invalid={Boolean(errores.bancoCliente)}
                >
                  <option value="">Selecciona tu banco</option>
                  {BANCOS.map((opcion) => (
                    <option key={opcion.codigo} value={opcion.codigo}>
                      {opcion.codigo} · {opcion.nombre}
                    </option>
                  ))}
                </select>
              </Campo>

              <button
                type="submit"
                disabled={fase === 'enviando'}
                className="mt-2 flex items-center justify-center gap-2 rounded-full bg-carbon px-6 py-3.5 text-sm font-medium text-marfil transition-transform active:scale-[0.98] disabled:opacity-60"
              >
                {fase === 'enviando' ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" strokeWidth={2} aria-hidden="true" />
                    Enviando solicitud al banco...
                  </>
                ) : (
                  <>Pagar {formatearBs(montoBsMostrado)}</>
                )}
              </button>
            </form>

            <aside className="mt-10 flex max-w-lg items-start gap-3 rounded-2xl border border-arena bg-crema px-4 py-3.5 text-xs leading-relaxed text-humo">
              <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <p>
                Modo demostración con banco de prueba. Un teléfono terminado en 00 rechaza el pago,
                terminado en 99 lo deja vencer, y cualquier otro lo aprueba a los pocos segundos.
              </p>
            </aside>
          </section>
        )}
      </div>

      <aside className="lg:col-span-5">
        <div className="rounded-3xl border border-arena bg-marfil p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-lg">Resumen de la orden</h2>
          <ul className="mt-4 divide-y divide-arena">
            {(itemsCongelados ?? detalle).map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <div className={`grid size-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${item.tono}`}>
                  <IconoProducto nombre={item.icono} className="size-5 text-carbon/70" />
                </div>
                <p className="flex-1 truncate text-sm">{item.nombre}</p>
                <p className="font-mono text-xs text-humo">×{item.cantidad}</p>
                <p className="font-mono text-sm">{formatearUsd(item.precioUsd)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-arena pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-humo">Subtotal</dt>
              <dd className="font-mono">{formatearUsd(operacion?.montoUsd ?? totalUsd)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-humo">Tasa BCV</dt>
              <dd className="font-mono">Bs {operacion?.tasaBcv ?? tasaVigente} / USD</dd>
            </div>
            <div className="flex items-baseline justify-between pt-2">
              <dt className="font-medium">Total a pagar</dt>
              <dd className="font-display text-2xl">{formatearBs(montoBsMostrado)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-humo">
            {operacion
              ? `Monto congelado en la orden ${operacion.referencia}.`
              : 'El monto en bolívares se congela al iniciar el pago.'}
          </p>
        </div>
      </aside>
    </div>
  )
}
