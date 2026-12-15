// game.js
// Estado y reglas. Depende de globals de maze.js: MAZE, TUNNEL_ROW,
// PACMAN_START, GHOST_STARTS, GHOST_RELEASE_INTERVAL.

const DIRECTIONS = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
};
const OPPOSITE = { left: 'right', right: 'left', up: 'down', down: 'up' };

const PACMAN_SPEED = 0.125; // 1/8 celda/frame -> alinea cada 8 frames
const GHOST_SPEED = 0.1;    // 1/10 celda/frame
const POWER_PELLET_SCORE = 50;
const DIRECTION_ORDER = [ 'up', 'left', 'down', 'right' ];
const PEN_TOP_ROW = 13;
const PEN_BOTTOM_ROW = 15;

/** Crea una partida nueva; la celda de inicio de Pac-Man arranca sin dot y los fantasmas sin liberar. */
function createGame() {
  const grid = MAZE.map( ( row ) => row.slice() );
  grid[ PACMAN_START.y ][ PACMAN_START.x ] = 0;

  let dots = 0;
  for ( const row of grid ) for ( const value of row ) if ( value === 2 ) dots++;

  return {
    state: 'start',
    score: 0,
    lives: 3,
    dotsRemaining: dots,
    ticks: 0,
    grid,
    pacman: {
      x: PACMAN_START.x,
      y: PACMAN_START.y,
      direction: 'left',
      nextDirection: null,
      speed: PACMAN_SPEED,
    },
    ghosts: GHOST_STARTS.map( ( ghostStart, index ) => ( {
      x: ghostStart.x,
      y: ghostStart.y,
      direction: 'up',
      speed: GHOST_SPEED,
      kind: ghostStart.kind,
      name: ghostStart.name,
      color: ghostStart.color,
      released: false,
      releaseAt: index * GHOST_RELEASE_INTERVAL,
    } ) ),
  };
}

/** Indica si un valor esta alineado a una celda entera (tolerancia 1e-3). */
function aligned( value ) {
  return Math.abs( value - Math.round( value ) ) < 1e-3;
}

/** Indica si la celda (x,y) bloquea al actor: pared para ambos, puerta solo para pacman. */
function isWall( grid, x, y, actor ) {
  if ( y < 0 || y >= grid.length ) return true;
  if ( x < 0 || x >= grid[ 0 ].length ) return true;
  const tile = grid[ y ][ x ];
  if ( tile === 1 ) return true;
  if ( tile === 3 && actor === 'pacman' ) return true;
  return false;
}

/** Indica si el actor puede avanzar desde (x,y) en la direccion dada. */
function canMove( grid, x, y, direction, actor ) {
  const delta = DIRECTIONS[ direction ];
  if ( !delta ) return false;
  const targetX = x + delta.x;
  const targetY = y + delta.y;
  if ( targetY === TUNNEL_ROW && ( targetX < 0 || targetX >= grid[ 0 ].length ) ) return true;
  return !isWall( grid, targetX, targetY, actor );
}

/** Devuelve la columna envuelta si la fila es la del tunel. */
function wrapX( x, y, width ) {
  if ( y !== TUNNEL_ROW ) return x;
  if ( x < 0 ) return x + width;
  if ( x >= width ) return x - width;
  return x;
}

/** Envuelve al actor al cruzar los bordes del tunel. */
function wrapTunnel( actor, width ) {
  if ( Math.round( actor.y ) !== TUNNEL_ROW ) return;
  actor.x = wrapX( actor.x, TUNNEL_ROW, width );
}

/** Devuelve la celda transitable (no muro) mas cercana al objetivo; si ya es transitable, la misma. */
function nearestOpen( grid, targetX, targetY ) {
  const height = grid.length;
  const width = grid[ 0 ].length;
  if ( targetY >= 0 && targetY < height && targetX >= 0 && targetX < width && grid[ targetY ][ targetX ] !== 1 ) {
    return { x: targetX, y: targetY };
  }
  let best = { x: 0, y: 0 };
  let bestDistance = Infinity;
  for ( let y = 0; y < height; y++ ) {
    for ( let x = 0; x < width; x++ ) {
      if ( grid[ y ][ x ] === 1 ) continue;
      const distance = Math.abs( x - targetX ) + Math.abs( y - targetY );
      if ( distance < bestDistance ) {
        bestDistance = distance;
        best = { x, y };
      }
    }
  }
  return best;
}

/** Devuelve una matriz con la distancia de camino mas corto desde cada celda transitable hasta el objetivo (Infinity en muros). */
function bfsDistances( grid, target ) {
  const height = grid.length;
  const width = grid[ 0 ].length;
  const distances = grid.map( ( row ) => row.map( () => Infinity ) );
  const start = nearestOpen( grid, target.x, target.y );
  distances[ start.y ][ start.x ] = 0;
  const queue = [ start ];
  let head = 0;
  while ( head < queue.length ) {
    const current = queue[ head++ ];
    for ( const direction of DIRECTION_ORDER ) {
      const delta = DIRECTIONS[ direction ];
      const nextX = wrapX( current.x + delta.x, current.y + delta.y, width );
      const nextY = current.y + delta.y;
      if ( nextY < 0 || nextY >= height || nextX < 0 || nextX >= width ) continue;
      if ( grid[ nextY ][ nextX ] === 1 ) continue;
      if ( distances[ nextY ][ nextX ] !== Infinity ) continue;
      distances[ nextY ][ nextX ] = distances[ current.y ][ current.x ] + 1;
      queue.push( { x: nextX, y: nextY } );
    }
  }
  return distances;
}

/** Elige la direccion que mas acerca al fantasma a su objetivo segun las distancias; solo da media vuelta en callejon. */
function stepToward( grid, x, y, currentDirection, distances ) {
  const width = grid[ 0 ].length;
  const options = DIRECTION_ORDER.filter(
    ( direction ) => direction !== OPPOSITE[ currentDirection ] && canMove( grid, x, y, direction, 'ghost' )
  );
  const choices = options.length ? options : [ OPPOSITE[ currentDirection ] ];
  let best = choices[ 0 ];
  let bestDistance = Infinity;
  for ( const direction of choices ) {
    const delta = DIRECTIONS[ direction ];
    const nextX = wrapX( x + delta.x, y + delta.y, width );
    const nextY = y + delta.y;
    const nextDistance = distances[ nextY ] ? distances[ nextY ][ nextX ] : Infinity;
    if ( nextDistance < bestDistance ) {
      bestDistance = nextDistance;
      best = direction;
    }
  }
  return best;
}

/** Aplica el giro pendiente de Pac-Man si la direccion es transitable. */
function applyPendingTurn( grid, pacman ) {
  if ( !pacman.nextDirection ) return;
  if ( !canMove( grid, pacman.x, pacman.y, pacman.nextDirection, 'pacman' ) ) return;
  pacman.direction = pacman.nextDirection;
  pacman.nextDirection = null;
}

/** Come el dot o el power pellet de la celda (x,y) y actualiza puntaje y dots restantes. */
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

/** Alinea a Pac-Man, aplica el giro pendiente y come; devuelve false si no puede avanzar. */
function preparePacmanCell( game, pacman ) {
  pacman.x = Math.round( pacman.x );
  pacman.y = Math.round( pacman.y );
  applyPendingTurn( game.grid, pacman );
  eatAt( game, pacman.x, pacman.y );
  return canMove( game.grid, pacman.x, pacman.y, pacman.direction, 'pacman' );
}

/** Mueve a Pac-Man, aplica el giro pendiente y come dots. */
function movePacman( game ) {
  const pacman = game.pacman;
  const grid = game.grid;
  const width = grid[ 0 ].length;

  if ( aligned( pacman.x ) && aligned( pacman.y ) && !preparePacmanCell( game, pacman ) ) return;

  const delta = DIRECTIONS[ pacman.direction ];
  pacman.x += delta.x * pacman.speed;
  pacman.y += delta.y * pacman.speed;
  wrapTunnel( pacman, width );
}

/** Devuelve la celda objetivo del fantasma segun su personalidad. */
function targetOf( game, ghost ) {
  const pacman = game.pacman;
  const pacmanX = Math.round( pacman.x );
  const pacmanY = Math.round( pacman.y );
  const pacmanDirection = DIRECTIONS[ pacman.direction ] || { x: 0, y: 0 };

  if ( ghost.kind === 'chaser' ) {
    return { x: pacmanX, y: pacmanY };
  }
  if ( ghost.kind === 'ambusher' ) {
    return { x: pacmanX + pacmanDirection.x * 4, y: pacmanY + pacmanDirection.y * 4 };
  }
  if ( ghost.kind === 'flanker' ) {
    const blinky = game.ghosts.find( ( other ) => other.kind === 'chaser' );
    const blinkyX = blinky ? Math.round( blinky.x ) : pacmanX;
    const blinkyY = blinky ? Math.round( blinky.y ) : pacmanY;
    return {
      x: 2 * ( pacmanX + pacmanDirection.x * 2 ) - blinkyX,
      y: 2 * ( pacmanY + pacmanDirection.y * 2 ) - blinkyY,
    };
  }
  const ghostX = Math.round( ghost.x );
  const ghostY = Math.round( ghost.y );
  const distance = Math.abs( ghostX - pacmanX ) + Math.abs( ghostY - pacmanY );
  return distance > 8 ? { x: pacmanX, y: pacmanY } : { x: 1, y: 29 };
}

/** Elige la nueva direccion del fantasma hacia su objetivo. */
function decideGhost( game, ghost ) {
  const grid = game.grid;
  const distances = bfsDistances( grid, targetOf( game, ghost ) );
  ghost.direction = stepToward( grid, ghost.x, ghost.y, ghost.direction, distances );
}

/** Invierte la direccion vertical del fantasma si toca el borde superior o inferior de la pen. */
function flipDirectionInPen( ghost ) {
  if ( ghost.direction === 'up' && ghost.y <= PEN_TOP_ROW ) {
    ghost.direction = 'down';
    return;
  }
  if ( ghost.direction === 'down' && ghost.y >= PEN_BOTTOM_ROW ) ghost.direction = 'up';
}

/** Rebota verticalmente al fantasma sin liberar entre las filas superior e inferior de la pen. */
function bounceInPen( ghost ) {
  if ( aligned( ghost.y ) ) {
    ghost.y = Math.round( ghost.y );
    flipDirectionInPen( ghost );
  }
  const delta = DIRECTIONS[ ghost.direction ];
  ghost.y += delta.y * ghost.speed;
}

/** Alinea al fantasma y decide su direccion; devuelve false si no puede avanzar. */
function prepareGhostCell( game, ghost ) {
  ghost.x = Math.round( ghost.x );
  ghost.y = Math.round( ghost.y );
  decideGhost( game, ghost );
  return canMove( game.grid, ghost.x, ghost.y, ghost.direction, 'ghost' );
}

/** Mueve al fantasma un frame: rebota dentro de la pen si no fue liberado o avanza hacia su objetivo. */
function moveGhost( game, ghost ) {
  const grid = game.grid;
  const width = grid[ 0 ].length;

  if ( !ghost.released ) {
    bounceInPen( ghost );
    return;
  }

  if ( aligned( ghost.x ) && aligned( ghost.y ) && !prepareGhostCell( game, ghost ) ) return;

  const delta = DIRECTIONS[ ghost.direction ];
  ghost.x += delta.x * ghost.speed;
  ghost.y += delta.y * ghost.speed;
  wrapTunnel( ghost, width );
}

/** Devuelve a Pac-Man a su celda inicial mirando a la izquierda. */
function resetPacman( pacman ) {
  pacman.x = PACMAN_START.x;
  pacman.y = PACMAN_START.y;
  pacman.direction = 'left';
  pacman.nextDirection = null;
}

/** Devuelve a los fantasmas a la pen, sin liberar y con su tick de salida recalculado. */
function resetGhosts( game ) {
  game.ghosts.forEach( ( ghost, index ) => {
    ghost.x = GHOST_STARTS[ index ].x;
    ghost.y = GHOST_STARTS[ index ].y;
    ghost.direction = 'up';
    ghost.released = false;
    ghost.releaseAt = index * GHOST_RELEASE_INTERVAL;
  } );
}

/** Reinicia posiciones y salida escalonada tras perder una vida. */
function resetPositions( game ) {
  resetPacman( game.pacman );
  resetGhosts( game );
  game.ticks = 0;
}

/** Indica si dos actores ocupan la misma celda. */
function collides( first, second ) {
  return Math.abs( first.x - second.x ) < 0.5 && Math.abs( first.y - second.y ) < 0.5;
}

/** Marca como liberados a los fantasmas cuyo tick de salida ya se alcanzo. */
function releaseGhosts( game ) {
  for ( const ghost of game.ghosts ) {
    if ( !ghost.released && game.ticks >= ghost.releaseAt ) ghost.released = true;
  }
}

/** Avanza un frame de juego: liberacion, movimiento, colisiones y estado de victoria o derrota. */
function update( game ) {
  game.ticks++;
  releaseGhosts( game );
  movePacman( game );
  game.ghosts.forEach( ( ghost ) => moveGhost( game, ghost ) );

  for ( const ghost of game.ghosts ) {
    if ( !collides( game.pacman, ghost ) ) continue;
    game.lives--;
    if ( game.lives <= 0 ) {
      game.state = 'lost';
      return;
    }
    resetPositions( game );
    break;
  }

  if ( game.dotsRemaining <= 0 ) game.state = 'won';
}

window.createGame = createGame;
window.update = update;
window.DIRECTIONS = DIRECTIONS;
