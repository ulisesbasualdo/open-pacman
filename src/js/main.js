// main.js
// Bucle, teclado y pantallas. Usa createGame/update/draw (globals).

const canvas = document.getElementById( 'game' );
const context = canvas.getContext( '2d' );
const overlay = document.getElementById( 'overlay' );
const actionButton = document.getElementById( 'action-btn' );

let game = createGame();
let frame = 0;

const KEY_DIRECTION = {
  arrowleft: 'left',
  arrowright: 'right',
  arrowup: 'up',
  arrowdown: 'down',
  a: 'left',
  d: 'right',
  w: 'up',
  s: 'down',
};

document.addEventListener( 'keydown', ( event ) => {
  const direction = KEY_DIRECTION[ event.key.toLowerCase() ];
  if ( !direction ) return;
  event.preventDefault();
  if ( game.state === 'playing' ) game.pacman.nextDirection = direction;
} );

/** Muestra el overlay con titulo, clase opcional y boton de accion. */
function showOverlay( title, className, buttonLabel ) {
  overlay.innerHTML =
    '<h1' + ( className ? ' class="' + className + '"' : '' ) + '>' + title + '</h1>' +
    '<button id="action-btn">' + buttonLabel + '</button>';
  overlay.classList.add( 'show' );
  document.getElementById( 'action-btn' ).addEventListener( 'click', startGame );
}

/** Crea una partida nueva y la pone en estado playing. */
function startGame() {
  game = createGame();
  game.state = 'playing';
  overlay.classList.remove( 'show' );
}

if ( actionButton ) actionButton.addEventListener( 'click', startGame );

/** Inicia o reinicia la partida con Enter o Espacio cuando no esta en curso. */
function handleStartKey( event ) {
  if ( event.key !== 'Enter' && event.key !== ' ' ) return;
  event.preventDefault();
  if ( game.state !== 'playing' ) startGame();
}

document.addEventListener( 'keydown', handleStartKey );

/** Avanza el juego y redibuja en cada frame; muestra overlay al ganar o perder. */
function loop() {
  frame++;
  if ( game.state === 'playing' ) {
    update( game );
    if ( game.state === 'won' ) showOverlay( 'GANASTE', 'win', 'Reiniciar' );
    else if ( game.state === 'lost' ) showOverlay( 'PERDISTE', 'lose', 'Reiniciar' );
  }
  draw( context, game, frame );
  requestAnimationFrame( loop );
}

loop();
