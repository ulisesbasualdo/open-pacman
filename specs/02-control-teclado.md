# SPEC 02 — Control de Pac-Man por teclado

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-15
> **Objetivo:** Permitir manejar a Pac-Man con las flechas y WASD, e iniciar o reiniciar la partida con Enter o Espacio.

## Alcance

**Incluye:**

- Arreglar el bug que rompe el giro por teclado (`game.pacman.nextDir` en `main.js` vs `nextDirection` en `game.js`).
- Mover a Pac-Man con las flechas y con WASD.
- Iniciar y reiniciar la partida con Enter o Espacio.

**Fuera de alcance (specs futuros):**

- Pausa con P o Esc.
- Teclas configurables.
- Soporte de gamepad o táctil.

## Modelo de datos

Este spec no introduce estructuras de datos nuevas. Solo extiende el mapeo de teclas existente en `main.js`, normalizando `event.key` con `toLowerCase()`:

```js
const KEY_DIRECTION = {
  arrowleft: 'left',  arrowright: 'right',
  arrowup: 'up',      arrowdown: 'down',
  a: 'left',          d: 'right',
  w: 'up',            s: 'down',
};
```

## Plan de implementación

1. `main.js`: corregir `game.pacman.nextDir` por `game.pacman.nextDirection`, normalizar `event.key` con `toLowerCase()` y ampliar `KEY_DIRECTION` con `w/a/s/d`. *(Funcional: flechas y WASD mueven a Pac-Man.)*
2. `main.js`: manejar Enter y Espacio para llamar a `startGame()` cuando el estado no es `playing`. *(Funcional: iniciar y reiniciar con teclado.)*

## Criterios de aceptación

- [ ] Las flechas mueven a Pac-Man (aplica el giro en la dirección elegida).
- [ ] WASD mueve a Pac-Man igual que las flechas.
- [ ] Enter inicia y reinicia la partida desde los overlays (start, won, lost).
- [ ] Espacio inicia y reinicia la partida desde los overlays.
- [ ] Las teclas de movimiento no hacen scroll de la página.
- [ ] Presionar teclas de movimiento en estado no `playing` no rompe nada.
- [ ] No hay errores en la consola del navegador.

## Decisiones

- **Sí:** WASD además de las flechas, con `event.key.toLowerCase()` para soportar mayúsculas con Shift.
- **Sí:** Enter y Espacio para iniciar/reiniciar desde cualquier estado no `playing`.
- **No:** pausa con P/Esc. Va en otro spec si llega.
- **No:** teclas configurables ni soporte de gamepad/táctil.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Espacio/Enter disparen el botón enfocado y reinicien dos veces | `startGame()` es idempotente; además se hace `preventDefault()` en esas teclas. |
| Espacio haga scroll de la página | `preventDefault()` en Espacio. |

## Qué **no** incluye

- Pausa (P/Esc).
- Teclas configurables.
- Gamepad o táctil.

Cada uno, si llega, va en su propio spec.
