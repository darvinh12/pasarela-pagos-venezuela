'use client'

import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react'
import { aCentavos, deCentavos } from '../lib/moneda.js'
import { obtenerProducto } from '../lib/productos.js'

const CarritoContexto = createContext(null)
const CLAVE_ALMACEN = 'meridiano-carrito'

export function CarritoProvider({ tasaBcv, children }) {
  const [items, setItems] = useState([])
  const [abierto, setAbierto] = useState(false)
  const [hidratado, setHidratado] = useState(false)
  // Arranca con la tasa del servidor y la actualiza a la del BCV en vivo al montar.
  const [tasa, setTasa] = useState(tasaBcv)

  useEffect(() => {
    const controlador = new AbortController()
    fetch('/api/tasa', { signal: controlador.signal })
      .then((respuesta) => (respuesta.ok ? respuesta.json() : null))
      .then((datos) => {
        if (datos?.tasa) setTasa(datos.tasa)
      })
      .catch(() => {
        // Sin tasa en vivo se mantiene la del servidor, no se interrumpe la compra.
      })
    return () => controlador.abort()
  }, [])

  useEffect(() => {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE_ALMACEN) ?? '[]')
      if (Array.isArray(guardado)) {
        setItems(
          guardado.filter(
            (item) => obtenerProducto(item?.id) && Number.isInteger(item?.cantidad) && item.cantidad > 0
          )
        )
      }
    } catch {
      // Un carrito corrupto en localStorage se descarta sin romper la página.
    }
    setHidratado(true)
  }, [])

  useEffect(() => {
    if (hidratado) {
      localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(items))
    }
  }, [items, hidratado])

  const agregar = useCallback((id) => {
    setItems((actuales) => {
      const existente = actuales.find((item) => item.id === id)
      if (existente) {
        return actuales.map((item) =>
          item.id === id ? { ...item, cantidad: Math.min(item.cantidad + 1, 99) } : item
        )
      }
      return [...actuales, { id, cantidad: 1 }]
    })
    setAbierto(true)
  }, [])

  const cambiarCantidad = useCallback((id, cantidad) => {
    setItems((actuales) => {
      if (cantidad < 1) return actuales.filter((item) => item.id !== id)
      return actuales.map((item) => (item.id === id ? { ...item, cantidad: Math.min(cantidad, 99) } : item))
    })
  }, [])

  const quitar = useCallback((id) => {
    setItems((actuales) => actuales.filter((item) => item.id !== id))
  }, [])

  const vaciar = useCallback(() => setItems([]), [])

  const valor = useMemo(() => {
    const detalle = items
      .map((item) => ({ ...obtenerProducto(item.id), cantidad: item.cantidad }))
      .filter((item) => item.id)
    const totalCentavos = detalle.reduce(
      (acumulado, item) => acumulado + aCentavos(item.precioUsd) * item.cantidad,
      0
    )
    return {
      items,
      detalle,
      totalUsd: deCentavos(totalCentavos),
      cantidadTotal: items.reduce((acumulado, item) => acumulado + item.cantidad, 0),
      tasaBcv: tasa,
      abierto,
      hidratado,
      setAbierto,
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
    }
  }, [items, tasa, abierto, hidratado, agregar, cambiarCantidad, quitar, vaciar])

  return <CarritoContexto value={valor}>{children}</CarritoContexto>
}

export function useCarrito() {
  const contexto = use(CarritoContexto)
  if (!contexto) {
    throw new Error('useCarrito solo funciona dentro de CarritoProvider')
  }
  return contexto
}
