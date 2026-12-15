# SPEC 01 — Cuatro fantasmas con personalidades

> **Estado:** Implementado
> **Depende de:** —
> **Fecha:** 2026-12-15
> **Objetivo:** Añadir cuatro fantasmas con comportamientos distintos (persecución agresiva, emboscada, flanqueo y dispersión) que salen escalonadamente de la pen y se mueven por el laberinto buscando a Pac-Man.

## Alcance

**Incluye:**

- Cuatro fantasmas con nombre y color: Blinky, Pinky, Inky y Clyde.
- Una personalidad de movimiento distinta para cada uno.
- Blinky persigue a Pac-Man de forma agresiva usando el camino más corto (BFS).
- Salida escalonada: un fantasma se libera cada 1,5 segundos (90 frames).
- Los fantasmas no liberados rebotan arriba/abajo dentro de la pen.

**Fuera de alcance (specs futuros):**

- Power pellets y modo asustado.
- Comer fantasmas.
- Modo dispersión global / cambios de modo por tiempo.
- Colisión entre fantasmas.
- Niveles o velocidades por nivel.

## Modelo de datos

```js
// maze.js — GHOST_STARTS pasa de 2 a 4 fantasmas.
const GHOST_STARTS = [
  { name: 'Blinky', kind: 'chaser',   color: '#ff0000', x: 13, y: 14 },
  { name: 'Pinky',  kind: 'ambusher', color: '#ffb8ff', x: 14, y: 14 },
  { name: 'Inky',   kind: 'flanker',  color: '#00ffff', x: 13, y: 15 },
  { name: 'Clyde',  kind: 'scatter',  color: '#ffb852', x: 14, y: 15 },
];
const GHOST_RELEASE_INTERVAL = 90; // frames (~1.5s a 60fps)
```

```js
// game.js — estado por fantasma en cada partida.
ghosts: GHOST_STARTS.map((g, i) => ({
  x: g.x, y: g.y, direction: 'up', speed: GHOST_SPEED,
  kind: g.kind, name: g.name, color: g.color,
  released: false,                       // ¿salió de la pen?
  releaseAt: i * GHOST_RELEASE_INTERVAL, // tick en el que se libera
}))
// y game.ticks = 0 (frames jugados desde el inicio/reset)
```

**Celda objetivo por personalidad** (en celdas, no píxeles):

- `chaser` (Blinky) → la celda de Pac-Man (persecución directa).
- `ambusher` (Pinky) → 4 celdas delante de Pac-Man según su dirección.
- `flanker` (Inky) → `2 × (Pac-Man + 2·direction) − Blinky` (flanquea por el lado opuesto a Blinky).
- `scatter` (Clyde) → celda de Pac-Man si la distancia Manhattan > 8; si no, esquina inferior-izquierda (1, 29).

**Movimiento compartido:** `bfsDistances(grid, target)` calcula la distancia real (camino más corto) desde el objetivo; `stepToward` elige, entre los vecinos transitables (sin reversa, salvo callejón), el que minimiza esa distancia, con desempate `up, left, down, right`. Si el objetivo cae en pared o fuera de la grilla, se recorta a la celda transitable más cercana.

## Plan de implementación

1. `maze.js`: ampliar `GHOST_STARTS` a 4 fantasmas con `name`/`kind`/`color` y añadir `GHOST_RELEASE_INTERVAL`. *(Sistema funcional: 4 fantasmas, aún con comportamiento aleatorio.)*
2. `game.js`: implementar `bfsDistances` y `stepToward` (BFS compartido). *(Helper listo, aún sin usar.)*
3. `game.js`: implementar `targetOf` por personalidad y reescribir `decideGhost` para usar BFS + objetivo. *(Funcional: 4 comportamientos distintos, saliendo todos juntos.)*
4. `game.js`: añadir `game.ticks`, `releaseAt` y `released`; liberar en `update` cuando `game.ticks >= releaseAt`. *(Funcional: salida escalonada cada 1,5 s.)*
5. `game.js`: en `moveGhost`, los no liberados rebotan verticalmente entre las filas 13 y 15 (sin cruzar la puerta). *(Funcional: rebote en la pen.)*
6. `render.js`: dibujar cada fantasma con su `g.color` y eliminar el array fijo `GHOST_COLORS`. *(Funcional: colores clásicos correctos.)*
7. `game.js`: en `resetPositions`, al perder una vida reiniciar posiciones a la pen, `released=false` y `game.ticks=0`. *(Funcional: re-liberación escalonada.)*

## Criterios de aceptación

- [ ] La partida muestra 4 fantasmas con los colores clásicos (rojo, rosa, cian, naranja).
- [ ] Los 4 aparecen dentro de la pen y rebotan arriba/abajo mientras esperan.
- [ ] Se libera un fantasma cada ~1,5 s, en orden Blinky → Pinky → Inky → Clyde.
- [ ] Blinky persigue a Pac-Man por el camino más corto y no se atasca en callejones.
- [ ] Pinky se dirige a un punto ~4 celdas delante de Pac-Man.
- [ ] Inky flanquea por el lado opuesto a Blinky.
- [ ] Clyde persigue cuando está lejos y se retira a la esquina inferior-izquierda cuando está cerca.
- [ ] Los 4 se comportan de forma visiblemente distinta entre sí.
- [ ] Perder una vida reinicia posiciones y salida escalonada.
- [ ] Comer todos los dots sigue dando "GANASTE" y quedarse sin vidas sigue dando "PERDISTE".
- [ ] No hay errores en la consola del navegador.

## Decisiones

- **Sí:** personalidades clásicas (chaser/ambusher/flanker/scatter) en vez de 1 agresivo + 3 aleatorios.
- **Sí:** BFS compartido por los 4. Blinky es "agresivo" porque su objetivo es la celda exacta de Pac-Man; los otros persiguen celdas indirectas.
- **Sí:** salida escalonada por tiempo (90 frames) y no por dots comidos.
- **Sí:** rebote dentro de la pen para los no liberados.
- **Sí:** color definido en los datos de cada fantasma (`color`), no por índice de array.
- **Sí:** reiniciar la salida escalonada al perder una vida.
- **No:** power pellets / modo asustado / comer fantasmas.
- **No:** colisión entre fantasmas (pueden superponerse, como hoy).
- **No:** archivo nuevo (`ghosts.js`); la lógica cabe en `game.js`.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| BFS por fantasma en cada cruce podría costar CPU | Grilla 28×31 y solo al alinear en celda; costo despreciable. |
| Objetivo de Pinky/Inky fuera de grilla o en pared | Se recorta al objetivo transitable más cercano antes del BFS. |
| El rebote escape por la puerta | El rebote se mueve explícitamente entre filas 13–15, sin usar `canMove`. |

## Qué **no** incluye

- Power pellets y modo asustado.
- Comer fantasmas.
- Modo dispersión global por tiempo.
- Colisión entre fantasmas.

Cada uno, si llega, va en su propio spec.
