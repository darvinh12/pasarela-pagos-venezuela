import CheckoutCliente from '../../components/CheckoutCliente.js'

export const metadata = {
  title: 'Checkout',
}

export default function PaginaCheckout() {
  return (
    <main id="contenido" className="min-h-[100dvh]">
      <CheckoutCliente tasaBcv={process.env.TASA_BCV ?? '103.50'} />
    </main>
  )
}
