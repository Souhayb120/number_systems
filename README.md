# Radix

<img src="public/favicon.svg" width="56" alt="Radix logo" />

**Radix** (the mathematical word for a number base) is an interactive web app that teaches beginners how to convert numbers between **binary, decimal, octal and hexadecimal**, one small step at a time.

It is a guided teacher, not a calculator: every lesson explains the idea, walks through worked examples where you solve each step yourself, then gives you 10 practice exercises with feedback that explains your mistakes.

![Dashboard](docs/screenshots/dashboard.png)

## Features

- **12 conversion lessons**, grouped by the system you start from (no duplicates):
  Binary → Decimal / Octal / Hex, Decimal → Binary / Octal / Hex, Octal → Decimal / Binary / Hex, Hex → Decimal / Binary / Octal.
- **Every lesson has three parts:**
  1. **Learn the idea:** what each system is, why the conversion matters, and the method, one card at a time.
  2. **Worked examples:** 3 per lesson. Each step asks you to try it first ("Check" or "Show me") before the visual reveals it.
  3. **Practice:** 10 fresh exercises per round (3 easy, 4 medium, 3 hard), with hints, full solutions and a results summary.
- **Feedback that teaches:** spots common mistakes such as remainders in the wrong order, positions counted from the wrong end, bits grouped from the left, missing padding zeros, and digits that aren't allowed in the base.
- **Answer checking** accepts any letter case, spaces, leading zeros and prefixes like `0x`, `0b` and `#`.
- **Progress and rewards:** points, 9 badges, a daily streak, and lesson completion at 7/10. Progress is saved in `localStorage`, so no backend is needed.
- **Dark mode:** a switch in the header. The new theme spreads out as a circle from the switch, using the View Transitions API. It follows your system setting until you choose, and remembers your choice.
- **Responsive:** works on desktop, tablet and mobile.

## Screenshots

| Learn the idea | Worked example |
|---|---|
| ![Learn](docs/screenshots/learn.png) | ![Worked example](docs/screenshots/examples.png) |

| Practice | Mobile |
|---|---|
| ![Practice](docs/screenshots/practice.png) | ![Mobile](docs/screenshots/mobile.png) |

## Conversion methods taught

| Conversion | Method |
|---|---|
| Binary / Octal / Hex → Decimal | Place values (digit × base^position, then add) |
| Decimal → Binary / Octal / Hex | Repeated division (read the remainders bottom to top) |
| Binary → Octal / Hex | Bit grouping (3 or 4 bits, from the right) |
| Octal / Hex → Binary | Digit expansion (each digit becomes 3 or 4 bits) |
| Octal ↔ Hex | Binary bridge (expand to bits, then regroup) |

Every worked example, exercise answer, hint and solution is calculated by these algorithms. None are hardcoded.

## Getting started

Requires Node.js 18+.

```bash
npm install
npm run dev      # start the dev server
npm test         # run the conversion and answer-checking self-checks
npm run build    # production build in dist/
```

## Project structure

```
src/
  lib/convert.js          conversion algorithms + step-by-step explanations
  lib/answer.js           answer checking, mistake detection, hints
  lib/selfcheck.test.js   tests (all base pairs, 0–5000, plus validation)
  data/lessons.js         lesson content, systems, methods
  data/exercises.js       exercise generator (10 per round)
  state/progress.jsx      progress, points, streak, badges (localStorage)
  components/             tiles, step visuals, walkthrough, practice
  pages/                  dashboard, lesson
```

## Tech stack

React, Vite, Tailwind CSS v4, React Router, Lucide icons. JavaScript only, no backend.
