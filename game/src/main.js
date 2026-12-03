// Boot and the game loop: Echo Words runs on events, not frames. The timer ticks on a
// 100 ms interval while the play screen is up; every other change redraws at once.
// ?seed=N fixes the dealt letters. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the game, paints it once and sets window.__shotReady for a screenshot.

import {
  BEST_KEY, BONUS_SECONDS, GRID, HINT_COST, HINT_SECONDS, LENGTH_BONUS,
  MAX_BONUS_SECONDS, MAX_MULTIPLIER, MIN_WORD, ROUND_SECONDS, SCORE_MILESTONE,
  SHUFFLE_COST,
} from './config.js';
import { createRandom } from './random.js';
import { isWord } from './words.js';
import { createBoard } from './grid.js';
import { createInput } from './input.js';
import {
  createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE,
} from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const random = createRandom(seed);
const boardApi = createBoard(random);
const renderer = createRenderer();
const statusEl = document.getElementById('status');

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

const game = {
  screen: SCREEN_TITLE,
  letters: boardApi.board.letters,
  echo: boardApi.board.echo,
  selection: [],
  hintPath: [],
  hintUntil: 0,
  score: 0,
  multiplier: 1,
  chain: 0,
  bestChain: 0,
  chainLetter: null,
  chainOpen: false,
  timeLeft: ROUND_SECONDS,
  timeTotal: ROUND_SECONDS,
  found: [],
  bestWord: null,
  bestWordPoints: 0,
  message: null,
  best: readBest(),
  finalStats: null,
  milestones: 0,
  bonusEarned: 0,
};

function announce(message) {
  statusEl.textContent = message;
}

function state() {
  const word = game.selection.map((id) => game.letters[id]).join('');
  let currentPoints = 0;
  let currentValid = false;
  if (word.length >= MIN_WORD && isWord(word)) {
    currentValid = true;
    currentPoints = previewPoints(word);
  }
  return {
    screen: game.screen,
    letters: game.letters,
    echo: game.echo,
    selection: game.selection,
    hintPath: game.hintPath,
    score: game.score,
    multiplier: game.multiplier,
    chainLetter: game.chainLetter,
    chainOpen: game.chainOpen,
    timeLeft: game.timeLeft,
    timeTotal: game.timeTotal,
    found: game.found,
    currentWord: word,
    currentValid,
    currentPoints,
    message: game.message,
    best: game.best,
    finalStats: game.finalStats,
  };
}

function lengthBonus(word) {
  if (word.length >= 7) return LENGTH_BONUS[7];
  if (word.length >= 5) return LENGTH_BONUS[5];
  return 0;
}

/** The multiplier the word would score with, before it is played. */
function wordMultiplier(word) {
  if (game.chainLetter === null) return 1;
  if (word[0] === game.chainLetter) return Math.min(game.chain + 2, MAX_MULTIPLIER);
  return 1;
}

function previewPoints(word) {
  const path = game.selection;
  return (boardApi.pathValue(path) + lengthBonus(word)) * wordMultiplier(word);
}

function draw() {
  if (game.hintPath.length > 0 && performance.now() > game.hintUntil) game.hintPath = [];
  renderer.draw(state());
}

function flash(message, kind) {
  game.message = { text: message, kind };
  draw();
  window.setTimeout(() => {
    if (game.message?.text === message) {
      game.message = null;
      draw();
    }
  }, 2600);
}

function refreshChainOpen() {
  if (game.chainLetter === null) {
    game.chainOpen = false;
    return;
  }
  game.chainOpen = boardApi.findWords(MIN_WORD, game.chainLetter).length === 0;
}

function submitWord(path) {
  if (game.screen !== SCREEN_PLAY || path.length === 0) return;
  const word = path.map((id) => game.letters[id]).join('');
  if (word.length < MIN_WORD) {
    flash(`Too short — words need ${MIN_WORD} letters or more.`, 'bad');
    return;
  }
  if (!isWord(word)) {
    renderer.shake(path);
    flash(`"${word}" is not in the word list.`, 'bad');
    announce(`Not a word: ${word}.`);
    return;
  }
  const chained = game.chainLetter !== null && word[0] === game.chainLetter;
  game.chain = chained ? game.chain + 1 : 0;
  if (game.chainLetter === null) game.chain = 0;
  game.multiplier = Math.min(game.chain + 1, MAX_MULTIPLIER);
  const points = (boardApi.pathValue(path) + lengthBonus(word)) * game.multiplier;
  game.score += points;
  game.bestChain = Math.max(game.bestChain, game.chain);
  if (!game.bestWord || word.length > game.bestWord.length
    || (word.length === game.bestWord.length && points > game.bestWordPoints)) {
    game.bestWord = word;
    game.bestWordPoints = points;
  }
  game.found.push({ word, points, chained, multiplier: game.multiplier });
  game.chainLetter = word[word.length - 1];
  boardApi.clearPath(path);
  game.selection = [];
  refreshChainOpen();
  // Milestone bonus: every 150 points banked adds 8 seconds, up to 40 in a round.
  while (game.score >= (game.milestones + 1) * SCORE_MILESTONE && game.bonusEarned < MAX_BONUS_SECONDS) {
    game.milestones += 1;
    game.bonusEarned += BONUS_SECONDS;
    game.timeLeft += BONUS_SECONDS;
  }
  flash(
    chained
      ? `CHAIN ×${game.multiplier}! ${word} +${points}`
      : `${word} +${points}`,
    'good',
  );
  announce(`${word} scores ${points}. Total ${game.score}.`);
  if (game.bonusEarned > 0 && game.score >= game.milestones * SCORE_MILESTONE) {
    flash(`⏱ +${BONUS_SECONDS}s bonus time!`, 'good');
  }
  draw();
}

function shuffleBoard() {
  if (game.screen !== SCREEN_PLAY) return;
  if (game.score < SHUFFLE_COST) {
    flash(`Shuffle costs ${SHUFFLE_COST} points — you have ${game.score}.`, 'bad');
    return;
  }
  game.score -= SHUFFLE_COST;
  game.selection = [];
  boardApi.dealPlayable();
  refreshChainOpen();
  flash(`Board shuffled −${SHUFFLE_COST}.`, 'good');
  draw();
}

function showHint() {
  if (game.screen !== SCREEN_PLAY) return;
  if (game.score < HINT_COST) {
    flash(`Hint costs ${HINT_COST} points — you have ${game.score}.`, 'bad');
    return;
  }
  const chainWords = game.chainLetter ? boardApi.findWords(MIN_WORD, game.chainLetter) : [];
  const anyWords = boardApi.findWords();
  const pick = chainWords.length > 0 ? chainWords : anyWords;
  if (pick.length === 0) {
    flash('No word on this board — shuffle!', 'bad');
    return;
  }
  pick.sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word));
  game.score -= HINT_COST;
  game.hintPath = pick[0].path;
  game.hintUntil = performance.now() + HINT_SECONDS * 1000;
  flash(`Hint −${HINT_COST}: follow the blue tiles.`, 'good');
  draw();
  window.setTimeout(draw, HINT_SECONDS * 1000 + 50);
}

function startGame() {
  boardApi.dealPlayable();
  game.screen = SCREEN_PLAY;
  game.selection = [];
  game.hintPath = [];
  game.score = 0;
  game.multiplier = 1;
  game.chain = 0;
  game.bestChain = 0;
  game.chainLetter = null;
  game.chainOpen = false;
  game.timeLeft = ROUND_SECONDS;
  game.timeTotal = ROUND_SECONDS;
  game.found = [];
  game.bestWord = null;
  game.bestWordPoints = 0;
  game.message = null;
  game.finalStats = null;
  game.milestones = 0;
  game.bonusEarned = 0;
  announce(`Playing. ${ROUND_SECONDS} seconds. First word is free.`);
  draw();
}

function endGame() {
  game.screen = SCREEN_OVER;
  const newBest = game.score > game.best;
  if (newBest) {
    game.best = game.score;
    saveBest(game.best);
  }
  game.finalStats = {
    score: game.score,
    words: game.found.length,
    bestWord: game.bestWord,
    bestChain: game.bestChain,
    newBest,
  };
  announce(`Time's up. Score ${game.score}. Best ${game.best}.`);
  draw();
}

function pauseGame() {
  if (game.screen !== SCREEN_PLAY) return;
  game.screen = SCREEN_PAUSED;
  announce('Paused.');
  draw();
}

function resumeGame() {
  if (game.screen !== SCREEN_PAUSED) return;
  game.screen = SCREEN_PLAY;
  announce('Playing.');
  draw();
}

// The clock: 100 ms ticks, only while playing.
let lastTick = performance.now();
window.setInterval(() => {
  if (game.screen !== SCREEN_PLAY) {
    lastTick = performance.now();
    return;
  }
  const now = performance.now();
  game.timeLeft -= (now - lastTick) / 1000;
  lastTick = now;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    endGame();
  } else {
    draw();
  }
}, 100);

// Leaving the tab pauses a running game rather than letting the clock run unseen.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.screen === SCREEN_PLAY) pauseGame();
});

const input = createInput(
  renderer.boardEl,
  (path) => {
    game.selection = path;
    draw();
  },
  (path) => submitWord(path),
);

document.getElementById('submitBtn').addEventListener('click', () => submitWord(game.selection));
document.getElementById('clearBtn').addEventListener('click', () => {
  game.selection = [];
  input.reset();
  draw();
});
document.getElementById('shuffleBtn').addEventListener('click', shuffleBoard);
document.getElementById('hintBtn').addEventListener('click', showHint);
document.getElementById('pauseBtn').addEventListener('click', () => {
  if (game.screen === SCREEN_PLAY) pauseGame();
  else if (game.screen === SCREEN_PAUSED) resumeGame();
});
document.getElementById('overlay').addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'start') startGame();
  else if (action === 'resume') resumeGame();
});

/** What shots.js drives: a fresh game, a solver-picked word, and the clock. */
const controller = {
  newGame() {
    startGame();
  },
  autoWord() {
    const chainWords = game.chainLetter ? boardApi.findWords(MIN_WORD, game.chainLetter) : [];
    const pool = chainWords.length > 0 ? chainWords : boardApi.findWords();
    if (pool.length === 0) return null;
    pool.sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word));
    submitWord(pool[0].path);
    return pool[0].word;
  },
  selectWord(word) {
    const pool = boardApi.findWords().filter((entry) => entry.word === word);
    if (pool.length === 0) return false;
    game.selection = pool[0].path;
    draw();
    return true;
  },
  selectLongestChainWord() {
    const chainWords = game.chainLetter ? boardApi.findWords(MIN_WORD, game.chainLetter) : [];
    const pool = chainWords.length > 0 ? chainWords : boardApi.findWords();
    if (pool.length === 0) return false;
    pool.sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word));
    game.selection = pool[0].path;
    draw();
    return true;
  },
  setMessage(text, kind) {
    game.message = { text, kind };
    draw();
  },
  setTimeLeft(seconds) {
    game.timeLeft = seconds;
    draw();
  },
  finish() {
    endGame();
  },
  showTitle() {
    game.screen = SCREEN_TITLE;
    draw();
  },
  state,
};

function runShot(name) {
  stageShot(name, controller);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
}

if (shot) {
  boardApi.dealPlayable();
  runShot(shot);
} else {
  boardApi.dealPlayable();
  announce('Echo Words. Press Start to play.');
  draw();
}
