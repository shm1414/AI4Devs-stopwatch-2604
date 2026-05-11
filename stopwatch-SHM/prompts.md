# Prompts

## Chatbot used
Claude (claude.ai)

## Prompt 1

You are an expert frontend developer with deep knowledge of vanilla JavaScript, web accessibility (WCAG 2.1), and software testing best practices. You write clean, well-documented, production-grade code following SOLID principles and modern JS standards (ES6+).

I need you to create a stopwatch web application using only vanilla HTML, CSS and JavaScript
(no frameworks or libraries). The code must be split into two files: index.html and script.js,
plus a full test suite and quality configuration.

Reference design (see attached image):
- A large rounded display with light blue background showing time in HH:MM:SS format
  with milliseconds (3 digits) smaller in the bottom-right corner
- Two large buttons below: one on the left (green) and one on the right (red)

Functional requirements:
- The left button starts the stopwatch and shows "Start" initially
- Once running, the left button changes to "Pause" (orange) and stops the counter
- After pausing, the left button changes to "Continue" (green) and resumes from where it stopped
- The right button "Clear" (red) resets everything to 00:00:00 / 000 and returns the left
  button to "Start"
- Use requestAnimationFrame for accurate timing, not setInterval
- Accumulate elapsed time correctly so pause/resume does not cause time drift

Code requirements:
- index.html: HTML structure + all CSS inline (no external stylesheet)
- script.js: all JS logic wrapped in an IIFE; export core functions for testability
- No frameworks, no libraries, pure vanilla JS

Code quality — apply all of the following:
- ESLint config (.eslintrc.json) with rules: no-var, prefer-const, eqeqeq, no-unused-vars,
  no-console, semi
- Meaningful variable and function names (no single letters except loop counters)
- Single Responsibility: separate timing logic from DOM manipulation
- No magic numbers: define constants for values like MS_PER_SECOND, MS_PER_MINUTE, etc.
- JSDoc comments on every exported function (param types, return type, description)
- Consistent formatting: 2-space indent, single quotes, trailing semicolons

Testing — Vitest:
- vitest.config.js configured with jsdom environment
- Test file stopwatch.test.js covering:
  - pad() formats numbers with correct zero-padding
  - render() updates DOM correctly for HH:MM:SS and milliseconds
  - start() sets running state and updates button label/class
  - pause() cancels animation, sets running=false, updates button label/class
  - clear() resets elapsed to 0, updates display to 00:00:00/000, resets button to Start
  - pause/resume cycle does not cause time drift (elapsed accumulates correctly)
  - Clear while running stops the counter
- Mock requestAnimationFrame and Date.now() in tests
- Aim for >90% coverage

Accessibility:
- Buttons must have descriptive aria-label that updates with state changes
- Display region must have role="timer" and aria-live="off"
- Full keyboard operability (buttons focusable, visible focus ring)
- Color is not the only state indicator (button text always reflects state)
- Contrast ratio >= 4.5:1 for all text

Deliverables:
- index.html
- script.js
- stopwatch.test.js
- vitest.config.js
- .eslintrc.json
- package.json with scripts: "test", "test:coverage", "lint"