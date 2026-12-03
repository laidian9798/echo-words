// Input: drag across adjacent tiles with mouse or touch to spell a word, or type letters
// on the keyboard (each typed letter takes an adjacent tile holding it). Backspace drops
// the last tile, Enter submits, Escape clears the selection. Buttons are plain DOM, so
// they need no handling here.

import { GRID } from './config.js';

export const ACTION_SUBMIT = 1;
export const ACTION_CLEAR = 2;

/**
 * `boardEl` is the grid element, `onSelect` runs for every selection change (path of tile
 * ids), `onDone` runs when the player submits. Returns { takeActions, reset }.
 */
export function createInput(boardEl, onSelect, onDone) {
  let selecting = false;
  let path = [];
  let actions = 0;

  function tileFromEvent(event) {
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const tile = el?.closest?.('[data-tile]');
    if (!tile) return -1;
    return Number(tile.dataset.tile);
  }

  function adjacent(a, b) {
    const ac = a % GRID.cols;
    const ar = Math.floor(a / GRID.cols);
    const bc = b % GRID.cols;
    const br = Math.floor(b / GRID.cols);
    return Math.abs(ac - bc) <= 1 && Math.abs(ar - br) <= 1 && a !== b;
  }

  function addTile(id) {
    if (id < 0 || path.includes(id)) return;
    if (path.length > 0 && !adjacent(path[path.length - 1], id)) return;
    path.push(id);
    onSelect([...path]);
  }

  function backtrackTo(id) {
    const at = path.indexOf(id);
    if (at >= 0 && at < path.length - 1) {
      path = path.slice(0, at + 1);
      onSelect([...path]);
    }
  }

  function clear() {
    path = [];
    onSelect([]);
  }

  function submit() {
    if (path.length > 0) {
      actions |= ACTION_SUBMIT;
      onDone([...path]);
    }
  }

  boardEl.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    selecting = true;
    boardEl.setPointerCapture(event.pointerId);
    clear();
    addTile(tileFromEvent(event));
  });
  boardEl.addEventListener('pointermove', (event) => {
    if (!selecting) return;
    const id = tileFromEvent(event);
    if (id < 0) return;
    if (path.includes(id)) backtrackTo(id);
    else addTile(id);
  });
  const endDrag = () => {
    selecting = false;
  };
  boardEl.addEventListener('pointerup', endDrag);
  boardEl.addEventListener('pointercancel', endDrag);

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter') {
      event.preventDefault();
      submit();
    } else if (key === 'Escape') {
      clear();
      actions |= ACTION_CLEAR;
    } else if (key === 'Backspace') {
      path = path.slice(0, -1);
      onSelect([...path]);
    } else if (/^[a-zA-Z]$/.test(key)) {
      // Take an adjacent tile holding this letter (the first one found, reading order).
      const letter = key.toUpperCase();
      const last = path.length > 0 ? path[path.length - 1] : -1;
      const tiles = [...boardEl.querySelectorAll('[data-tile]')];
      for (const el of tiles) {
        const id = Number(el.dataset.tile);
        if (el.dataset.letter !== letter || path.includes(id)) continue;
        if (last >= 0 && !adjacent(last, id)) continue;
        addTile(id);
        return;
      }
    }
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    reset() {
      clear();
    },
  };
}
