import { CheckCircle2, Clock3, XCircle } from 'lucide-react'

const ESTILOS = {
  aprobado: {
    texto: 'Aprobado',
    clases: 'bg-aprobado/10 text-aprobado',
    Icono: CheckCircle2,
  },
  rechazado: {
    texto: 'Rechazado',
    clases: 'bg-rechazado/10 text-rechazado',
    Icono: XCircle,
  },
  pendiente: {
    texto: 'Pendiente',
    clases: 'bg-pendiente/10 text-pendiente',
    Icono: Clock3,
  },
}

export default function EstadoBadge({ estado }) {
  const { texto, clases, Icono } = ESTILOS[estado] ?? ESTILOS.pendiente
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${clases}`}>
      <Icono className="size-3.5" strokeWidth={2} aria-hidden="true" />
      {texto}
    </span>
  )
}
