/* =============================================
   RULE 110 — rule110.js
   Theory of Computation Project

   WHAT THIS FILE DOES:
   - Manages a 1D cellular automaton
   - Applies the Rule 110 lookup table each step
   - Draws each generation as a new row on the canvas
   - Displays the rule lookup table in the UI
   ============================================= */


// ── SETTINGS ───────────────────────────────────
const R110_CELL = 8;                                    // pixel size of each cell
const R110_COLS = Math.floor(800 / R110_CELL);          // number of cells per row
const R110_ROWS = Math.floor(500 / R110_CELL);          // max number of rows (generations)

// THE RULE NUMBER — change this to try other rules (0–255)!
const RULE_NUMBER = 110;

// ── BUILD THE LOOKUP TABLE ─────────────────────
// Rule 110 in binary: 01101110
// This means:
//   pattern 7 (111) → 0
//   pattern 6 (110) → 1
//   pattern 5 (101) → 1
//   pattern 4 (100) → 0
//   pattern 3 (011) → 1
//   pattern 2 (010) → 1
//   pattern 1 (001) → 1
//   pattern 0 (000) → 0
//
// We extract each bit using bitwise operations:
const RULE_BITS = Array.from({ length: 8 }, (_, i) => (RULE_NUMBER >> i) & 1);
//                                                       ^ shift right by i, then AND with 1
//                                                         this extracts the i-th bit


// ── STATE VARIABLES ────────────────────────────
let r110Grid    = [];      // 2D array — each row is one generation
let r110CurRow  = 0;       // which row we're currently on
let r110Gen     = 0;       // generation counter
let r110Running = false;   // is simulation playing?
let r110Timer   = null;    // setInterval timer


// ── CANVAS SETUP ───────────────────────────────
const r110Canvas = document.getElementById('r110-canvas');
const r110Ctx    = r110Canvas.getContext('2d');


// ── INITIALISE THE GRID ────────────────────────
// Creates a blank grid with ONE alive cell in the middle of row 0
function initR110() {
  // Fill entire grid with 0s
  r110Grid = Array.from({ length: R110_ROWS }, () => new Array(R110_COLS).fill(0));

  // Place one single alive cell in the centre of the first row
  r110Grid[0][Math.floor(R110_COLS / 2)] = 1;

  r110CurRow = 0;
  r110Gen    = 0;
}


// ── DRAW THE GRID ──────────────────────────────
function drawR110() {
  r110Ctx.clearRect(0, 0, r110Canvas.width, r110Canvas.height);

  // Draw all rows up to and including the current generation
  for (let row = 0; row <= r110CurRow && row < R110_ROWS; row++) {
    for (let col = 0; col < R110_COLS; col++) {

      if (r110Grid[row][col] === 1) {
        // Current row is bright green; older rows slightly faded
        r110Ctx.fillStyle = (row === r110CurRow) ? '#0a1f5c' : '#4a6fa5';
        r110Ctx.fillRect(
          col * R110_CELL,
          row * R110_CELL,
          R110_CELL - 1,
          R110_CELL - 1
        );
      }
    }
  }

  document.getElementById('r110-gen').textContent = r110Gen;
}


// ── STEP THE SIMULATION ────────────────────────
// Computes the next row using the Rule 110 lookup table
function stepR110() {
  // If we've filled the canvas, stop
  if (r110CurRow >= R110_ROWS - 1) {
    clearInterval(r110Timer);
    r110Running = false;
    document.getElementById('r110-play-btn').textContent = '▶ Play';
    return;
  }

  const currentRow = r110Grid[r110CurRow];  // the row we're computing FROM
  r110CurRow++;                              // move to the next row

  // For each cell in the new row...
  for (let col = 0; col < R110_COLS; col++) {

    // Get the THREE cells above (left, middle, right)
    // Wrap around at edges using modulo
    const left   = currentRow[(col - 1 + R110_COLS) % R110_COLS];
    const middle = currentRow[col];
    const right  = currentRow[(col + 1) % R110_COLS];

    // Convert left/middle/right into an index (0–7)
    // This is just binary: left is bit 2, middle is bit 1, right is bit 0
    const patternIndex = (left << 2) | (middle << 1) | right;
    //                    ^ 4          ^ 2              ^ 1

    // Look up what this pattern maps to in our rule table
    r110Grid[r110CurRow][col] = RULE_BITS[patternIndex];
  }

  r110Gen++;
  drawR110();
}


// ── PLAY / PAUSE ───────────────────────────────
function toggleR110() {
  r110Running = !r110Running;

  const btn = document.getElementById('r110-play-btn');
  btn.textContent = r110Running ? '⏸ Pause' : '▶ Play';

  if (r110Running) {
    startR110Timer();
  } else {
    clearInterval(r110Timer);
  }
}

function startR110Timer() {
  clearInterval(r110Timer);
  const fps = parseInt(document.getElementById('r110-speed').value);
  r110Timer = setInterval(stepR110, 1000 / fps);
}

function onR110SpeedChange(value) {
  document.getElementById('r110-speed-val').textContent = value;
  if (r110Running) startR110Timer();
}


// ── CLEAR / RESET ──────────────────────────────
function clearR110() {
  clearInterval(r110Timer);
  r110Running = false;
  document.getElementById('r110-play-btn').textContent = '▶ Play';
  initR110();
  drawR110();
}


// ── MOUSE: TOGGLE CELLS IN ROW 0 ──────────────
// User can click on the first row to customise the initial state
r110Canvas.addEventListener('click', (e) => {
  // Only allow editing row 0 (before simulation starts / after reset)
  if (r110CurRow > 0) return;

  const rect   = r110Canvas.getBoundingClientRect();
  const scaleX = r110Canvas.width / rect.width;
  const col    = Math.floor((e.clientX - rect.left) * scaleX / R110_CELL);

  if (col >= 0 && col < R110_COLS) {
    // Toggle: alive → dead, dead → alive
    r110Grid[0][col] = r110Grid[0][col] ? 0 : 1;
    drawR110();
  }
});


// ── BUILD THE RULE TABLE UI ─────────────────────
// Shows all 8 neighbourhood patterns and their outputs in the page
function buildRuleDisplay() {
  const container = document.getElementById('rule-display');
  container.innerHTML = '';

  // All 8 patterns from 111 down to 000
  const patterns = ['111', '110', '101', '100', '011', '010', '001', '000'];

  patterns.forEach((pattern, i) => {
    // patternIndex: 111=7, 110=6, ... 000=0
    const patternIndex = 7 - i;
    const output = RULE_BITS[patternIndex];

    const card = document.createElement('div');
    card.className = 'rule-card';
    card.innerHTML = `
      <div class="pattern">${pattern}</div>
      <div class="arrow">↓</div>
      <div class="output ${output ? 'alive' : 'dead'}">${output}</div>
    `;
    container.appendChild(card);
  });
}


// ── INITIALISE ─────────────────────────────────
buildRuleDisplay();
initR110();
drawR110();
