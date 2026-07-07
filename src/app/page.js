import Catalogo from '../components/Catalogo.js'
import { PRODUCTOS } from '../lib/productos.js'

export default function Inicio() {
  return (
    <main id="contenido" className="min-h-[100dvh]">
      <Catalogo productos={PRODUCTOS} />
    </main>
  )
}
