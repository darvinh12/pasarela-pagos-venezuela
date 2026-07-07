// Ventana deslizante en memoria para frenar ráfagas contra /api/pagos.
// Suficiente para un despliegue de una sola instancia como este MVP.

function obtenerVentanas() {
  if (!globalThis.__pasarelaRateLimit) {
    globalThis.__pasarelaRateLimit = new Map()
  }
  return globalThis.__pasarelaRateLimit
}

export function permitirPeticion(clave, { limite = 8, ventanaMs = 60000 } = {}) {
  const ventanas = obtenerVentanas()
  const ahora = Date.now()
  const marcas = (ventanas.get(clave) ?? []).filter((marca) => ahora - marca < ventanaMs)

  if (marcas.length >= limite) {
    ventanas.set(clave, marcas)
    return false
  }

  marcas.push(ahora)
  ventanas.set(clave, marcas)
  return true
}
