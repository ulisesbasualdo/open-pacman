# SPEC 03 — Eliminar `else` e `if` anidados

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-15
> **Objetivo:** Refactorizar el código para eliminar `else`/`else if` y aplanar los `if` anidados usando returns tempranos, sin cambiar el comportamiento.

## Alcance

**Incluye:**

- Regla nueva en `AGENTS.md`: evitar `if` anidados y `else`; preferir returns tempranos.
- Eliminar los 8 `else`/`else if` existentes en `game.js`, `render.js` y `main.js`.
- Aplanar los `if` anidados de `movePacman`, `moveGhost`, `bounceInPen` y `update` extrayendo helpers con returns tempranos.
- Mantener intacto el comportamiento del juego.

**Fuera de alcance (specs futuros):**

- Power pellets.
- Cambios de reglas, velocidades o puntajes.
- Nuevos tests o herramientas de build.

## Modelo de datos

Este spec no introduce estructuras de datos nuevas. Solo cambia la forma de las funciones existentes:

- `maze.js` no se toca.
- `game.js`: helper `wrapX(x, y, width)` para envolver la columna en el túnel; helpers `flipDirectionInPen`, `applyPendingTurn`, `eatAt`, `preparePacmanCell`, `prepareGhostCell` con returns tempranos.
- `render.js`: tabla `PACMAN_ROTATIONS` por dirección para evitar la cadena `if/else if`.
- `main.js`: dos `if` independientes en `loop` para los overlays de victoria y derrota.

## Plan de implementación

1. `AGENTS.md`: añadir la regla de evitar `if` anidados y `else`, prefiriendo returns tempranos. *(Sin cambio funcional.)*
2. `game.js`: introducir `wrapX` y usarlo en `bfsDistances` y `stepToward`; reescribir `wrapTunnel` y `bounceInPen` con guard clauses y el helper `flipDirectionInPen`. *(Funcional: mismos movimientos y colisiones.)*
3. `game.js`: extraer `applyPendingTurn`, `eatAt`, `preparePacmanCell` y `prepareGhostCell`; reescribir `movePacman` y `moveGhost` sin `if` anidados. *(Funcional: Pac-Man y fantasmas se mueven y comen igual.)*
4. `game.js`: en `update`, usar `continue` para ignorar fantasmas sin colisión y aplanar el manejo de la colisión. *(Funcional: perder vidas y estados won/lost igual que antes.)*
5. `render.js`: reemplazar la cadena `if/else if` de rotación de Pac-Man por la tabla `PACMAN_ROTATIONS`. *(Funcional: Pac-Man mira en la misma dirección que antes.)*
6. `main.js`: reemplazar `else if` de `loop` por dos `if` independientes. *(Funcional: los overlays ganar/perder se muestran igual.)*

## Criterios de aceptación

- [ ] No queda ningún `else` ni `else if` en `src/js/*.js`.
- [ ] `movePacman`, `moveGhost`, `bounceInPen` y `update` no tienen `if` anidados.
- [ ] Pac-Man gira, come dots y suma 10 puntos igual que antes.
- [ ] Los 4 fantasmas salen escalonados, rebotan en la pen y persiguen igual que antes.
- [ ] Las flechas, WASD, Enter y Espacio siguen funcionando.
- [ ] Ganar muestra "GANASTE" y perder vidas muestra "PERDISTE".
- [ ] `AGENTS.md` documenta la nueva regla de estilo.
- [ ] No hay errores en la consola del navegador.

## Decisiones

- **Sí:** refactor behavior-preserving antes de añadir los power pellets, para que el spec 04 ya cumpla la regla.
- **Sí:** extraer helpers pequeños con returns tempranos en vez de anidar más condiciones.
- **Sí:** tabla de rotaciones por dirección en `render.js` en lugar de `if/else if`.
- **No:** tocar `maze.js`; no hay `else` ni cambios de datos.
- **No:** añadir comentarios dentro del cuerpo de funciones; todo va en JSDoc.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Un refactor cambia sutilmente el movimiento o los giros | Los helpers conservan exactamente las mismas condiciones y ORDEN de operaciones; verificación manual de Start, flechas, comer dots y colisiones. |
| Extraer `preparePacmanCell`/`prepareGhostCell` altera el orden de alineado | Se mantiene el mismo orden: redondear, decidir/consumir, comprobar `canMove`. |

## Qué **no** incluye

- Power pellets.
- Cambios de reglas, velocidades o puntajes.
- Tests automatizados o build.

Cada uno, si llega, va en su propio spec.
