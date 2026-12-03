// The renderer: one DOM update per game event. Tiles are built once and their letters and
// classes refreshed on each draw; the overlay (title / pause / game over) is rebuilt only
// when the screen changes.

import { GRID } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer() {
  const boardEl = document.getElementById('board');
  const tiles = [];
  for (let id = 0; id < GRID.cols * GRID.rows; id += 1) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.dataset.tile = String(id);
    tile.dataset.letter = '';
    boardEl.appendChild(tile);
    tiles.push(tile);
  }

  const els = {
    chainBanner: document.getElementById('chainBanner'),
    currentWord: document.getElementById('currentWord'),
    currentText: document.getElementById('currentText'),
    score: document.getElementById('score'),
    mult: document.getElementById('mult'),
    chainInfo: document.getElementById('chainInfo'),
    best: document.getElementById('best'),
    foundList: document.getElementById('foundList'),
    message: document.getElementById('message'),
    timerFill: document.getElementById('timerFill'),
    timerText: document.getElementById('timerText'),
    timer: document.querySelector('.timer'),
    overlay: document.getElementById('overlay'),
    submitBtn: document.getElementById('submitBtn'),
    shuffleBtn: document.getElementById('shuffleBtn'),
    hintBtn: document.getElementById('hintBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
  };

  let lastScreen = null;

  function drawTiles(state) {
    const picked = new Set(state.selection);
    const hinted = new Set(state.hintPath ?? []);
    for (let id = 0; id < tiles.length; id += 1) {
      const tile = tiles[id];
      const letter = state.letters[id] ?? '';
      if (tile.textContent !== letter) tile.textContent = letter;
      if (tile.dataset.letter !== letter) tile.dataset.letter = letter;
      tile.classList.toggle('echo', state.echo.has(id));
      tile.classList.toggle('picked', picked.has(id));
      tile.classList.toggle('hint', hinted.has(id) && !picked.has(id));
    }
  }

  function drawHud(state) {
    els.score.textContent = String(state.score);
    els.mult.textContent = `×${state.multiplier}`;
    els.chainInfo.textContent = state.chainLetter
      ? (state.chainOpen ? ` · any start, chain kept` : ` · next starts with ${state.chainLetter}`)
      : ' · first word free';
    els.best.textContent = String(state.best);
    const ratio = Math.max(0, state.timeLeft / state.timeTotal);
    els.timerFill.style.width = `${Math.round(ratio * 100)}%`;
    els.timerText.textContent = String(Math.ceil(state.timeLeft));
    els.timer.classList.toggle('low', state.timeLeft <= 10);

    const word = state.currentWord;
    els.currentText.textContent = word === '' ? '\u00a0' : word;
    els.currentWord.classList.toggle('valid', state.currentValid && word.length > 0);
    els.currentWord.classList.toggle('invalid', !state.currentValid && word.length >= 3);
    const pts = els.currentWord.querySelector('.pts');
    if (word.length > 0 && state.currentValid) {
      if (!pts) {
        const span = document.createElement('span');
        span.className = 'pts';
        els.currentWord.appendChild(span);
      }
      els.currentWord.querySelector('.pts').textContent = `+${state.currentPoints} pts`;
    } else if (pts) {
      pts.remove();
    }

    els.foundList.innerHTML = state.found
      .slice(-8)
      .reverse()
      .map((entry) => `<li>${entry.word} <b>+${entry.points}</b>${entry.chained ? ' <span class="chain-mark">⛓ ×' + entry.multiplier + '</span>' : ''}</li>`)
      .join('');
    if (state.message) {
      els.message.textContent = state.message.text;
      els.message.className = `message ${state.message.kind}`;
    } else {
      els.message.textContent = '';
      els.message.className = 'message';
    }

    els.chainBanner.textContent = state.chainLetter
      ? (state.chainOpen
        ? `No word starts with ${state.chainLetter} — play anything, your chain is kept!`
        : `Echo chain: your next word must start with ${state.chainLetter}`)
      : 'First word is free — any word, 3 letters or more';
    els.chainBanner.classList.toggle('open', state.chainOpen && state.chainLetter !== null);

    els.submitBtn.disabled = state.screen !== SCREEN_PLAY || state.selection.length < 3;
    els.shuffleBtn.disabled = state.screen !== SCREEN_PLAY;
    els.hintBtn.disabled = state.screen !== SCREEN_PLAY;
    els.pauseBtn.disabled = state.screen !== SCREEN_PLAY && state.screen !== SCREEN_PAUSED;
  }

  function titlePanel(state) {
    return `<div class="panel">
      <h1>ECHO WORDS</h1>
      <h2>The chain-reaction word game — every word echoes the one before it.</h2>
      <ul class="rules">
        <li><b>Drag across touching letters</b> to spell a word of 3 or more letters, then Submit. Letters vanish and new ones fall in.</li>
        <li><b>The echo chain:</b> each word must start with the <b>last letter</b> of the word before it. Every chained word raises your multiplier: ×2, ×3, ×4, ×5.</li>
        <li><b>Break the chain</b> any time with another word — your multiplier falls back to ×1.</li>
        <li><b>Gold tiles</b> score double. <b>Shuffle</b> re-deals the board (−25), <b>Hint</b> lights up a word (−15).</li>
        <li>You have <b>90 seconds</b>. Every 150 points earns <b>+8 seconds</b>. Beat your best: <b>${state.best}</b>.</li>
      </ul>
      <p class="keys">Mouse or touch: drag across tiles · Keyboard: type letters, Enter to submit, Backspace to undo, Esc to clear</p>
      <button type="button" class="primary" data-action="start">▶&nbsp; Start playing</button>
    </div>`;
  }

  function pausedPanel() {
    return `<div class="panel">
      <h1>PAUSED</h1>
      <h2>Take a breath. Your chain is waiting.</h2>
      <button type="button" class="primary" data-action="resume">Resume</button>
    </div>`;
  }

  function overPanel(state) {
    const stats = state.finalStats;
    return `<div class="panel">
      <h1>TIME'S UP!</h1>
      <h2>Your echo chain has gone quiet.</h2>
      <div class="big-score">${stats.score}</div>
      ${stats.newBest ? '<div class="new-best">★ New best score! ★</div>' : ''}
      <p class="results">
        Words found: <b>${stats.words}</b><br>
        Best word: <b>${stats.bestWord ?? '—'}</b><br>
        Longest chain: <b>${stats.bestChain}</b> word${stats.bestChain === 1 ? '' : 's'} in a row<br>
        Best score: <b>${state.best}</b>
      </p>
      <button type="button" class="primary" data-action="start">↻&nbsp; Play again</button>
    </div>`;
  }

  function drawOverlay(state) {
    if (state.screen === lastScreen) return;
    lastScreen = state.screen;
    if (state.screen === SCREEN_TITLE) {
      els.overlay.innerHTML = titlePanel(state);
      els.overlay.classList.add('show');
    } else if (state.screen === SCREEN_PAUSED) {
      els.overlay.innerHTML = pausedPanel();
      els.overlay.classList.add('show');
    } else if (state.screen === SCREEN_OVER) {
      els.overlay.innerHTML = overPanel(state);
      els.overlay.classList.add('show');
    } else {
      els.overlay.innerHTML = '';
      els.overlay.classList.remove('show');
    }
  }

  return {
    boardEl,
    draw(state) {
      drawTiles(state);
      drawHud(state);
      drawOverlay(state);
    },
    shake(ids) {
      for (const id of ids) {
        const tile = tiles[id];
        tile.classList.remove('shake');
        void tile.offsetWidth;
        tile.classList.add('shake');
      }
    },
  };
}
