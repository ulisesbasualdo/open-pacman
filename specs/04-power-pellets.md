# SPEC 04 — Power pellets en las cuatro esquinas

> **Estado:** Implementado
> **Depende de:** SPEC 03
> **Fecha:** 2026-12-15
> **Objetivo:** Añadir cuatro power pellets (uno por esquina) que se ven más grandes que los dots, dan 50 puntos al comerlos y no cuentan para ganar.

## Alcance

**Incluye:**

- Un power pellet en cada esquina del laberinto: `(1,1)`, `(26,1)`, `(1,29)` y `(26,29)`.
- Un tile nuevo `4` (carácter `'o'`) para los power pellets.
- Dibujar los power pellets más grandes que los dots.
- `+50` puntos al comer un power pellet.
- Los power pellets **no** cuentan para la condición de victoria.

**Fuera de alcance (specs futuros):**

- Modo asustado (fantasmas azules vulnerables).
- Comer fantasmas.
- Parpadeo (blinking) de los power pellets.

## Modelo de datos

```js
// maze.js — parseTile reconoce 'o' como power pellet (tile 4).
if ( character === 'o' ) return 4;

// Las 4 celdas de esquina pasan de '.' a 'o' en MAZE_STRING:
//   fila 1:  (1,1)  y (26,1)
//   fila 29: (1,29) y (26,29)
```

```js
// game.js — puntaje del power pellet.
const POWER_PELLET_SCORE = 50;
```

```js
// game.js — eatAt (creado en SPEC 03) come dot (2) o power pellet (4).
function eatAt( game, x, y ) {
  const tile = game.grid[ y ][ x ];
  if ( tile === 2 ) {
    game.grid[ y ][ x ] = 0;
    game.score += 10;
    game.dotsRemaining--;
    return;
  }
  if ( tile !== 4 ) return;
  game.grid[ y ][ x ] = 0;
  game.score += POWER_PELLET_SCORE;
}
```

Convenciones:

- El tile `4` es transitable. `isWall`, `nearestOpen` y `bfsDistances` solo tratan como muro el `1` (y el `3` para Pac-Man), así que fantasmas y Pac-Man lo atraviesan sin cambios.
- `createGame` ya cuenta solo tiles `2` en `dotsRemaining`; el tile `4` queda fuera de la victoria sin modificar nada.

## Plan de implementación

1. `maze.js`: mapear `'o'` → `4` en `parseTile` y cambiar las 4 celdas de esquina de `.` a `o` en `MAZE_STRING`. *(Funcional: el laberinto tiene 4 celdas de power pellet; aún no se dibujan ni comen.)*
2. `render.js`: añadir `drawPowerPellets(context, grid)` con radio 7 y llamarla desde `draw`. *(Funcional: los 4 power pellets se ven más grandes que los dots.)*
3. `game.js`: añadir `POWER_PELLET_SCORE = 50` y comer el tile `4` en `eatAt`. *(Funcional: comer un power pellet suma 50 y no altera `dotsRemaining`.)*

## Criterios de aceptación

- [ ] Se ven 4 power pellets más grandes que los dots, uno en cada esquina `(1,1)`, `(26,1)`, `(1,29)`, `(26,29)`.
- [ ] Comer un power pellet suma 50 puntos, y solo una vez por pellet.
- [ ] Comer un power pellet no asusta ni cambia el comportamiento de los fantasmas.
- [ ] Los power pellets no cuentan para ganar: se puede ganar sin comerlos.
- [ ] Comer todos los dots dejando pellets sin comer sigue mostrando "GANASTE".
- [ ] Los fantasmas atraviesan las celdas de power pellet sin atascarse.
- [ ] Perder una vida no restaura los power pellets ya comidos.
- [ ] No hay errores en la consola del navegador.

## Decisiones

- **Sí:** tile nuevo `4` (carácter `'o'`) en vez de una lista separada de coordenadas; el tile ya codifica la posición.
- **Sí:** 50 puntos, en la constante `POWER_PELLET_SCORE`.
- **Sí:** el power pellet reemplaza el dot de cada esquina (esas 4 celdas dejan de ser dot, por eso `dotsRemaining` baja en 4).
- **Sí:** extender `eatAt` con returns tempranos, en cumplimiento de la regla de estilo del SPEC 03.
- **No:** modo asustado ni comer fantasmas (spec futuro).
- **No:** parpadeo de los power pellets; se dibujan fijos. Si llega, va en otro spec.
- **No:** refactorizar el `10` del dot en una constante; se deja como está para minimizar el diff.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Reemplazar un dot por pellet reduce `dotsRemaining` en 4 y podría confundir la victoria | `createGame` cuenta solo tiles `2`; la victoria no exige pellets. Comportamiento documentado. |
| El tile `4` bloquee a fantasmas o a Pac-Man | `isWall`/`nearestOpen`/`bfsDistances` solo tratan como muro el `1` (y `3` para Pac-Man); el `4` es transitable. |
| Radio del pellet demasiado grande y que tape la pared | Radio 7, centrado en la celda (`TILE/2` = 10 de margen). |

## Qué **no** incluye

- Modo asustado / fantasmas azules.
- Comer fantasmas.
- Parpadeo de los power pellets.
- Cambiar la condición de victoria para exigir los pellets.

Cada uno, si llega, va en su propio spec.
