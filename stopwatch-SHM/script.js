'use strict';

const MS_PER_SECOND   = 1000;
const MS_PER_MINUTE   = 60 * MS_PER_SECOND;
const MS_PER_HOUR     = 60 * MS_PER_MINUTE;
const PAD_TIME_DIGITS = 2;
const PAD_MS_DIGITS   = 3;

function pad(value, digits) {
  return String(value).padStart(digits, '0');
}

function decompose(elapsed) {
  return {
    hours:   Math.floor(elapsed / MS_PER_HOUR),
    minutes: Math.floor((elapsed % MS_PER_HOUR) / MS_PER_MINUTE),
    seconds: Math.floor((elapsed % MS_PER_MINUTE) / MS_PER_SECOND),
    millis:  elapsed % MS_PER_SECOND,
  };
}

function render(elapsed, mainEl, msEl) {
  const { hours, minutes, seconds, millis } = decompose(elapsed);
  mainEl.textContent = [
    pad(hours, PAD_TIME_DIGITS),
    pad(minutes, PAD_TIME_DIGITS),
    pad(seconds, PAD_TIME_DIGITS),
  ].join(':');
  msEl.textContent = pad(millis, PAD_MS_DIGITS);
}

function createStopwatch(mainEl, msEl, btnPrimary) {
  let startTime = 0;
  let elapsed   = 0;
  let rafId     = null;
  let running   = false;

  function tick() {
    elapsed = Date.now() - startTime;
    render(elapsed, mainEl, msEl);
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    startTime              = Date.now() - elapsed;
    running                = true;
    rafId                  = requestAnimationFrame(tick);
    btnPrimary.textContent = 'Pause';
    btnPrimary.className   = 'is-running';
    btnPrimary.setAttribute('aria-label', 'Pause stopwatch');
  }

  function pause() {
    cancelAnimationFrame(rafId);
    rafId                  = null;
    running                = false;
    btnPrimary.textContent = 'Continue';
    btnPrimary.className   = 'is-paused';
    btnPrimary.setAttribute('aria-label', 'Continue stopwatch');
  }

  function clear() {
    cancelAnimationFrame(rafId);
    rafId                  = null;
    running                = false;
    elapsed                = 0;
    render(0, mainEl, msEl);
    btnPrimary.textContent = 'Start';
    btnPrimary.className   = '';
    btnPrimary.setAttribute('aria-label', 'Start stopwatch');
  }

  function getState() {
    return { running, elapsed };
  }

  return { start, pause, clear, getState };
}

// Guard: solo ejecuta el bootstrap si hay DOM real (no en tests)
if (typeof document !== 'undefined' && document.getElementById('display-main')) {
  const mainEl     = document.getElementById('display-main');
  const msEl       = document.getElementById('display-ms');
  const btnPrimary = document.getElementById('btn-primary');
  const btnClear   = document.getElementById('btn-clear');

  const stopwatch = createStopwatch(mainEl, msEl, btnPrimary);

  btnPrimary.addEventListener('click', () => {
    if (!stopwatch.getState().running) {
      stopwatch.start();
    } else {
      stopwatch.pause();
    }
  });

  btnClear.addEventListener('click', () => {
    stopwatch.clear();
  });
}

export { pad, decompose, render, createStopwatch };