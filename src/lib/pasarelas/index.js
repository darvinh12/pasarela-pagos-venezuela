// Registro de adaptadores de pasarela. El checkout y las API routes solo
// conocen obtenerAdaptador(), nunca un banco concreto. Para sumar un banco
// nuevo (bdv, banesco, mercantil...) se crea su módulo con el contrato de
// contrato.js y se agrega una línea al mapa.

import * as mock from './mock.js'

const ADAPTADORES = {
  mock,
}

// Sin argumento resuelve el adaptador activo del entorno. Con nombre resuelve
// uno concreto, útil para reconsultar operaciones viejas aunque cambie el activo.
export function obtenerAdaptador(nombre) {
  const activo = nombre ?? process.env.PASARELA_ACTIVA ?? 'mock'
  const adaptador = ADAPTADORES[activo]

  if (!adaptador) {
    const disponibles = Object.keys(ADAPTADORES).join(', ')
    throw new Error(`PASARELA_ACTIVA="${activo}" no existe. Adaptadores disponibles: ${disponibles}`)
  }

  return adaptador
}
