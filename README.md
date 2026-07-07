# Pasarela Pagos Venezuela

Tienda de demostración (Meridiano, productos ficticios) cuyo valor real es el checkout. El cobro C2P funciona de punta a punta contra un banco de prueba y toda la lógica bancaria vive detrás de un adaptador, así que conectar un banco real es agregar un módulo en `src/lib/pasarelas/` y cambiar una variable de entorno.

## Cómo correrlo

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

La tienda queda en http://localhost:3000, el panel de operaciones en `/operaciones` y las pruebas se corren con `npm test`.

## Cómo probar los tres desenlaces

En el checkout el banco de prueba decide según el teléfono. Uno terminado en 00 rechaza el pago, uno terminado en 99 lo deja vencer y cualquier otro lo aprueba a los pocos segundos, salvo el porcentaje de rechazo aleatorio que fija `MOCK_TASA_RECHAZO`.

## Tasa BCV automática

La tienda toma la tasa oficial del bolívar en vivo desde DolarAPI, la cachea 30 minutos en memoria y cae a la tasa fija `TASA_BCV` del entorno solo si la fuente no responde. El monto en bolívares se congela en la orden al iniciar el pago. La fuente y el tiempo de caché se ajustan con `TASA_BCV_URL` y `TASA_BCV_TTL_MS`.

## Estructura

- `src/lib/pasarelas/` contrato del adaptador, banco mock y registro por `PASARELA_ACTIVA`.
- `src/lib/tasa-bcv.js` obtiene la tasa BCV en vivo con caché y respaldo. `GET /api/tasa` la expone a la interfaz.
- `src/app/api/pagos/` única puerta de cobro, valida, congela montos con la tasa BCV y registra cada operación.
- `src/lib/operaciones.js` registro en SQLite (`data/pasarela.db`) con datos del cliente enmascarados.
- `tests/` suite con node:test, 59 pruebas de la capa de lógica y de la API.

## Documentación

[CLAUDE.md](CLAUDE.md) explica el porqué del proyecto, [ARQUITECTURA.md](ARQUITECTURA.md) el diseño técnico y [BANCOS.md](BANCOS.md) el estado de la investigación con cada banco.
