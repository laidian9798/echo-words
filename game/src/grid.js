// The board: a 6x6 grid of letter tiles. Letters are dealt by English frequency; a fresh
// board is only kept when the solver finds enough playable words on it, so a player is
// never dealt a dead board. After a word scores, its tiles vanish and the letters above
// fall down, with fresh letters dealt in at the top.

import { ECHO_TILES, GRID, LETTER_VALUES, LETTER_WEIGHTS, MIN_WORD } from './config.js';
import { trieRoot } from './words.js';

const LETTER_BAG = [];
for (const [letter, weight] of Object.entries(LETTER_WEIGHTS)) {
  for (let i = 0; i < weight; i += 1) LETTER_BAG.push(letter);
}

function dealLetter(random) {
  return LETTER_BAG[random.int(LETTER_BAG.length)];
}

function tileId(col, row) {
  return row * GRID.cols + col;
}

export function createBoard(random) {
  const board = {
    letters: new Array(GRID.cols * GRID.rows).fill(''),
    echo: new Set(),
  };

  function dealAll() {
    for (let i = 0; i < board.letters.length; i += 1) board.letters[i] = dealLetter(random);
    board.echo = new Set();
    while (board.echo.size < ECHO_TILES) board.echo.add(random.int(board.letters.length));
  }

  /** All words of at least MIN_WORD on the board, as { word, path } (path: tile ids). */
  function findWords(minLength = MIN_WORD, firstLetter = null) {
    const found = [];
    const root = trieRoot();
    const visited = new Array(board.letters.length).fill(false);
    const path = [];
    const letters = [];

    function walk(id, node) {
      const letter = board.letters[id];
      const next = node.next.get(letter);
      if (!next) return;
      visited[id] = true;
      path.push(id);
      letters.push(letter);
      if (next.word && letters.length >= minLength) {
        found.push({ word: letters.join(''), path: [...path] });
      }
      if (letters.length < 8) {
        const col = id % GRID.cols;
        const row = Math.floor(id / GRID.cols);
        for (let dc = -1; dc <= 1; dc += 1) {
          for (let dr = -1; dr <= 1; dr += 1) {
            if (dc === 0 && dr === 0) continue;
            const nc = col + dc;
            const nr = row + dr;
            if (nc < 0 || nc >= GRID.cols || nr < 0 || nr >= GRID.rows) continue;
            const nid = tileId(nc, nr);
            if (!visited[nid]) walk(nid, next);
          }
        }
      }
      visited[id] = false;
      path.pop();
      letters.pop();
    }

    for (let id = 0; id < board.letters.length; id += 1) {
      if (firstLetter && board.letters[id] !== firstLetter) continue;
      walk(id, root);
    }
    return found;
  }

  /** Deal until the board holds at least this many playable words. */
  function dealPlayable(minWords = 8) {
    for (let attempt = 0; attempt < 60; attempt += 1) {
      dealAll();
      if (findWords().length >= minWords) return;
    }
    dealAll();
  }

  /** Remove the tiles of `path`, drop the letters above, deal fresh ones in at the top. */
  function clearPath(path) {
    const gone = new Set(path);
    for (const col of range(GRID.cols)) {
      const kept = [];
      for (let row = GRID.rows - 1; row >= 0; row -= 1) {
        const id = tileId(col, row);
        if (!gone.has(id)) kept.push(board.letters[id]);
      }
      let row = GRID.rows - 1;
      for (const letter of kept) {
        board.letters[tileId(col, row)] = letter;
        row -= 1;
      }
      while (row >= 0) {
        board.letters[tileId(col, row)] = dealLetter(random);
        row -= 1;
      }
    }
    // Echo tiles ride along: keep the gold on tiles that survived, re-deal the rest.
    const nextEcho = new Set();
    for (const id of board.echo) if (!gone.has(id)) nextEcho.add(id);
    while (nextEcho.size < ECHO_TILES) nextEcho.add(random.int(board.letters.length));
    board.echo = nextEcho;
    // A refill that leaves no playable word is re-dealt once, free.
    if (findWords().length === 0) {
      dealAll();
    }
  }

  function range(n) {
    return [...Array(n).keys()];
  }

  /** The plain letter value of each tile in `path`, echo tiles doubled. */
  function pathValue(path) {
    let total = 0;
    for (const id of path) {
      const value = LETTER_VALUES[board.letters[id]] ?? 1;
      total += board.echo.has(id) ? value * 2 : value;
    }
    return total;
  }

  return { board, dealPlayable, findWords, clearPath, pathValue, tileId };
}
