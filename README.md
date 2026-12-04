# ⚽ GolazoBST — Motor Inteligente de Reservas y Yield Management para Canchas de Fútbol

> **Solución Académica y Aplicada:** Sistema de reservas en microsegundos basado en **Árboles de Intervalos (BST/AVL)** que detecta solapamientos en $O(\log n)$, identifica huecos libres tras cancelaciones en $O(n)$ mediante recorrido *in-order* y dispara ofertas *flash* con precios dinámicos para maximizar la ocupación de las canchas.

---

## 🧠 Estructuras de Datos y Algoritmos

1. **Árbol de Intervalos Aumentado sobre AVL (`js/IntervalTree.js`):**
   - Detección de cruces de horario (`searchOverlap`) en **$O(\log n)$**.
   - Inserción y cancelación/eliminación rebalanceada en **$O(\log n)$**.
   - Recorrido *in-order* para listar reservas ordenadas cronológicamente en **$O(n)$**.
2. **Motor de Yield Management (`js/YieldManager.js`):**
   - Extracción de huecos libres (`findAvailableGaps`) durante la jornada comercial (08:00 – 23:00).
   - Pricing dinámico por decaimiento temporal (`calculateFlashDiscount`), del 10% base hasta 50% de liquidación conforme se acerca la hora de inicio.
3. **Visualizador del Árbol (`js/TreeVisualizer.js`):**
   - Renderizado SVG del Árbol de Intervalos mostrando intervalos `[low - high]`, atributo aumentado `max` y altura AVL `h`.

---

## 💻 Cómo Ejecutar

### Opción 1: Servidor Local Node.js
```bash
npm start
```
Abre en tu navegador **`http://localhost:3000`** (sirve `futbol.html` automáticamente).

### Opción 2: Directo en el Navegador
Abre `futbol.html` en tu navegador (o mediante un servidor estático como Live Server).

### Pruebas Unitarias
```bash
npm test
```

---

## 📁 Estructura del Proyecto

```
Evidencia-algoritmos/
├── futbol.html                 # Interfaz web (Panel Admin + Radar de Jugadores)
├── server.js                   # Servidor HTTP local en Node.js
├── package.json                # Scripts (npm start, npm test)
├── README.md                   # Documentación del proyecto
├── js/
│   ├── IntervalTree.js         # Árbol de Intervalos AVL Aumentado BST
│   ├── YieldManager.js         # Detección de huecos y precios dinámicos flash
│   ├── FutbolApp.js            # Controlador central de reservas y métricas
│   ├── FutbolData.js           # Configuración de canchas, reservas y jugadores
│   └── TreeVisualizer.js       # Visualizador SVG del Árbol de Intervalos
├── tests/
│   └── test-yield.js           # Suite de pruebas unitarias de Yield Management
└── docs/
    └── superpowers/plans/      # Plan de implementación de GolazoBST
```
