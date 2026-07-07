# Pasarela Pagos Venezuela

> Contexto del proyecto. Este archivo se carga automáticamente cuando Claude Code trabaja en esta carpeta. El stack base y los patrones de código vienen del CLAUDE.md global, aquí solo va lo propio de este proyecto.

## Qué es

Una página web genérica de venta (una tienda X, sin marca definida todavía) cuyo valor real está en la pasarela de pago. La idea es que el checkout quede construido de forma que conectar la API de cualquier banco venezolano sea cuestión de pegar credenciales y endpoints, sin tocar el resto del código. Banco de Venezuela es el candidato principal, pero el diseño no puede casarse con un banco.

La web en sí es una excusa. Puede ser un catálogo simple de productos ficticios con carrito y checkout. Lo que se valida aquí es que el flujo de cobro funcione de punta a punta contra un banco real.

## Por qué existe

Darvin quiere probar qué tan simple puede ser cobrar en línea en Venezuela pegando directo la API de un banco, sin intermediarios tipo Stripe que no operan en el país. Si el resultado es bueno, el mismo patrón se reutiliza para webs de clientes reales, incluso para la de la empresa.

## Principio de diseño central

Toda la lógica bancaria vive detrás de una sola interfaz de adaptador. El checkout nunca habla con un banco, habla con el adaptador.

```
PasarelaAdapter
├── iniciarPago(monto, moneda, referencia, datosCliente)
├── consultarPago(idOperacion)
└── confirmarPago(idOperacion)
```

Implementaciones previstas, una por archivo en `src/lib/pasarelas/`:

- `mock.js`, banco falso para desarrollar y demostrar sin credenciales. Se construye primero.
- `bdv.js`, Banco de Venezuela.
- Las que vengan después (Banesco, Mercantil, BNC, Bancamiga) siguen el mismo contrato.

Con el adaptador mock el proyecto queda completo y demostrable aunque nunca lleguen las credenciales de un banco.

## Métodos de cobro en Venezuela (contexto de dominio)

Los mecanismos reales que un comercio puede integrar por API en la banca venezolana son estos.

1. **C2P (Cliente a Comercio)**. El comercio genera el cobro y el cliente lo aprueba con una clave dinámica desde su banco. Es el método más limpio para un checkout porque la confirmación es inmediata y la inicia el comercio. La mayoría de los bancos grandes lo ofrecen a cuentas jurídicas afiliadas.
2. **Pago móvil P2C (Persona a Comercio)**. El cliente paga por pago móvil al número del comercio y la web verifica después que la referencia exista. Requiere API de consulta de operaciones. Es el flujo que usa el proyecto hermano Validador Pago Movil.
3. **Botón de pago / débito inmediato**. Algunos bancos ofrecen botón de pago embebido. Depende del banco y suele traer más fricción de afiliación.

Para el checkout de esta web el objetivo primario es C2P, con P2C como plan B.

## Requisitos bancarios (por confirmar con cada banco)

Nada de esto está confirmado todavía, son las condiciones típicas que hay que averiguar antes de integrar.

- Cuenta jurídica en el banco y afiliación como comercio electrónico.
- Solicitud formal de credenciales de API (suele pasar por el ejecutivo de cuenta, no por un portal self-service, salvo Mercantil que tiene portal de desarrolladores).
- Ambiente de pruebas o sandbox, hay que preguntarlo explícitamente porque no todos lo dan.
- Documentación técnica del banco, normalmente la entregan en PDF tras la afiliación.

## Stack

El default global aplica con un ajuste. Como hay credenciales bancarias que no pueden tocar el navegador, el proyecto necesita backend.

- Next.js 15 (App Router) en lugar de Vite puro, para tener API routes donde viven las llamadas al banco.
- Tailwind CSS 4, Lucide React, GSAP según el estándar global.
- Variables sensibles solo en `.env.local`, jamás con prefijo `NEXT_PUBLIC_`.

## Alcance del MVP

1. Catálogo genérico de seis a ocho productos ficticios con carrito.
2. Checkout con selección de método de pago.
3. Adaptador mock funcionando de punta a punta, con estados de pago aprobado, rechazado y pendiente.
4. Pantalla de confirmación con el resultado de la operación.
5. Panel mínimo (o al menos un log) donde ver las operaciones registradas.

Queda fuera del MVP todo lo que no sea el flujo de cobro, o sea usuarios registrados, inventario real, envíos y facturación.

## Estado actual

MVP construido y verificado de punta a punta el 7 de julio de 2026. La tienda Meridiano (Next.js 15, Tailwind 4, GSAP) tiene catálogo de ocho productos, carrito persistente, checkout C2P con polling, página de confirmación reconsultable y panel de operaciones. El adaptador mock es determinista (teléfono terminado en 00 rechaza, en 99 vence, el resto aprueba) y las operaciones quedan en SQLite con los datos del cliente enmascarados. La tasa BCV se toma en vivo de DolarAPI con caché y respaldo a la tasa del entorno (`src/lib/tasa-bcv.js`, endpoint `GET /api/tasa`), y se congela en la orden al cobrar. Hay 59 tests con node:test sobre la lógica y la API. Ver [ARQUITECTURA.md](ARQUITECTURA.md) para el diseño técnico del adaptador y [BANCOS.md](BANCOS.md) para el detalle por banco y lo que falta averiguar.

## Próximos pasos

1. Averiguar con el banco (BDV primero) requisitos reales de afiliación C2P y pedir documentación de API.
2. Registrarse en el portal de desarrolladores de Mercantil y bajar la documentación de C2P, se puede hacer ya.
3. Implementar `bdv.js` cuando haya credenciales y documentación, siguiendo el contrato de `src/lib/pasarelas/contrato.js`.
4. Decidir marca y catálogo reales si la prueba con banco sale bien.
