import { Backpack, Boxes, Clock3, Coffee, GlassWater, Headphones, Lamp, NotebookPen } from 'lucide-react'

const ICONOS = {
  Backpack,
  Boxes,
  Clock3,
  Coffee,
  GlassWater,
  Headphones,
  Lamp,
  NotebookPen,
}

export default function IconoProducto({ nombre, className }) {
  const Icono = ICONOS[nombre] ?? Boxes
  return <Icono className={className} strokeWidth={1.5} aria-hidden="true" />
}
