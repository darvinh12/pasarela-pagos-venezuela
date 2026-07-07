# Arquitectura técnica

## Vista general

```
Navegador (React)                Servidor (Next.js API routes)         Banco
─────────────────                ─────────────────────────────         ─────
Catálogo / Carrito
Checkout ──POST /api/pagos──────► valida orden
                                  resuelve adaptador activo
                                  adaptador.iniciarPago() ────────────► API C2P
                                  guarda operación                     ◄─ respuesta
Confirmación ◄──resultado────────┘
```

Reglas fijas del diseño:

- El navegador nunca conoce credenciales ni endpoints bancarios. Todo pasa por `/api/pagos`.
- El adaptador activo se decide por variable de entorno `PASARELA_ACTIVA` (`mock`, `bdv`, etc.). Cambiar de banco no toca ni el checkout ni las rutas.
- Toda operación se registra antes y después de llamar al banco, con su estado. Si el banco no responde, la operación queda en `pendiente` y se puede reconsultar.

## Contrato del adaptador

Cada banco es un módulo en `src/lib/pasarelas/` que exporta estas tres funciones con la misma firma. Ningún adaptador expone detalles propios del banco hacia afuera.

```js
// src/lib/pasarelas/contrato.js documenta las formas exactas

iniciarPago({ montoBs, referencia, telefonoCliente, cedulaCliente, bancoCliente })
// → { idOperacion, estado: 'pendiente' | 'aprobado' | 'rechazado', mensaje }

consultarPago(idOperacion)
// → { idOperacion, estado, montoBs, fecha, referenciaBanco }

confirmarPago(idOperacion)
// → { idOperacion, estado: 'aprobado' | 'rechazado', mensaje }
```

Notas del contrato:

- Los montos van siempre en bolívares con dos decimales, como string para evitar errores de coma flotante. Si la tienda muestra precios en dólares, la conversión a tasa BCV ocurre antes de llamar al adaptador y el monto en bolívares queda congelado en la orden.
- La tasa BCV se obtiene automáticamente de una fuente pública (DolarAPI por defecto) a través de `src/lib/tasa-bcv.js`, que la cachea en memoria y cae a la tasa fija del entorno `TASA_BCV` si la fuente no responde, así el cobro nunca se queda sin tasa. El endpoint `GET /api/tasa` la expone para los estimados en vivo de la interfaz.
- `estado` usa solo esos tres valores. Cada adaptador traduce los códigos propios del banco a estos tres.
- Los errores de red o del banco no revientan hacia el cliente, se traducen a `{ estado: 'pendiente', mensaje }` y la operación queda reconsultable.

## Flujo C2P esperado en el checkout

1. El cliente llena teléfono, cédula y banco emisor en el checkout.
2. La web llama a `iniciarPago`. El banco del comercio dispara la solicitud C2P.
3. El cliente recibe la solicitud en su banco y la aprueba con su clave dinámica.
4. La web hace polling a `consultarPago` cada pocos segundos, con tope de dos minutos.
5. Aprobado, rechazado o vencido, se muestra el resultado y se guarda la operación.

El adaptador mock simula este flujo completo con retardos aleatorios y una tasa configurable de rechazos, para que la interfaz se desarrolle contra un comportamiento realista.

## Persistencia

Para el MVP basta una tabla `operaciones` (SQLite local o Supabase, decidir al arrancar) con id, monto, estado, adaptador usado, referencia del banco, datos del cliente y timestamps. Nada más.

## Seguridad mínima

- Credenciales bancarias solo en variables de entorno del servidor.
- Rate limit básico en `/api/pagos` para que nadie dispare cobros en ráfaga.
- Log de operaciones sin datos sensibles completos, cédula y teléfono parcialmente enmascarados.
- HTTPS obligatorio en cualquier despliegue, sin excepción con credenciales reales.
