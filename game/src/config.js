// Every tuning number and colour in one place. Echo Words is a DOM game: the board is a
// 6x6 grid of letter tiles, and the layout below is sized for a 1280x800 desktop window.

export const GRID = { cols: 6, rows: 6 };

/** A word must be at least this long to score. */
export const MIN_WORD = 3;

/** Seconds on the clock when a round starts. */
export const ROUND_SECONDS = 90;

/** Every SCORE_MILESTONE points banked adds BONUS_SECONDS to the clock (at most MAX_BONUS). */
export const SCORE_MILESTONE = 150;
export const BONUS_SECONDS = 8;
export const MAX_BONUS_SECONDS = 40;

/** Multiplier for a chained word: chain length 1 is x1, then x2, x3, x4, capped here. */
export const MAX_MULTIPLIER = 5;

/** Flat bonus for long words, added before the multiplier. */
export const LENGTH_BONUS = { 5: 5, 7: 15 };

/** Points for a shuffle (re-roll every letter) and for a hint. */
export const SHUFFLE_COST = 25;
export const HINT_COST = 15;

/** How long a hint path stays lit, in seconds. */
export const HINT_SECONDS = 2.5;

/** Scrabble-style letter values. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** How often each letter is dealt, roughly its English frequency (weights, not percents). */
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70, J: 2, K: 8,
  L: 40, M: 24, N: 67, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91, U: 28, V: 10,
  W: 24, X: 2, Y: 20, Z: 1,
};

/** Gold echo tiles per fresh board; a letter on one scores double. */
export const ECHO_TILES = 2;

export const PALETTE = {
  backdrop: '#171224',
  panel: '#221b33',
  panelEdge: '#3a2f55',
  tile: '#2e2547',
  tileEdge: '#4a3d6e',
  tilePicked: '#f2c94c',
  tilePickedText: '#241a05',
  tileHint: '#7dd3fc',
  echo: '#f2c94c',
  echoText: '#241a05',
  text: '#f4f1ea',
  muted: '#a89ec4',
  good: '#7ee787',
  bad: '#ff7b72',
  accent: '#c9a7ff',
  timer: '#7ee787',
  timerLow: '#ff7b72',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'echo-words.best';
