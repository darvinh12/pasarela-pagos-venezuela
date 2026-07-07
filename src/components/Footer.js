import Link from 'next/link'

export default function Footer({ tasaBcv }) {
  return (
    <footer className="border-t border-arena bg-marfil">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-12 md:grid-cols-3 md:px-8">
        <div>
          <p className="font-display text-lg">Meridiano</p>
          <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-humo">
            Tienda ficticia para validar la pasarela de pagos venezolana. Ningún producto existe y
            ningún cargo es real mientras el adaptador activo sea el banco de prueba.
          </p>
        </div>
        <div className="text-sm">
          <p className="text-xs uppercase tracking-[0.18em] text-humo">Enlaces</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href="/" className="text-humo transition-colors hover:text-carbon">
                Catálogo
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="text-humo transition-colors hover:text-carbon">
                Checkout
              </Link>
            </li>
            <li>
              <Link href="/operaciones" className="text-humo transition-colors hover:text-carbon">
                Panel de operaciones
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="text-xs uppercase tracking-[0.18em] text-humo">Pasarela</p>
          <ul className="mt-3 space-y-2 text-humo">
            <li>
              Tasa BCV de referencia: <span className="font-mono text-carbon">Bs {tasaBcv} por USD</span>
            </li>
            <li>Método de cobro: C2P con clave dinámica</li>
            <li>Adaptador activo: banco de prueba</li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
