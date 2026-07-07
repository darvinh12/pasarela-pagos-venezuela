// Catálogo ficticio de la tienda. Es la única fuente de precios, el cliente
// jamás manda montos, solo ids y cantidades. Los nombres son geografía
// venezolana a propósito, la marca real se define después.

export const PRODUCTOS = [
  {
    id: 'lampara-teide',
    nombre: 'Lámpara Teide',
    descripcion: 'Lámpara de mesa con pantalla de lino y luz cálida regulable.',
    precioUsd: '48.00',
    icono: 'Lamp',
    tono: 'from-[#f3ddb5] to-[#e0b276]',
  },
  {
    id: 'termo-roraima',
    nombre: 'Termo Roraima',
    descripcion: 'Termo de acero de 750 ml, 12 horas de frío o calor.',
    precioUsd: '22.00',
    icono: 'GlassWater',
    tono: 'from-[#cfe0d5] to-[#93b8a2]',
  },
  {
    id: 'libreta-avila',
    nombre: 'Libreta Ávila',
    descripcion: 'Libreta cosida de 192 páginas en papel ahuesado de 90 g.',
    precioUsd: '9.50',
    icono: 'NotebookPen',
    tono: 'from-[#e7dccb] to-[#c4ae8d]',
  },
  {
    id: 'organizador-caroni',
    nombre: 'Organizador Caroní',
    descripcion: 'Organizador de escritorio modular en madera de haya.',
    precioUsd: '27.00',
    icono: 'Boxes',
    tono: 'from-[#e3d3c2] to-[#bb9878]',
  },
  {
    id: 'reloj-catatumbo',
    nombre: 'Reloj Catatumbo',
    descripcion: 'Reloj de mesa silencioso con esfera de latón cepillado.',
    precioUsd: '35.00',
    icono: 'Clock3',
    tono: 'from-[#d9dbe3] to-[#9fa6bd]',
  },
  {
    id: 'mochila-medanos',
    nombre: 'Mochila Médanos',
    descripcion: 'Mochila de lona encerada con herrajes de cuero, 20 litros.',
    precioUsd: '64.00',
    icono: 'Backpack',
    tono: 'from-[#e9d5c3] to-[#c98f5f]',
  },
  {
    id: 'taza-canaima',
    nombre: 'Taza Canaima',
    descripcion: 'Taza de gres esmaltado a mano, 350 ml.',
    precioUsd: '14.00',
    icono: 'Coffee',
    tono: 'from-[#d8e0dc] to-[#8fa89b]',
  },
  {
    id: 'audifonos-paria',
    nombre: 'Audífonos Paria',
    descripcion: 'Audífonos de diadema con 40 horas de batería.',
    precioUsd: '89.00',
    icono: 'Headphones',
    tono: 'from-[#ddd6d0] to-[#a29488]',
  },
]

export function obtenerProducto(id) {
  return PRODUCTOS.find((producto) => producto.id === id) ?? null
}
