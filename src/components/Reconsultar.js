'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle, RefreshCw } from 'lucide-react'

export default function Reconsultar({ idOperacion }) {
  const router = useRouter()
  const [consultando, setConsultando] = useState(false)
  const [error, setError] = useState('')

  async function reconsultar() {
    setConsultando(true)
    setError('')
    try {
      const respuesta = await fetch(`/api/pagos/${idOperacion}`)
      if (!respuesta.ok) throw new Error('respuesta no válida')
      router.refresh()
    } catch {
      setError('No se pudo consultar al banco. Intenta de nuevo en unos segundos.')
    } finally {
      setConsultando(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={reconsultar}
        disabled={consultando}
        className="flex items-center gap-2 self-start rounded-full border border-carbon px-5 py-2.5 text-sm transition-transform active:scale-[0.97] disabled:opacity-60"
      >
        {consultando ? (
          <LoaderCircle className="size-4 animate-spin" strokeWidth={2} aria-hidden="true" />
        ) : (
          <RefreshCw className="size-4" strokeWidth={1.5} aria-hidden="true" />
        )}
        Reconsultar al banco
      </button>
      {error && (
        <p className="text-sm text-rechazado" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
