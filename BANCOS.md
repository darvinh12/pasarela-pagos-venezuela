# Bancos venezolanos, estado de la investigación

> Detalle por banco de lo que se sabe y lo que falta confirmar para integrar C2P o consulta P2C. Nada de lo marcado "por confirmar" debe darse por cierto al codear, primero se verifica con el banco. Actualizar este archivo cada vez que llegue información real (documentación, credenciales, respuestas del ejecutivo).

## Prioridad

| Orden | Banco | Motivo |
|---|---|---|
| 1 | Banco de Venezuela (BDV) | Mencionado por Darvin como candidato principal, es el banco con más clientes del país |
| 2 | Mercantil | Único con portal público de desarrolladores conocido, probablemente el camino más rápido a un sandbox |
| 3 | Banesco | Base de clientes grande, ofrece soluciones de cobro a comercios |
| 4 | BNC / Bancamiga | Alternativas si los tres primeros traban la afiliación |

## Banco de Venezuela

- Ofrece C2P y pago móvil a comercios afiliados con cuenta jurídica. Tiene además Biopago (pago biométrico) como producto de cobro presencial, no aplica a web.
- Por confirmar: cómo se solicita la API de C2P para comercio electrónico, si existe sandbox, formato de la documentación técnica y tiempos de afiliación.
- Acción concreta: contactar al ejecutivo de cuenta o a la gerencia de banca electrónica y pedir los requisitos de afiliación a "cobro C2P por API" para comercio en línea.

## Mercantil

- Tiene portal de desarrolladores con APIs de pagos documentadas públicamente, incluye C2P y débito. Es el único banco donde se puede leer documentación antes de afiliarse.
- Por confirmar: vigencia del portal, condiciones para pasar de sandbox a producción y si exige cuenta jurídica Mercantil.
- Acción concreta: registrarse en el portal de desarrolladores de Mercantil y bajar la documentación de C2P. Esto se puede hacer ya, sin banco de por medio.

## Banesco

- Ofrece cobros a comercios (pago móvil P2C y C2P). La documentación no es pública.
- Por confirmar: canal de solicitud de la API y existencia de ambiente de pruebas.

## BNC y Bancamiga

- Ambos ofrecen soluciones de pago móvil a comercios. Bancamiga ha sido flexible con comercios pequeños según referencias de mercado, sin confirmar.
- Por confirmar: todo lo técnico.

## Alternativa con intermediarios

Si la afiliación directa con bancos se alarga, existen agregadores venezolanos que exponen una sola API sobre varios bancos (por ejemplo Ubiipagos, PagoDirecto, entre otros que hay que evaluar). Cobran comisión por transacción pero eliminan la burocracia bancaria. Vale tenerlos como plan C, aunque el objetivo declarado del proyecto es pegar la API del banco directo.

## Datos que hay que pedirle a cualquier banco

Checklist para la llamada o el correo con el banco, así no se queda nada por fuera.

1. Requisitos de afiliación para cobro C2P por API con comercio en línea.
2. Documentación técnica de la API (endpoints, autenticación, firmas).
3. Existencia de sandbox y cómo se obtienen credenciales de prueba.
4. Comisiones por transacción y montos mínimos o máximos.
5. Tiempos de liquidación del dinero en la cuenta del comercio.
6. Si ofrecen también API de consulta de operaciones P2C recibidas, esto sirve al proyecto Validador Pago Movil, conviene preguntarlo en la misma gestión.
