import { Fraunces, Instrument_Sans } from 'next/font/google'
import './globals.css'
import { CarritoProvider } from '../components/CarritoProvider.js'
import Header from '../components/Header.js'
import Carrito from '../components/Carrito.js'
import Footer from '../components/Footer.js'
import { obtenerTasaBcv } from '../lib/tasa-bcv.js'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

const instrument = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
})

export const metadata = {
  title: {
    default: 'Meridiano, objetos para casa y escritorio',
    template: '%s · Meridiano',
  },
  description:
    'Tienda de demostración de la pasarela de pagos venezolana. Catálogo ficticio con checkout C2P real de punta a punta.',
}

export default async function RootLayout({ children }) {
  const { tasa: tasaBcv } = await obtenerTasaBcv()

  return (
    <html lang="es" className={`${fraunces.variable} ${instrument.variable}`}>
      <body>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-carbon focus:px-4 focus:py-2 focus:text-marfil"
        >
          Saltar al contenido
        </a>
        <CarritoProvider tasaBcv={tasaBcv}>
          <Header />
          {children}
          <Carrito />
        </CarritoProvider>
        <Footer tasaBcv={tasaBcv} />
      </body>
    </html>
  )
}
