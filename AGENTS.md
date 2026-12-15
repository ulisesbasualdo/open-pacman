# AGENTS.md

Pac-Man MVP en Vanilla JS!!!!!!!!!. Sin build, sin `package.json`, sin tests ni linter.
La UI, los comentarios y los nombres de estado están en español: mantenlo así.

## Ejecutar y verificar

- Abrir `src/index.html` en el navegador. Funciona con `file://` porque no usa módulos.
- Alternativa: `python -m http.server -d src 8000` y entrar a `http://localhost:8000`.
- La única verificación es manual: Start, flechas, comer dots, perder vidas, ganar/perder.

## Arquitectura (scripts clásicos, NO ESM)

- Orden de carga fijo en `src/index.html`: `maze.js` → `game.js` → `render.js` → `main.js`.
  Dependen entre sí por globals colgados de `window` (`MAZE`, `createGame`, `update`, `draw`,
  `DIRECTIONS`, `TUNNEL_ROW`, `PACMAN_START`, `GHOST_STARTS`, `GHOST_RELEASE_INTERVAL`).
- Si agregas un JS nuevo, añade su `<script>` en ese orden. No uses `import/export` ni
  `type="module"` sin migrar todos los archivos a la vez.
- `maze.js`: solo datos. `MAZE_STRING` (31 strings de 28 chars) se parsea a `MAZE`, que nunca se muta.
- `game.js`: estado y reglas. Cada partida copia `MAZE` a `game.grid` (`slice()` por fila).
- `render.js`: dibuja `game.grid` (no `MAZE`) para reflejar los dots comidos.
- `main.js`: bucle `requestAnimationFrame`, teclado, overlay y máquina de estados
  `start | playing | won | lost`.

## Gotchas verificados

- Tiles: `0` vacío, `1` pared, `2` dot, `3` puerta de la pen. Pac-Man no cruza `3`; los fantasmas sí.
- Canvas 560×620 = 28×31 celdas × `TILE` 20. Si cambias el tamaño del laberinto, ajusta
  `width`/`height` del `<canvas>` y `#game-wrap` en `style.css`.
- Movimiento por frame, no por delta-time. Las velocidades (`PACMAN_SPEED` 0.125,
  `GHOST_SPEED` 0.1) deben ser divisores exactos de 1 para que `aligned()` detecte centros
  de celda. Cambiarlas por valores arbitrarios rompe giros y el comer dots.
- `aligned()` tolera 1e-3. No redondees posiciones fuera de esos puntos de alineación.
- Túnel en `TUNNEL_ROW` (14): los bordes se envuelven en `canMove`/`wrapTunnel`.
- El HUD se dibuja sobre el canvas en la fila superior (que ya es borde/pared).

## Reglas de código

- No usar abreviaturas en nombres de funciones, parámetros ni variables
  (`direction` en vez de `dir`, `distance` en vez de `dist`, `context` en vez de `ctx`).
- Cada función lleva un JSDoc breve y concreto en español, justo encima, que describe **qué**
  hace (no el cómo ni el por qué).
- No escribir comentarios dentro del cuerpo de las funciones; todo va en el JSDoc.
- Evitar `if` anidados y el uso de `else`/`else if`. Preferir returns tempranos (guard clauses).
- Mantener las funciones pequeñas, con una sola responsabilidad, aplicando los principios SOLID
  de forma pragmática (separar en helpers cuando una función hace más de una cosa).

## Spec-driven development

- Skills `/spec` y `/spec-impl` en `.agents/skills/`, fijadas por `skills-lock.json`
  (fuente `Klerith/fernando-skills`). No editar esos archivos a mano.
- Los specs van a `specs/NN-slug.md`. Hoy no existe `specs/`, así que el primero será `01-`.
  Flujo: `/spec` crea el spec en `Draft` → el humano lo pasa a `Aprobado` → `/spec-impl`.
- `specs/.spec-config.yml` controla `AutoCreateBranch` (default `true`) y `AutoCommitSteps`
  (default `false`). Por defecto: no commitear ni pushear salvo que el usuario lo pida.
