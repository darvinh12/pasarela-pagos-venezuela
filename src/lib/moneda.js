// Todos los montos del sistema viajan como string con dos decimales ("12.50").
// La aritmética ocurre en centavos enteros para evitar errores de coma flotante.

const PATRON_MONTO = /^\d+\.\d{2}$/

export function aCentavos(monto) {
  if (typeof monto !== 'string' || !PATRON_MONTO.test(monto)) {
    throw new Error(`Monto inválido: ${monto}. Se espera un string con dos decimales, por ejemplo "12.50"`)
  }
  const [enteros, decimales] = monto.split('.')
  return Number(enteros) * 100 + Number(decimales)
}

export function deCentavos(centavos) {
  if (!Number.isInteger(centavos) || centavos < 0) {
    throw new Error(`Centavos inválidos: ${centavos}`)
  }
  const enteros = Math.floor(centavos / 100)
  const resto = String(centavos % 100).padStart(2, '0')
  return `${enteros}.${resto}`
}

export function usdABs(montoUsd, tasa) {
  const centavosUsd = aCentavos(montoUsd)
  const centavosTasa = aCentavos(tasa)
  return deCentavos(Math.round((centavosUsd * centavosTasa) / 100))
}

export function sumarMontos(montos) {
  const total = montos.reduce((acumulado, monto) => acumulado + aCentavos(monto), 0)
  return deCentavos(total)
}

// Convierte un número arbitrario (por ejemplo la tasa que devuelve un banco o
// una API) al string de dos decimales que usa el resto del sistema.
export function numeroAMonto(numero) {
  if (typeof numero !== 'number' || !Number.isFinite(numero) || numero <= 0) {
    throw new Error(`Número inválido para monto: ${numero}`)
  }
  return deCentavos(Math.round(numero * 100))
}

function agruparMiles(enteros) {
  return enteros.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export function formatearBs(monto) {
  const [enteros, decimales] = deCentavos(aCentavos(monto)).split('.')
  return `Bs ${agruparMiles(enteros)},${decimales}`
}

export function formatearUsd(monto) {
  const [enteros, decimales] = deCentavos(aCentavos(monto)).split('.')
  return `$${agruparMiles(enteros)},${decimales}`
}
