// Expone la tasa BCV vigente para que la interfaz muestre estimados en vivo.
// La lógica de consulta, caché y respaldo vive en src/lib/tasa-bcv.js.

import { obtenerTasaBcv } from '../../../lib/tasa-bcv.js'

export const dynamic = 'force-dynamic'

export async function GET() {
  const tasa = await obtenerTasaBcv()
  return Response.json(tasa)
}
