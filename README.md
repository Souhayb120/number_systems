# Radix

<img src="public/favicon.svg" width="56" alt="Radix logo" />

**Radix** (the mathematical word for a number base) is an interactive web app that teaches beginners how to convert numbers between **binary, decimal, octal and hexadecimal**, one small step at a time.

It is a guided teacher, not a calculator: every lesson explains the idea, walks through worked examples where you solve each step yourself, then gives you 10 practice exercises with feedback that explains your mistakes.

![Dashboard](docs/screenshots/dashboard.png)

## Features

- **Lesson 0, "How numbers work":** place value and counting with an odometer that rolls over in any base.
- **12 conversion lessons**, grouped by the system you start from (no duplicates):
  Binary → Decimal / Octal / Hex, Decimal → Binary / Octal / Hex, Octal → Decimal / Binary / Hex, Hex → Decimal / Binary / Octal.
- **Every lesson has three parts:**
  1. **Learn the idea:** what each system is, why the conversion matters, the method one card at a time, and a quick check question.
  2. **Worked examples:** 3 per lesson. Each step asks you to try it first ("Check" or "Show me") before the visual reveals it.
  3. **Practice:** 10 fresh exercises per round (3 easy, 4 medium, 3 hard).
- **Support that fades:** easy exercises come with a step-by-step worksheet, medium ones offer it, and hard ones only show it through the hint ladder (hint → steps → solution).
- **Feedback that teaches:** spots common mistakes (remainders in the wrong order, positions counted from the wrong end, bits grouped from the left, missing padding zeros) and marks which digits are wrong.
- **On-screen keypad** with only the digits valid in that base. On phones it replaces the awkward keyboard.
- **Cheat sheet** drawer on every screen: hex letters, place values and bit tables.
- **Mixed review** (after 3 lessons): exercises from all your lessons, focused on the ones you find tricky.
- **Progress and rewards:** points, 11 badges, a daily streak, and lesson completion at 7/10. A round in progress survives a page refresh.
- **Dark mode:** a switch in the header. The new theme spreads out as a circle from the switch. It follows your system setting until you choose.
- **Works offline** after the first visit, and the fonts are bundled. Responsive on desktop, tablet and mobile.

## Screenshots

| Learn the idea | Worked example |
|---|---|
| ![Learn](docs/screenshots/learn.png) | ![Worked example](docs/screenshots/examples.png) |

| Practice | Mobile |
|---|---|
| ![Practice](docs/screenshots/practice.png) | ![Mobile](docs/screenshots/mobile.png) |

| Lesson 0: how numbers work |
|---|
| ![Lesson 0](docs/screenshots/basics.png) |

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

### Deploying to GitHub Pages

`.github/workflows/deploy.yml` tests, builds and publishes the app on every push to `main`.
One-time setup: **Settings → Pages → Source: GitHub Actions**. The app will be at
`https://<user>.github.io/number_systems/`.

## Project structure

```
src/
  lib/convert.js          conversion algorithms + step-by-step explanations
  lib/answer.js           answer checking, mistake detection, hints
  lib/selfcheck.test.js   tests (all base pairs, 0–5000, validation, scoring, review)
  data/lessons.js         lesson content, systems, methods
  data/exercises.js       exercise generator (10 per round)
  state/progress.jsx      progress, points, streak, badges (localStorage)
  components/             tiles, step visuals, walkthrough, practice
  pages/                  dashboard, lesson, basics (Lesson 0), review
public/sw.js              offline cache
```

## Tech stack

React, Vite, Tailwind CSS v4, React Router, Lucide icons. JavaScript only, no backend.
