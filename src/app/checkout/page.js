import CheckoutCliente from '../../components/CheckoutCliente.js'
import { obtenerTasaBcv } from '../../lib/tasa-bcv.js'

export const metadata = {
  title: 'Checkout',
}

export default async function PaginaCheckout() {
  const { tasa } = await obtenerTasaBcv()
  return (
    <main id="contenido" className="min-h-[100dvh]">
      <CheckoutCliente tasaBcv={tasa} />
    </main>
  )
}
