/* =============================================
   GAME OF LIFE — gol.js
   Theory of Computation Project

   WHAT THIS FILE DOES:
   - Creates and manages the 2D grid
   - Applies the 4 Game of Life rules each step
   - Draws the grid on an HTML Canvas
   - Handles mouse drawing on the grid
   ============================================= */


// ── GRID SETTINGS ──────────────────────────────
const GOL_CELL_SIZE = 13;    // size of each cell in pixels
const GOL_COLS = Math.floor(800 / GOL_CELL_SIZE);  // number of columns
const GOL_ROWS = Math.floor(500 / GOL_CELL_SIZE);  // number of rows

// ── STATE VARIABLES ────────────────────────────
let golGrid      = [];        // 2D array storing alive(1) or dead(0) for every cell
let golGen       = 0;         // which generation (step) we are on
let golRunning   = false;     // is the simulation playing right now?
let golTimer     = null;      // stores the setInterval timer
let golIsDrawing = false;     // is the mouse held down on the canvas?
let golPaintVal  = 1;         // are we painting alive(1) or dead(0)?

// ── CANVAS SETUP ───────────────────────────────
const golCanvas = document.getElementById('gol-canvas');
const golCtx    = golCanvas.getContext('2d');  // 2D drawing context


// ── HELPER: Make an empty 2D grid ──────────────
// Creates a 2D array of size [rows][cols] filled with 0s (all dead)
function makeGOLGrid() {
  return Array.from({ length: GOL_ROWS }, () => new Array(GOL_COLS).fill(0));
}


// ── DRAW THE GRID ──────────────────────────────
// Called every time something changes — redraws the entire canvas
function drawGOL() {
  // Clear canvas
  golCtx.clearRect(0, 0, golCanvas.width, golCanvas.height);

  let aliveCount = 0;

  // Loop through every cell
  for (let row = 0; row < GOL_ROWS; row++) {
    for (let col = 0; col < GOL_COLS; col++) {

      const x = col * GOL_CELL_SIZE;
      const y = row * GOL_CELL_SIZE;

      if (golGrid[row][col] === 1) {
        // ALIVE cell — draw green square
        golCtx.fillStyle = '#1a3a8f';
        golCtx.fillRect(x + 1, y + 1, GOL_CELL_SIZE - 2, GOL_CELL_SIZE - 2);
        aliveCount++;
      } else {
        // DEAD cell — draw very subtle square
        golCtx.fillStyle = '#f8faff';
        golCtx.fillRect(x + 1, y + 1, GOL_CELL_SIZE - 2, GOL_CELL_SIZE - 2);
      }
    }
  }

  // Draw grid lines
  golCtx.strokeStyle = '#d0e0f0';
  golCtx.lineWidth   = 0.5;

  for (let row = 0; row <= GOL_ROWS; row++) {
    golCtx.beginPath();
    golCtx.moveTo(0, row * GOL_CELL_SIZE);
    golCtx.lineTo(golCanvas.width, row * GOL_CELL_SIZE);
    golCtx.stroke();
  }
  for (let col = 0; col <= GOL_COLS; col++) {
    golCtx.beginPath();
    golCtx.moveTo(col * GOL_CELL_SIZE, 0);
    golCtx.lineTo(col * GOL_CELL_SIZE, golCanvas.height);
    golCtx.stroke();
  }

  // Update the stats display
  document.getElementById('gol-gen').textContent   = golGen;
  document.getElementById('gol-alive').textContent = aliveCount;
}


// ── COUNT NEIGHBOURS ───────────────────────────
// For a given cell at (row, col), count how many of its 8 neighbours are alive
// Uses WRAPPING — cells on the edge wrap around to the other side
function countNeighbours(grid, row, col) {
  let count = 0;

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;  // skip the cell itself

      // Wrap around edges using modulo
      const neighbourRow = (row + dr + GOL_ROWS) % GOL_ROWS;
      const neighbourCol = (col + dc + GOL_COLS) % GOL_COLS;

      count += grid[neighbourRow][neighbourCol];
    }
  }

  return count;
}


// ── STEP THE SIMULATION (apply rules once) ─────
// This is the HEART of Game of Life
// Applies all 4 rules to every cell simultaneously
function stepGOL() {
  const nextGrid = makeGOLGrid();  // create a fresh empty grid for next generation

  for (let row = 0; row < GOL_ROWS; row++) {
    for (let col = 0; col < GOL_COLS; col++) {

      const alive     = golGrid[row][col];           // is this cell alive?
      const neighbours = countNeighbours(golGrid, row, col);  // how many live neighbours?

      // THE 4 RULES OF GAME OF LIFE:
      if (alive === 1 && neighbours < 2) {
        nextGrid[row][col] = 0;   // Rule 1: Underpopulation → dies
      } else if (alive === 1 && (neighbours === 2 || neighbours === 3)) {
        nextGrid[row][col] = 1;   // Rule 2: Survival → lives on
      } else if (alive === 1 && neighbours > 3) {
        nextGrid[row][col] = 0;   // Rule 3: Overpopulation → dies
      } else if (alive === 0 && neighbours === 3) {
        nextGrid[row][col] = 1;   // Rule 4: Reproduction → born!
      }
      // otherwise stays dead (0) — already 0 in nextGrid
    }
  }

  golGrid = nextGrid;  // replace current grid with next generation
  golGen++;            // increment generation counter
  drawGOL();           // redraw
}


// ── PLAY / PAUSE ───────────────────────────────
function toggleGOL() {
  golRunning = !golRunning;

  const btn = document.getElementById('gol-play-btn');
  btn.textContent = golRunning ? '⏸ Pause' : '▶ Play';

  if (golRunning) {
    startGOLTimer();
  } else {
    clearInterval(golTimer);
  }
}

function startGOLTimer() {
  clearInterval(golTimer);
  const fps = parseInt(document.getElementById('gol-speed').value);
  golTimer = setInterval(stepGOL, 1000 / fps);
}

function onGOLSpeedChange(value) {
  document.getElementById('gol-speed-val').textContent = value;
  if (golRunning) startGOLTimer();  // restart timer at new speed
}


// ── CLEAR THE GRID ─────────────────────────────
function clearGOL() {
  clearInterval(golTimer);
  golRunning = false;
  document.getElementById('gol-play-btn').textContent = '▶ Play';
  golGrid = makeGOLGrid();
  golGen  = 0;
  drawGOL();
}


// ── PREDEFINED PATTERNS ────────────────────────
// Each pattern is defined as a list of [row, col] offsets from the centre

const PATTERNS = {

  // Glider — moves diagonally across the grid
  glider: [
    [0, 1],
    [1, 2],
    [2, 0], [2, 1], [2, 2]
  ],

  // Blinker — oscillates between horizontal and vertical (period 2)
  blinker: [
    [0, 0], [0, 1], [0, 2]
  ],

  // Beacon — two blocks that flash (period 2)
  beacon: [
    [0, 0], [0, 1],
    [1, 0],
    [2, 3],
    [3, 2], [3, 3]
  ],

  // Pulsar — large oscillator with period 3
  pulsar: [
    [2,4],[2,5],[2,6],[2,10],[2,11],[2,12],
    [4,2],[4,7],[4,9],[4,14],
    [5,2],[5,7],[5,9],[5,14],
    [6,2],[6,7],[6,9],[6,14],
    [7,4],[7,5],[7,6],[7,10],[7,11],[7,12],
    [9,4],[9,5],[9,6],[9,10],[9,11],[9,12],
    [10,2],[10,7],[10,9],[10,14],
    [11,2],[11,7],[11,9],[11,14],
    [12,2],[12,7],[12,9],[12,14],
    [14,4],[14,5],[14,6],[14,10],[14,11],[14,12]
  ],

  // Gosper Glider Gun — produces a stream of gliders forever!
  gosper: [
    [5,1],[5,2],[6,1],[6,2],
    [5,11],[6,11],[7,11],
    [4,12],[8,12],
    [3,13],[9,13],
    [3,14],[9,14],
    [6,15],
    [4,16],[8,16],
    [5,17],[6,17],[7,17],
    [6,18],
    [3,21],[4,21],[5,21],
    [3,22],[4,22],[5,22],
    [2,23],[6,23],
    [1,25],[2,25],[6,25],[7,25],
    [3,35],[4,35],[3,36],[4,36]
  ]
};


function loadPattern(name) {
  clearGOL();

  if (name === 'random') {
    // Fill grid randomly — 30% chance each cell is alive
    for (let row = 0; row < GOL_ROWS; row++) {
      for (let col = 0; col < GOL_COLS; col++) {
        golGrid[row][col] = Math.random() < 0.3 ? 1 : 0;
      }
    }
  } else {
    const cells = PATTERNS[name];
    // Place pattern in the centre of the grid
    const offsetRow = Math.floor(GOL_ROWS / 2) - 8;
    const offsetCol = Math.floor(GOL_COLS / 2) - 8;

    cells.forEach(([r, c]) => {
      const row = offsetRow + r;
      const col = offsetCol + c;
      if (row >= 0 && row < GOL_ROWS && col >= 0 && col < GOL_COLS) {
        golGrid[row][col] = 1;
      }
    });
  }

  drawGOL();
}


// ── MOUSE DRAWING ──────────────────────────────
// Get which grid cell was clicked based on mouse position
function getGOLCell(event) {
  const rect   = golCanvas.getBoundingClientRect();
  const scaleX = golCanvas.width  / rect.width;
  const scaleY = golCanvas.height / rect.height;
  const col = Math.floor((event.clientX - rect.left) * scaleX / GOL_CELL_SIZE);
  const row = Math.floor((event.clientY - rect.top)  * scaleY / GOL_CELL_SIZE);
  return [row, col];
}

golCanvas.addEventListener('mousedown', (e) => {
  golIsDrawing = true;
  const [row, col] = getGOLCell(e);
  if (row >= 0 && row < GOL_ROWS && col >= 0 && col < GOL_COLS) {
    // Toggle: if cell is alive, paint dead; if dead, paint alive
    golPaintVal = golGrid[row][col] ? 0 : 1;
    golGrid[row][col] = golPaintVal;
    drawGOL();
  }
});

golCanvas.addEventListener('mousemove', (e) => {
  if (!golIsDrawing) return;
  const [row, col] = getGOLCell(e);
  if (row >= 0 && row < GOL_ROWS && col >= 0 && col < GOL_COLS) {
    golGrid[row][col] = golPaintVal;
    drawGOL();
  }
});

window.addEventListener('mouseup', () => {
  golIsDrawing = false;
});


// ── INITIALISE ─────────────────────────────────
golGrid = makeGOLGrid();
drawGOL();
