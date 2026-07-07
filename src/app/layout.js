import { Fraunces, Instrument_Sans } from 'next/font/google'
import './globals.css'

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
  title: 'Meridiano, objetos para casa y escritorio',
  description:
    'Tienda de demostración de la pasarela de pagos venezolana. Catálogo ficticio con checkout C2P real de punta a punta.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${fraunces.variable} ${instrument.variable}`}>
      <body>{children}</body>
    </html>
  )
}
