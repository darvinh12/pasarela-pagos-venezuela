# Plan de implementación del MVP, Pasarela Pagos Venezuela

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tienda genérica con carrito y checkout C2P que cobra a través de un adaptador de pasarela intercambiable, demostrable de punta a punta con el adaptador mock.

**Architecture:** Next.js 15 App Router con JavaScript. El navegador nunca habla con el banco, todo pasa por `/api/pagos`, que resuelve el adaptador activo por la variable `PASARELA_ACTIVA` y registra cada operación en SQLite antes y después de llamar al banco. El mock es determinista y sin estado propio, codifica el desenlace dentro del `idOperacion` para sobrevivir recargas del servidor.

**Tech Stack:** Next.js 15, React 19, Tailwind CSS 4 (CSS-first), Lucide React, GSAP 3.12, better-sqlite3, node:test.

## Global Constraints

- Node `>=20` (instalado v24.13.0), npm 11.
- JavaScript puro, sin TypeScript. Los módulos de pasarela van en `src/lib/pasarelas/` tal como exige la spec.
- Montos siempre en string con dos decimales. Aritmética interna en centavos enteros, nunca en flotantes.
- `estado` solo admite `pendiente`, `aprobado`, `rechazado`. Cada adaptador traduce sus códigos a esos tres.
- Errores de red o del banco no revientan al cliente, se traducen a `{ estado: 'pendiente', mensaje }`.
- Credenciales y configuración sensible solo en `.env.local`, jamás `NEXT_PUBLIC_`.
- Cédula y teléfono se guardan y muestran parcialmente enmascarados.
- Animaciones solo con `transform` y `opacity`, siempre dentro de `gsap.context()` y respetando `prefers-reduced-motion`.
- Textos de la interfaz en español venezolano formal, sin tecnicismo innecesario.
- La conversión USD a Bs usa la tasa `TASA_BCV` del entorno y queda congelada en la orden al crearla.

## Decisiones tomadas al arrancar

La spec dejaba abierta la persistencia. Se decide SQLite local con `better-sqlite3` porque es autocontenida y demostrable sin servicios externos. Todo el acceso queda detrás de `src/lib/operaciones.js`, así que cambiar a Supabase después no toca ni la API ni la interfaz. La tienda ficticia se llama Meridiano, objetos para casa y escritorio, con estética editorial cálida. El nombre es un relleno deliberado, la marca real se define después.

## Estructura de archivos

```
package.json, next.config.mjs, postcss.config.mjs, jsconfig.json, .gitignore
.env.local, .env.local.example
src/app/layout.js               shell con header, carrito y footer
src/app/globals.css             Tailwind 4 @theme con tokens de la tienda
src/app/page.js                 catálogo
src/app/checkout/page.js        checkout C2P con polling
src/app/confirmacion/[id]/page.js  resultado de la operación, reconsultable
src/app/operaciones/page.js     panel de operaciones registradas
src/app/api/pagos/route.js      POST inicia el cobro
src/app/api/pagos/[id]/route.js GET consulta y cierra la operación
src/lib/moneda.js               centavos, conversión BCV, formato
src/lib/mascara.js              enmascarado de cédula y teléfono
src/lib/productos.js            catálogo ficticio, fuente de precios del servidor
src/lib/rate-limit.js           ventana deslizante en memoria
src/lib/db.js                   conexión SQLite y esquema
src/lib/operaciones.js          repositorio de la tabla operaciones
src/lib/pasarelas/contrato.js   validación y constantes del contrato
src/lib/pasarelas/mock.js       banco falso determinista
src/lib/pasarelas/index.js      registro, resuelve PASARELA_ACTIVA
src/components/*                UI (header, tarjeta de producto, drawer carrito, formulario, estados de pago, tabla panel)
tests/*.test.js                 node:test por módulo
```

Interfaces entre capas. La API consume `obtenerAdaptador()`, el repositorio de operaciones y `validarDatosPago`. El checkout consume solo `POST /api/pagos` y `GET /api/pagos/:id`. Ningún componente importa nada de `src/lib/pasarelas/` directamente.

---

### Task 1: Scaffold del proyecto

**Files:** package.json, next.config.mjs, postcss.config.mjs, jsconfig.json, .gitignore, .env.local, .env.local.example, src/app/layout.js, src/app/globals.css, src/app/page.js placeholder.

- [ ] Crear `package.json` con `"type": "module"`, scripts `dev`, `build`, `start`, `test` (`node --test tests/`), dependencias next@15, react@19, react-dom@19, lucide-react, gsap, better-sqlite3, devDependencies tailwindcss@4, @tailwindcss/postcss.
- [ ] `next.config.mjs` con `serverExternalPackages: ['better-sqlite3']`.
- [ ] `postcss.config.mjs` con el plugin `@tailwindcss/postcss`.
- [ ] `jsconfig.json` con alias `@/*` hacia `src/*`.
- [ ] `.gitignore` con node_modules, .next, data/, .env*, excepto `.env.local.example`.
- [ ] `.env.local` y `.env.local.example` con `PASARELA_ACTIVA=mock`, `TASA_BCV=103.50`, `MOCK_TASA_RECHAZO=0.2`. La tasa es un valor de relleno configurable, marcado así en el ejemplo.
- [ ] `globals.css` con `@import "tailwindcss"` y tokens `@theme` (paleta crema y carbón, acento ámbar quemado, easings del estándar global).
- [ ] Layout raíz con `lang="es"`, metadata y fuentes.
- [ ] `npm install`, levantar `npm run dev`, verificar respuesta 200 en la raíz.
- [ ] Commit `feat: scaffold Next.js 15 con Tailwind 4`.

### Task 2: Utilidades de moneda

**Files:** src/lib/moneda.js, tests/moneda.test.js.

**Produces:** `aCentavos(str) → number`, `deCentavos(n) → string`, `usdABs(montoUsd, tasa) → string`, `sumarMontos([str]) → string`, `formatearBs(str) → string`, `formatearUsd(str) → string`.

- [ ] Test primero. Casos, `aCentavos('12.50') === 1250`, `usdABs('12.50', '103.50') === '1293.75'`, redondeo half-up, `sumarMontos(['10.00','2.50']) === '12.50'`, rechazo de formatos inválidos con excepción.
- [ ] Implementar con enteros, `usdABs` multiplica centavos por centavos y divide entre 100 con `Math.round`.
- [ ] `node --test tests/moneda.test.js` en verde. Commit.

### Task 3: Contrato del adaptador

**Files:** src/lib/pasarelas/contrato.js, tests/contrato.test.js.

**Produces:** `ESTADOS = ['pendiente','aprobado','rechazado']`, `BANCOS` (código y nombre, 0102 Venezuela, 0105 Mercantil, 0108 Provincial, 0134 Banesco, 0172 Bancamiga, 0191 BNC), `validarDatosPago(datos) → { valido: true, datos } | { valido: false, errores }`.

Reglas de validación. `montoBs` string `^\d+\.\d{2}$` mayor que cero. `referencia` no vacía. `telefonoCliente` móvil venezolano `^04(12|14|16|24|26)\d{7}$`. `cedulaCliente` `^[VE]-?\d{6,9}$` insensible a mayúsculas, se normaliza a `V12345678`. `bancoCliente` debe existir en `BANCOS`. Los errores devuelven mensaje en español por campo.

- [ ] Tests de cada regla, válidos e inválidos, más la normalización de cédula.
- [ ] Implementación.
- [ ] Tests en verde. Commit.

### Task 4: Adaptador mock determinista

**Files:** src/lib/pasarelas/mock.js, tests/mock.test.js.

**Consumes:** `validarDatosPago` de contrato.
**Produces:** `iniciarPago`, `consultarPago`, `confirmarPago` con las firmas exactas de ARQUITECTURA.md.

Diseño. Sin estado en memoria. `iniciarPago` decide el desenlace y lo codifica en el id con formato `MOCK-<A|R|P>-<retardoMs>-<creadoEnMs>-<centavos>-<sufijo>`. Teléfono terminado en 00 fuerza rechazo, terminado en 99 queda pendiente para siempre (simula solicitud vencida), el resto se decide con un hash de `referencia|telefono` contra `MOCK_TASA_RECHAZO`. Retardo de 4 a 10 segundos derivado del hash. `consultarPago` parsea el id, si no pasó el retardo devuelve pendiente, si pasó devuelve el desenlace con `referenciaBanco` derivada. `confirmarPago` devuelve el desenlace final, y si aún está pendiente devuelve rechazado con mensaje de no aprobado a tiempo.

- [ ] Tests. Id parseable, teléfono 00 rechaza, 99 nunca aprueba, desenlace estable ante la misma entrada, pendiente antes del retardo y resuelto después (inyectando `creadoEnMs` viejo en un id armado a mano), datos inválidos devuelven rechazado con mensaje.
- [ ] Implementación.
- [ ] Tests en verde. Commit.

### Task 5: Registro de adaptadores

**Files:** src/lib/pasarelas/index.js, tests/pasarelas.test.js.

**Produces:** `obtenerAdaptador() → { nombre, iniciarPago, consultarPago, confirmarPago }`, lee `PASARELA_ACTIVA`, default `mock`, lanza error claro si el nombre no existe.

- [ ] Tests con manipulación de `process.env.PASARELA_ACTIVA`.
- [ ] Implementación con mapa estático `{ mock }`. El comentario del mapa documenta que `bdv` se suma aquí cuando exista.
- [ ] Tests en verde. Commit.

### Task 6: Persistencia de operaciones

**Files:** src/lib/db.js, src/lib/mascara.js, src/lib/operaciones.js, tests/operaciones.test.js, tests/mascara.test.js.

**Produces:** `mascararTelefono('04141234567') → '0414*****67'`, `mascararCedula('V12345678') → 'V******78'`. Repositorio, `crearOperacion({ referencia, adaptador, montoUsd, montoBs, tasaBcv, telefono, cedula, banco, items }) → operacion` con id `crypto.randomUUID()` y estado inicial `pendiente`, `actualizarOperacion(id, { estado, mensaje, idOperacionBanco, referenciaBanco })`, `obtenerOperacion(id)`, `listarOperaciones({ limite = 50 })` ordenado por fecha descendente.

Esquema de la tabla `operaciones`: id TEXT PK, referencia, adaptador, id_operacion_banco, monto_usd, monto_bs, tasa_bcv, estado con CHECK en los tres valores, mensaje, telefono_cliente y cedula_cliente ya enmascarados, banco_cliente, referencia_banco, items JSON, creada_en y actualizada_en en ISO. Ruta del archivo por `process.env.PASARELA_DB` con default `data/pasarela.db`, el directorio se crea si falta. Conexión singleton en `globalThis` para sobrevivir HMR.

- [ ] Tests de máscara y del ciclo crear, actualizar, obtener y listar contra una base temporal (env `PASARELA_DB` hacia el scratchpad del test).
- [ ] Implementación.
- [ ] Tests en verde. Commit.

### Task 7: Rate limit

**Files:** src/lib/rate-limit.js, tests/rate-limit.test.js.

**Produces:** `permitirPeticion(clave, { limite = 8, ventanaMs = 60000 }) → boolean`, ventana deslizante con Map en `globalThis`, limpieza de marcas viejas en cada llamada.

- [ ] Tests, permite hasta el límite, bloquea la siguiente, vuelve a permitir cuando la ventana expira (ventana corta en el test).
- [ ] Implementación.
- [ ] Tests en verde. Commit.

### Task 8: API de pagos

**Files:** src/app/api/pagos/route.js, src/app/api/pagos/[id]/route.js, tests/api-pagos.test.js.

**Consumes:** todo lo anterior más `obtenerProducto` de productos (Task 9 define los datos, esta task crea `src/lib/productos.js` con los ocho productos para no bloquear el orden).

POST `/api/pagos`. Body `{ items: [{ id, cantidad }], cliente: { telefono, cedula, banco } }`. Pasos del handler, rate limit por `x-forwarded-for` con 429, validación de items contra el catálogo del servidor (existencia, cantidad entera 1 a 99, precios nunca del cliente), cálculo de `montoUsd` y `montoBs` con la tasa del entorno, referencia `ORD-` más base36 aleatoria, `crearOperacion`, llamada a `iniciarPago` dentro de try catch que degrada a pendiente, `actualizarOperacion` con el resultado, respuesta `{ idOperacion, estado, mensaje, referencia, montoBs, montoUsd, tasaBcv }`. Errores de validación responden 400 con `{ errores }`.

GET `/api/pagos/[id]`. Busca la operación, 404 si no existe. Si el estado ya es final responde lo guardado. Si está pendiente y hay `id_operacion_banco`, llama `consultarPago`, y cuando el banco reporta desenlace llama `confirmarPago`, persiste estado, mensaje y `referencia_banco`, y responde el registro actualizado. `params` se resuelve con await por Next 15.

- [ ] Tests llamando los handlers directamente con `Request` y base temporal, flujo aprobado con id mock resuelto, rechazo forzado con teléfono 00, 400 por datos inválidos, 404, 429 tras exceder el límite.
- [ ] Implementación.
- [ ] Tests en verde. Commit.

### Task 9: Catálogo y carrito

**Files:** src/lib/productos.js (si no quedó en Task 8), src/components/Header.js, src/components/TarjetaProducto.js, src/components/Carrito.js (drawer más provider en src/components/CarritoProvider.js), src/app/page.js, src/app/layout.js definitivo.

Ocho productos ficticios de casa y escritorio con id, nombre, descripción corta, precio USD string e ícono Lucide más gradiente propio como arte (sin imágenes binarias). El provider guarda `{ id, cantidad }` en estado y sincroniza con localStorage bajo la clave `meridiano-carrito`, expone `agregar`, `quitar`, `cambiarCantidad`, `vaciar`, `totalUsd`. El drawer lateral muestra items, subtotal en USD y su equivalente en Bs con la tasa pública (la tasa se expone vía prop del servidor al layout, no como variable NEXT_PUBLIC), y el botón hacia `/checkout`. Catálogo con grid asimétrico, hero editorial breve y revelado con GSAP dentro de `gsap.context()` y matchMedia de reduced motion.

- [ ] Construir provider y drawer, header con contador, tarjeta y grid, hero.
- [ ] Verificación manual en dev, agregar, quitar, persistencia al recargar.
- [ ] Commit.

### Task 10: Checkout y confirmación

**Files:** src/app/checkout/page.js, src/components/FormularioC2P.js, src/components/EstadoPago.js, src/app/confirmacion/[id]/page.js.

Checkout server component que arma el resumen y monta el formulario cliente. El formulario pide teléfono, cédula y banco emisor (select con `BANCOS`), valida en cliente con las mismas reglas del contrato, envía el POST y pasa a la vista de espera. La espera hace polling cada 3 segundos con tope de 2 minutos, muestra los pasos del C2P (solicitud enviada, aprueba en tu banco con tu clave dinámica) y al resolver navega a `/confirmacion/[id]`. Si vence el tope muestra estado pendiente con enlace a la confirmación, que permite reconsultar. La confirmación server-render lee la operación de la base, muestra estado con color y mensaje, referencia, monto y fecha, botón de reconsulta que vuelve a llamar el GET y refresca. Al aprobar se vacía el carrito.

- [ ] Formulario con validación y estados de error por campo.
- [ ] Polling con `AbortController` y limpieza al desmontar.
- [ ] Página de confirmación con reconsulta.
- [ ] Prueba manual de los tres finales, aprobado, rechazado (teléfono 00) y vencido (teléfono 99).
- [ ] Commit.

### Task 11: Panel de operaciones

**Files:** src/app/operaciones/page.js, src/components/TablaOperaciones.js.

Server component con `dynamic = 'force-dynamic'`, lista las últimas 50 operaciones con referencia, fecha, monto Bs, adaptador, estado con badge y datos enmascarados. Enlace discreto en el footer.

- [ ] Construir y verificar contra operaciones reales generadas en las pruebas manuales.
- [ ] Commit.

### Task 12: Verificación final

- [ ] `npm test` completo en verde.
- [ ] `npm run build` sin errores ni warnings serios.
- [ ] Flujo end-to-end contra el server de dev con los tres desenlaces, verificando además el registro en el panel.
- [ ] Revisión de accesibilidad básica, labels, focus visible, contraste, skip link.
- [ ] Commit final y resumen del estado en el README breve del proyecto.

## Self-review

Cobertura contra la spec verificada. Los cinco puntos del MVP tienen task (catálogo y carrito en 9, checkout con método en 10, mock de punta a punta en 4 y 8, confirmación en 10, panel en 11). Las reglas fijas de ARQUITECTURA.md quedan en 8 (browser sin credenciales, degradación a pendiente, registro antes y después). Seguridad mínima cubierta en 6 (máscaras), 7 (rate limit) y constraints (env). Sin placeholders pendientes. Las firmas cruzadas entre tasks coinciden con las de la sección de estructura.
