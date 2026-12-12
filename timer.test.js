const test = require('node:test');
const assert = require('node:assert');
const { suggestBreaks, createTimer, start, pause, tick, completedRounds } = require('./timer.js');

const settings = { focus: 25, shortBreak: 5, longBreak: 20 };
const minutes = (n) => n * 60 * 1000;

test('suggests one break minute per five focus minutes', () => {
  assert.deepStrictEqual(suggestBreaks(25), { shortBreak: 5, longBreak: 20 });
  assert.deepStrictEqual(suggestBreaks(15), { shortBreak: 3, longBreak: 12 });
  assert.deepStrictEqual(suggestBreaks(50), { shortBreak: 10, longBreak: 30 });
  assert.deepStrictEqual(suggestBreaks(1), { shortBreak: 1, longBreak: 4 });
});

test('switches phases by itself and gives a long break after four focus blocks', () => {
  let timer = start(createTimer(settings), 0);
  const phases = [];
  const done = [];
  for (let i = 0; i < 9; i += 1) {
    phases.push(`${timer.phase} ${timer.round}`);
    done.push(completedRounds(timer));
    timer = tick(timer, settings, timer.endsAt);
  }
  assert.deepStrictEqual(phases, [
    'focus 1', 'shortBreak 1', 'focus 2', 'shortBreak 2', 'focus 3', 'shortBreak 3', 'focus 4', 'longBreak 4', 'focus 1',
  ]);
  assert.deepStrictEqual(done, [0, 1, 1, 2, 2, 3, 3, 4, 0]);
});

test('keeps the remaining time while paused', () => {
  const paused = pause(start(createTimer(settings), 0), minutes(10));
  assert.strictEqual(tick(paused, settings, minutes(60)).remaining, minutes(15));
  assert.strictEqual(start(paused, minutes(60)).endsAt, minutes(75));
});
