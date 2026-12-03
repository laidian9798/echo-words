// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh board for a fixed number of words, steered by the solver (longest chained
// word first), so the frame is what a short game really looks like and the same seed
// always gives the same frame.

/**
 * Set the game to the named scene (start, play or end; any other name is start).
 * `ctrl` is main.js's controller: newGame, autoWord, selectLongestChainWord, setTimeLeft,
 * setMessage, finish, showTitle and state.
 */
export function stageShot(name, ctrl) {
  if (name === 'play') {
    ctrl.newGame();
    ctrl.autoWord();
    ctrl.autoWord();
    ctrl.autoWord();
    // Leave a fourth word half-spelled on the board, mid-drag, as a player would see it.
    ctrl.selectLongestChainWord();
    ctrl.setTimeLeft(47);
    const after = ctrl.state();
    ctrl.setMessage(
      after.chainOpen
        ? `No ${after.chainLetter}-word on the board — play anything, chain kept!`
        : `CHAIN ×${after.multiplier}! Keep it going — next starts with ${after.chainLetter}`,
      'good',
    );
    return;
  }
  if (name === 'end') {
    ctrl.newGame();
    for (let i = 0; i < 8; i += 1) {
      if (!ctrl.autoWord()) break;
    }
    ctrl.setTimeLeft(0);
    ctrl.finish();
    return;
  }
  ctrl.showTitle();
}
