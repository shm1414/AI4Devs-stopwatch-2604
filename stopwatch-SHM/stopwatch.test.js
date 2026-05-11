import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { pad, decompose, render, createStopwatch } from './script.js';

// ─── DOM helpers ────────────────────────────────────────────────────────────

function makeDisplay() {
  return { textContent: '' };
}

function makeButton() {
  const attrs = {};
  return {
    textContent: 'Start',
    className: '',
    setAttribute(k, v) { attrs[k] = v; },
    getAttribute(k) { return attrs[k]; },
  };
}

// ─── pad() ──────────────────────────────────────────────────────────────────

describe('pad()', () => {
  it('pads a single digit to 2 chars', () => {
    expect(pad(5, 2)).toBe('05');
  });

  it('pads zero to 3 chars', () => {
    expect(pad(0, 3)).toBe('000');
  });

  it('does not truncate values wider than digits', () => {
    expect(pad(1234, 3)).toBe('1234');
  });

  it('returns correct string when value already matches length', () => {
    expect(pad(59, 2)).toBe('59');
  });
});

// ─── decompose() ────────────────────────────────────────────────────────────

describe('decompose()', () => {
  it('decomposes 0 ms correctly', () => {
    expect(decompose(0)).toEqual({ hours: 0, minutes: 0, seconds: 0, millis: 0 });
  });

  it('decomposes 1h 2m 3s 456ms', () => {
    const ms = (1 * 3600 + 2 * 60 + 3) * 1000 + 456;
    expect(decompose(ms)).toEqual({ hours: 1, minutes: 2, seconds: 3, millis: 456 });
  });

  it('handles exactly 1 minute', () => {
    expect(decompose(60000)).toEqual({ hours: 0, minutes: 1, seconds: 0, millis: 0 });
  });

  it('handles exactly 1 hour', () => {
    expect(decompose(3600000)).toEqual({ hours: 1, minutes: 0, seconds: 0, millis: 0 });
  });

  it('handles 999ms millis boundary', () => {
    expect(decompose(999)).toEqual({ hours: 0, minutes: 0, seconds: 0, millis: 999 });
  });
});

// ─── render() ───────────────────────────────────────────────────────────────

describe('render()', () => {
  it('renders 00:00:00 / 000 for 0 ms', () => {
    const main = makeDisplay();
    const ms   = makeDisplay();
    render(0, main, ms);
    expect(main.textContent).toBe('00:00:00');
    expect(ms.textContent).toBe('000');
  });

  it('renders 01:02:03 / 456 correctly', () => {
    const main   = makeDisplay();
    const msEl   = makeDisplay();
    const elapsed = (1 * 3600 + 2 * 60 + 3) * 1000 + 456;
    render(elapsed, main, msEl);
    expect(main.textContent).toBe('01:02:03');
    expect(msEl.textContent).toBe('456');
  });

  it('pads milliseconds below 100 with leading zeros', () => {
    const main = makeDisplay();
    const msEl = makeDisplay();
    render(5, main, msEl);
    expect(msEl.textContent).toBe('005');
  });

  it('pads milliseconds below 10 with two leading zeros', () => {
    const main = makeDisplay();
    const msEl = makeDisplay();
    render(1001, main, msEl);
    expect(msEl.textContent).toBe('001');
  });
});

// ─── createStopwatch() ──────────────────────────────────────────────────────

describe('createStopwatch()', () => {
  let rafCallback;
  let rafId;
  let nowValue;
  let main, msEl, btn, stopwatch;

  beforeEach(() => {
    rafId       = 0;
    nowValue    = 0;
    rafCallback = null;

    vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallback = cb;
      return ++rafId;
    });

    vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => {
      rafCallback = null;
    });

    vi.spyOn(Date, 'now').mockImplementation(() => nowValue);

    main     = makeDisplay();
    msEl     = makeDisplay();
    btn      = makeButton();
    stopwatch = createStopwatch(main, msEl, btn);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // start()
  it('start() sets running to true', () => {
    stopwatch.start();
    expect(stopwatch.getState().running).toBe(true);
  });

  it('start() updates button label to Pause', () => {
    stopwatch.start();
    expect(btn.textContent).toBe('Pause');
  });

  it('start() sets button class to is-running', () => {
    stopwatch.start();
    expect(btn.className).toBe('is-running');
  });

  it('start() sets aria-label to Pause stopwatch', () => {
    stopwatch.start();
    expect(btn.getAttribute('aria-label')).toBe('Pause stopwatch');
  });

  it('start() calls requestAnimationFrame', () => {
    stopwatch.start();
    expect(requestAnimationFrame).toHaveBeenCalled();
  });

  // pause()
  it('pause() sets running to false', () => {
    stopwatch.start();
    stopwatch.pause();
    expect(stopwatch.getState().running).toBe(false);
  });

  it('pause() updates button label to Continue', () => {
    stopwatch.start();
    stopwatch.pause();
    expect(btn.textContent).toBe('Continue');
  });

  it('pause() sets button class to is-paused', () => {
    stopwatch.start();
    stopwatch.pause();
    expect(btn.className).toBe('is-paused');
  });

  it('pause() calls cancelAnimationFrame', () => {
    stopwatch.start();
    stopwatch.pause();
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });

  it('pause() sets aria-label to Continue stopwatch', () => {
    stopwatch.start();
    stopwatch.pause();
    expect(btn.getAttribute('aria-label')).toBe('Continue stopwatch');
  });

  // clear()
  it('clear() sets running to false', () => {
    stopwatch.start();
    stopwatch.clear();
    expect(stopwatch.getState().running).toBe(false);
  });

  it('clear() resets elapsed to 0', () => {
    nowValue = 0;
    stopwatch.start();
    nowValue = 5000;
    rafCallback && rafCallback();
    stopwatch.clear();
    expect(stopwatch.getState().elapsed).toBe(0);
  });

  it('clear() resets display to 00:00:00 / 000', () => {
    stopwatch.start();
    stopwatch.clear();
    expect(main.textContent).toBe('00:00:00');
    expect(msEl.textContent).toBe('000');
  });

  it('clear() resets button label to Start', () => {
    stopwatch.start();
    stopwatch.clear();
    expect(btn.textContent).toBe('Start');
  });

  it('clear() resets button class to empty', () => {
    stopwatch.start();
    stopwatch.clear();
    expect(btn.className).toBe('');
  });

  it('clear() resets aria-label to Start stopwatch', () => {
    stopwatch.start();
    stopwatch.clear();
    expect(btn.getAttribute('aria-label')).toBe('Start stopwatch');
  });

  it('clear() while running stops the counter', () => {
    stopwatch.start();
    expect(stopwatch.getState().running).toBe(true);
    stopwatch.clear();
    expect(cancelAnimationFrame).toHaveBeenCalled();
    expect(stopwatch.getState().running).toBe(false);
  });

  // pause/resume no drift
  it('pause/resume cycle accumulates elapsed correctly without drift', () => {
    nowValue = 1000;
    stopwatch.start();

    nowValue = 3000;
    rafCallback && rafCallback();
    expect(stopwatch.getState().elapsed).toBe(2000);

    stopwatch.pause();

    nowValue = 9000;
    stopwatch.start();

    nowValue = 10000;
    rafCallback && rafCallback();
    expect(stopwatch.getState().elapsed).toBe(3000);
  });
});
