const ROUNDS = 4;

function suggestBreaks(focus) {
  const shortBreak = Math.max(1, Math.round(focus / 5));
  return { shortBreak, longBreak: Math.min(30, shortBreak * 4) };
}

function durationMs(settings, phase) {
  return settings[phase] * 60 * 1000;
}

function createTimer(settings) {
  return { phase: 'focus', round: 1, remaining: durationMs(settings, 'focus'), endsAt: null };
}

function start(timer, now) {
  return timer.endsAt === null ? { ...timer, endsAt: now + timer.remaining } : timer;
}

function pause(timer, now) {
  return timer.endsAt === null ? timer : { ...timer, remaining: Math.max(0, timer.endsAt - now), endsAt: null };
}

function nextPhase({ phase, round }) {
  if (phase === 'focus') {
    return { phase: round === ROUNDS ? 'longBreak' : 'shortBreak', round };
  }
  return { phase: 'focus', round: phase === 'longBreak' ? 1 : round + 1 };
}

function tick(timer, settings, now) {
  if (timer.endsAt === null) return timer;
  if (now < timer.endsAt) return { ...timer, remaining: timer.endsAt - now };
  const next = nextPhase(timer);
  const length = durationMs(settings, next.phase);
  return { ...next, remaining: length, endsAt: now + length };
}

function completedRounds({ phase, round }) {
  return phase === 'focus' ? round - 1 : round;
}

if (typeof module !== 'undefined') {
  module.exports = { suggestBreaks, createTimer, start, pause, tick, completedRounds };
}
