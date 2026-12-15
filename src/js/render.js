// render.js
// Dibujo arcade sobre canvas. Usa game.grid (no MAZE) para reflejar dots comidos.

const TILE = 20;
const WALL_COLOR = '#2121ff';
const DOOR_COLOR = '#ffb8ff';
const DOT_COLOR = '#ffb897';
const PACMAN_ROTATIONS = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
};

/** Devuelve el centro en pixeles de la celda (x,y). */
function cellCenter( x, y ) {
  return { centerX: x * TILE + TILE / 2, centerY: y * TILE + TILE / 2 };
}

/** Dibuja las paredes como lineas que conectan centros de celdas-pared adyacentes. */
function drawWalls( context, grid ) {
  const height = grid.length;
  const width = grid[ 0 ].length;
  context.strokeStyle = WALL_COLOR;
  context.lineWidth = 2.5;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  for ( let y = 0; y < height; y++ ) {
    for ( let x = 0; x < width; x++ ) {
      if ( grid[ y ][ x ] !== 1 ) continue;
      const { centerX, centerY } = cellCenter( x, y );
      if ( x + 1 < width && grid[ y ][ x + 1 ] === 1 ) {
        context.moveTo( centerX, centerY );
        context.lineTo( centerX + TILE, centerY );
      }
      if ( y + 1 < height && grid[ y + 1 ][ x ] === 1 ) {
        context.moveTo( centerX, centerY );
        context.lineTo( centerX, centerY + TILE );
      }
      const isolated =
        ( x + 1 >= width || grid[ y ][ x + 1 ] !== 1 ) &&
        ( x - 1 < 0 || grid[ y ][ x - 1 ] !== 1 ) &&
        ( y + 1 >= height || grid[ y + 1 ][ x ] !== 1 ) &&
        ( y - 1 < 0 || grid[ y - 1 ][ x ] !== 1 );
      if ( isolated ) {
        context.moveTo( centerX - 3, centerY );
        context.lineTo( centerX + 3, centerY );
      }
    }
  }
  context.stroke();
}

/** Dibuja la puerta de la pen como una linea horizontal por celda. */
function drawDoor( context, grid ) {
  const height = grid.length;
  const width = grid[ 0 ].length;
  context.strokeStyle = DOOR_COLOR;
  context.lineWidth = 3;
  context.beginPath();
  for ( let y = 0; y < height; y++ ) {
    for ( let x = 0; x < width; x++ ) {
      if ( grid[ y ][ x ] !== 3 ) continue;
      const pixelX = x * TILE;
      const pixelY = y * TILE + TILE / 2;
      context.moveTo( pixelX, pixelY );
      context.lineTo( pixelX + TILE, pixelY );
    }
  }
  context.stroke();
}

/** Dibuja los dots que quedan en la grilla. */
function drawDots( context, grid ) {
  context.fillStyle = DOT_COLOR;
  for ( let y = 0; y < grid.length; y++ ) {
    for ( let x = 0; x < grid[ 0 ].length; x++ ) {
      if ( grid[ y ][ x ] !== 2 ) continue;
      const { centerX, centerY } = cellCenter( x, y );
      context.beginPath();
      context.arc( centerX, centerY, 2.5, 0, Math.PI * 2 );
      context.fill();
    }
  }
}

/** Dibuja los power pellets como circulos mas grandes que los dots. */
function drawPowerPellets( context, grid ) {
  context.fillStyle = DOT_COLOR;
  for ( let y = 0; y < grid.length; y++ ) {
    for ( let x = 0; x < grid[ 0 ].length; x++ ) {
      if ( grid[ y ][ x ] !== 4 ) continue;
      const { centerX, centerY } = cellCenter( x, y );
      context.beginPath();
      context.arc( centerX, centerY, 7, 0, Math.PI * 2 );
      context.fill();
    }
  }
}

/** Dibuja a Pac-Man con la boca animada y orientada segun su direccion. */
function drawPacman( context, pacman, frame ) {
  const { centerX, centerY } = cellCenter( pacman.x, pacman.y );
  const rotation = PACMAN_ROTATIONS[ pacman.direction ] ?? 0;

  const open = ( Math.sin( frame * 0.3 ) * 0.5 + 0.5 ) * 0.28 + 0.02;

  context.fillStyle = '#ffff00';
  context.beginPath();
  context.moveTo( centerX, centerY );
  context.arc( centerX, centerY, TILE / 2 - 1, rotation + open * Math.PI, rotation - open * Math.PI );
  context.closePath();
  context.fill();
}

/** Dibuja un fantasma con su color y ojos orientados segun su direccion. */
function drawGhost( context, ghost ) {
  const color = ghost.color;
  const { centerX, centerY } = cellCenter( ghost.x, ghost.y );
  const radius = TILE / 2 - 1;
  const bottom = centerY + radius;
  const left = centerX - radius;
  const right = centerX + radius;

  context.fillStyle = color;
  context.beginPath();
  context.arc( centerX, centerY - 1, radius, Math.PI, 0, false );
  context.lineTo( right, bottom );
  context.lineTo( right - radius * 0.66, bottom - 4 );
  context.lineTo( centerX, bottom );
  context.lineTo( left + radius * 0.66, bottom - 4 );
  context.lineTo( left, bottom );
  context.closePath();
  context.fill();

  const direction = DIRECTIONS[ ghost.direction ] || { x: 0, y: 0 };
  const eyeOffsetX = direction.x * 1.6;
  const eyeOffsetY = direction.y * 1.6;
  for ( const offset of [ -3.5, 3.5 ] ) {
    context.fillStyle = '#fff';
    context.beginPath();
    context.arc( centerX + offset, centerY - 1, 3, 0, Math.PI * 2 );
    context.fill();
    context.fillStyle = '#0000bb';
    context.beginPath();
    context.arc( centerX + offset + eyeOffsetX, centerY - 1 + eyeOffsetY, 1.5, 0, Math.PI * 2 );
    context.fill();
  }
}

/** Dibuja el marcador de puntaje y vidas sobre la fila superior. */
function drawHUD( context, game, width ) {
  context.fillStyle = '#fff';
  context.font = '14px "Courier New", monospace';
  context.textBaseline = 'top';
  context.textAlign = 'left';
  context.fillText( 'SCORE ' + game.score, 8, 4 );
  context.textAlign = 'right';
  context.fillText( 'VIDAS ' + game.lives, width * TILE - 8, 4 );
}

/** Dibuja un frame completo: fondo, laberinto, dots, actores y HUD. */
function draw( context, game, frame ) {
  const grid = game.grid;
  const width = grid[ 0 ].length;
  const height = grid.length;

  context.fillStyle = '#000';
  context.fillRect( 0, 0, width * TILE, height * TILE );

  drawWalls( context, grid );
  drawDoor( context, grid );
  drawDots( context, grid );
  drawPowerPellets( context, grid );
  drawPacman( context, game.pacman, frame );
  game.ghosts.forEach( ( ghost ) => drawGhost( context, ghost ) );
  drawHUD( context, game, width );
}

window.draw = draw;
