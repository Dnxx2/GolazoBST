# GolazoBST — Smart Football Pitch Booking & Flash Yield Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir una Web App interactiva de reservas para canchas de fútbol con un motor de Árbol de Intervalos (BST/AVL) para validación de solapamientos en microsegundos, detección automática de huecos libres por cancelaciones y disparador de descuentos flash dinámicos para clientes cercanos.

**Architecture:** La aplicación utiliza una arquitectura desacoplada donde `IntervalTree.js` gestiona el almacenamiento y búsqueda de intervalos en $O(\log n)$, `YieldManager.js` analiza los huecos libres mediante recorridos in-order $O(n)$ y calcula precios dinámicos por decaimiento temporal, `FutbolApp.js` orquesta el estado de las canchas y métricas de negocio, y `futbol.html` ofrece una vista dual (Panel de Administrador con Gantt y visualizador de árbol + Radar de Jugador con notificaciones push de ofertas flash).

**Tech Stack:** JavaScript ES Modules, HTML5, Tailwind CSS, Heroicons/SVG, Node.js (para suite de pruebas).

**Spec:** Documento de diseño aprobado en la conversación del 26 de Noviembre de 2026.

## Global Constraints
- Debe reutilizar y ser 100% compatible con el `IntervalTree.js` existente.
- No utilizar frameworks pesados (React/Vue/Angular) para mantener la portabilidad sin compilación (`file://` o servidor estático local).
- Intervalos de tiempo representados en minutos desde la medianoche (ej. 08:00 = 480, 23:00 = 1380).
- Descuentos dinámicos acotados entre un 10% (mínimo) y 50% (máximo de liquidación).

## Review Focus
1. Detección de huecos en límites de jornada: apertura (08:00) y cierre (23:00) sin perder minutos iniciales o finales.
2. Comportamiento ante cancelaciones sucesivas: dos cancelaciones contiguas deben consolidarse en un único hueco mayor.
3. Descuento temporal no negativo ni superior al 50% aun si la hora simulada supera el inicio del hueco.
4. Prevención de reservas solapadas en microsegundos reportando mensaje claro de conflicto.
5. Sincronización en tiempo real del radar de jugadores cuando el administrador cancela o reserva una cancha.

---

### Task 1: Motor de Yield Management (`js/YieldManager.js`) y Pruebas Automatizadas

**Files:**
- Create: `js/YieldManager.js`
- Create: `tests/test-yield.js`

- [ ] **Step 1.1:** Escribir la prueba unitaria fallida en `tests/test-yield.js` que pruebe `findAvailableGaps` en escenarios clave (árbol vacío, árbol con reservas intermedias, reservas en los bordes) y `calculateDynamicDiscount`.
- [ ] **Step 1.2:** Ejecutar la prueba con `node tests/test-yield.js` para asegurar que falla antes de implementar el código.
- [ ] **Step 1.3:** Implementar `js/YieldManager.js` con las funciones de cálculo de gaps $O(n)$, pricing dinámico temporal y generación de alertas de ofertas flash.
- [ ] **Step 1.4:** Ejecutar nuevamente `node tests/test-yield.js` y verificar que todas las aserciones pasen en verde.

---

### Task 2: Configuración y Datos de Canchas de Fútbol (`js/FutbolData.js`)

**Files:**
- Create: `js/FutbolData.js`

- [ ] **Step 2.1:** Definir las canchas del complejo:
  - Cancha 5 Techada (Fútbol Rápido / 5 vs 5, precio base $50/h).
  - Cancha 7 Sintética (Fútbol 7, precio base $70/h).
  - Cancha 11 Estadio Pro (Fútbol 11 césped natural, precio base $120/h).
- [ ] **Step 2.2:** Configurar un conjunto de reservas realistas iniciales (torneo corporativo, liga nocturna, academias juveniles) dejando huecos estratégicos y candidatos a cancelación.
- [ ] **Step 2.3:** Configurar perfiles de jugadores simulados en la cercanía (con distancia en km, teléfono simulado y avatar para el radar).

---

### Task 3: Controlador Central de la Aplicación (`js/FutbolApp.js`)

**Files:**
- Create: `js/FutbolApp.js`

- [ ] **Step 3.1:** Crear la clase `FutbolApp` que inicialice un `IntervalTree` por cada cancha y cargue los datos iniciales.
- [ ] **Step 3.2:** Implementar métodos para:
  - `bookSlot(pitchId, interval, clientData)` con validación instantánea contra `IntervalTree.searchOverlap`.
  - `cancelBooking(pitchId, bookingId)` que elimine el nodo del árbol y dispare el recálculo de gaps.
  - `claimFlashDeal(dealId, player)` que asigne la oferta flash a precio con descuento.
  - `getMetrics()` calculando porcentaje de ocupación, horas muertas, ingresos base y dinero rescatado por ofertas flash.
- [ ] **Step 3.3:** Crear prueba rápida o verificación en Node.js para `FutbolApp`.

---

### Task 4: Interfaz de Usuario Web (`futbol.html`) con Vista Dual y Visualizador

**Files:**
- Create: `futbol.html`

- [ ] **Step 4.1:** Maquetar la estructura base con Tailwind CSS:
  - Barra superior con reloj de simulación interactivo, selector de hora y métricas financieras en tiempo real.
  - Selector de vista o pantalla dividida (Panel del Administrador de Canchas vs Radar del Aficionado).
- [ ] **Step 4.2:** Construir el Panel del Administrador:
  - Grilla interactiva estilo Gantt / Timeline de 08:00 a 23:00 con bloques de reservas, franjas vacías y botón de "⚡ Simular Cancelación de Última Hora".
  - Componente de visualización del Árbol de Intervalos (BST) de la cancha seleccionada mostrando alturas AVL y propiedad `max`.
- [ ] **Step 4.3:** Construir el Radar del Jugador:
  - Vista tipo app móvil o radar con tarjetas de ofertas flash activas, cuenta regresiva, badge con descuento (-25%, -40%) y botón de acción rápida "¡Aprovechar Oferta Flash!".
- [ ] **Step 4.4:** Añadir modal de reserva manual que permita seleccionar cancha, hora y valide visualmente la colisión en microsegundos con el árbol.

---

### Task 5: Enlaces de Navegación, Pruebas Completas y Verificación Final

**Files:**
- Modify: `index.html` (agregar botón de acceso directo a `futbol.html`)
- Modify: `README.md` (documentar el nuevo módulo de canchas y motor de yield)

- [ ] **Step 5.1:** Modificar `index.html` para incluir un banner o botón en la cabecera que lleve a la nueva app de canchas (`futbol.html`).
- [ ] **Step 5.2:** Ejecutar todas las pruebas del proyecto (`npm test` y `node tests/test-yield.js`).
- [ ] **Step 5.3:** Validar la experiencia de usuario y documentar el flujo en `README.md`.
