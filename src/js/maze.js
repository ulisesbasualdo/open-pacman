// maze.js
// Laberinto 28x31 fiel a la geometria del nivel 1 de Pac-Man.
// Se escribe como 31 strings de 28 chars (legible) y se parsea a numeros.
//   '#' pared(1) · '.' dot(2) · ' ' vacio transitable(0) · '-' puerta pen(3) · 'o' power pellet(4)
// Coordenadas: celda (x,y), origen arriba-izquierda. x in [0,27], y in [0,30].
// Simetrico respecto al eje vertical central (entre cols 13 y 14).

const MAZE_STRING = [
  '############################', // 0  borde
  '#o...........##...........o#', // 1  power pellets en (1,1) y (26,1)
  '#.####.#####.##.#####.####.#', // 2
  '#.####.#####.##.#####.####.#', // 3
  '#.####.#####.##.#####.####.#', // 4
  '#..........................#', // 5
  '#.####.##.########.##.####.#', // 6
  '#.####.##.########.##.####.#', // 7
  '#......##....##....##......#', // 8
  '######.#####.##.#####.######', // 9
  '######.#####.##.#####.######', // 10
  '######.##..........##.######', // 11
  '######.##.###--###.##.######', // 12  puerta pen cols 13-14
  '######.##.#      #.##.######', // 13  interior pen
  '          #      #          ', // 14  tunel (extremos abiertos) + pen
  '######.##.#      #.##.######', // 15  interior pen
  '######.##.########.##.######', // 16  fondo pen
  '######.##..........##.######', // 17
  '######.#####.##.#####.######', // 18
  '######.#####.##.#####.######', // 19
  '#............##............#', // 20
  '#.####.#####.##.#####.####.#', // 21
  '#.####.#####.##.#####.####.#', // 22
  '#...##................##...#', // 23  fila inicio Pacman (13,23)
  '###.##.##.########.##.##.###', // 24
  '###.##.##.########.##.##.###', // 25
  '#......##....##....##......#', // 26
  '#.##########.##.##########.#', // 27
  '#.##########.##.##########.#', // 28
  '#o........................o#', // 29 power pellets en (1,29) y (26,29)
  '############################', // 30  borde
];

/** Convierte un caracter del laberinto en su valor numerico de tile; espacio es vacio transitable. */
function parseTile( character ) {
  if ( character === '#' ) return 1;
  if ( character === '.' ) return 2;
  if ( character === '-' ) return 3;
  if ( character === 'o' ) return 4;
  return 0;
}

// Matriz numerica pristina (no se muta; cada partida copia esto).
const MAZE = MAZE_STRING.map( ( row ) => row.split( '' ).map( parseTile ) );

const TUNNEL_ROW = 14;
const PACMAN_START = { x: 13, y: 23 };
const GHOST_STARTS = [
  { name: 'Blinky', kind: 'chaser',   color: '#ff0000', x: 13, y: 14 }, // dentro de la pen
  { name: 'Pinky',  kind: 'ambusher', color: '#ffb8ff', x: 14, y: 14 }, // dentro de la pen
  { name: 'Inky',   kind: 'flanker',  color: '#00ffff', x: 13, y: 15 }, // dentro de la pen
  { name: 'Clyde',  kind: 'scatter',  color: '#ffb852', x: 14, y: 15 }, // dentro de la pen
];
const GHOST_RELEASE_INTERVAL = 90; // frames (~1.5s a 60fps)

window.MAZE = MAZE;
window.TUNNEL_ROW = TUNNEL_ROW;
window.PACMAN_START = PACMAN_START;
window.GHOST_STARTS = GHOST_STARTS;
window.GHOST_RELEASE_INTERVAL = GHOST_RELEASE_INTERVAL;
