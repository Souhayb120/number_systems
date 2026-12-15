# Radix: project notes for Claude

Interactive web app that teaches beginners to convert between binary, decimal, octal and hex.
Repo: https://github.com/Souhayb120/number_systems (branch `main`).
React 19 + Vite + Tailwind v4 + React Router (HashRouter) + lucide-react. JavaScript only, no backend.

## Commands

```bash
npm install
npm run dev      # dev server (see "Local gotchas" for the address)
npm test         # node src/lib/selfcheck.test.js: ~293k assert checks, run before every commit
npm run build    # dist/, base './' so it works from any sub-path
```

## Non-negotiable rules

- **Every number shown to a learner comes from `src/lib/convert.js`.** Examples, exercise answers, hints,
  solutions and worksheet steps are all computed. Never hardcode an answer.
- New conversion or answer logic gets a check in `src/lib/selfcheck.test.js`.
- Colours only through theme tokens (`bg-paper`, `text-ink`, `bg-bin-soft`, …). Never `white`/`black`/hex in
  components: dark mode works by redefining the tokens on `html.dark` in `src/index.css`.
- Per-base colour: wrap with `style={tone(base)}` and use `text-(--c)` / `bg-(--cs)` (see `components/Tiles.jsx`).
- Copy is plain, sentence case, beginner-friendly. No jargon without explaining it.
- Respect `prefers-reduced-motion` (all `.anim-*` classes are disabled there).

## Map

| Path | What |
|---|---|
| `src/lib/convert.js` | Algorithms + `explain(input, from, to)` → `{ method, data, steps, result }`. Each step: `{ title, text, reveal, ask? }`. Methods: positional, division, group, expand, bridge |
| `src/lib/answer.js` | `normalize` / `isCorrect` (case, spaces, prefixes, leading zeros), `diagnose` (named mistakes), `hintFor`, `summary` |
| `src/data/lessons.js` | `SYSTEMS`, `METHODS` (Learn cards), `CHECKS` (Learn quick-check), `LESSONS` (12 unique), `ORDER` (suggested path) |
| `src/data/exercises.js` | `makeExercises` (3 easy/4 medium/3 hard), `makeReview` (weighted by mistakes), `scoreFor`, `SUPPORT` per tier |
| `src/state/progress.jsx` | Reducer + localStorage, badges (`BADGES`), streak, `PASS_MARK` = 7 |
| `src/components/Practice.jsx` | Practice round (lesson or mixed review), help ladder, feedback, summary. Round saved per id |
| `src/components/Walkthrough.jsx` | Step-by-step "your turn" stepper. `worksheet` mode = inside Practice, stops before the final answer |
| `src/components/Visuals.jsx` | Step visuals per method + `WeightsStrip`, `BitTable` |
| `src/components/AnswerInput.jsx` | Input + on-screen keypad with only valid digits (replaces phone keyboard on touch) |
| `src/components/CheatSheet.jsx` | `<dialog>` drawer: hex letters, place values, bit tables |
| `src/components/ThemeToggle.jsx` | Dark mode with View Transitions circle reveal |
| `src/pages/` | `Dashboard`, `Lesson` (Learn / Examples / Practice tabs), `Basics` (Lesson 0 + odometer), `Review` |
| `public/sw.js` | Offline cache (prod only). Bump `CACHE` when changing un-hashed public files |
| `.github/workflows/deploy.yml` | Test, build and deploy to GitHub Pages on push to `main` |

## Learning design (why things are the way they are)

- Lesson flow: Learn (cards + 1 quick check) → 3 worked examples (student tries each step) → 10 exercises.
- Practice support fades with difficulty: worksheet **open** on easy, **offered** on medium, only via the
  hint ladder on hard. Ladder: Hint (−3) → Work it out step by step (each "Show me" −1) → Show solution (0 pts).
- Score: 10 per exercise, −2 per extra try, floor 3 once solved. Invalid characters don't count as attempts.
- Mixed review unlocks after 3 completed lessons. It doesn't name the method, because picking it is the skill.
- Wrong answers: `diagnose()` names the mistake, wrong digits are marked (right-aligned like place values).

## localStorage keys

`basecamp-progress-v1` (progress), `basecamp-theme` (light/dark), `radix-round-<lessonId|review>` (round in progress).
The `basecamp-*` names are from the app's old name. Keep them, or existing learners lose their progress.

## Local gotchas (this Windows machine)

- Port 5173 is used by another project. Use `npx vite --port 5288`; it binds IPv6 only, so open
  **http://[::1]:5288/** (`localhost` doesn't resolve for the browser here).
- Headless screenshots: Edge at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`
  (`--headless=new --screenshot=… --window-size=W,H`). Minimum width is ~496px. It follows the OS theme (dark).
- README screenshots live in `docs/screenshots/`.

## Status

Done: 12 lessons, worked examples, practice with fading worksheet + help ladder + keypad + digit diff,
round saving, cheat sheet, Lesson 0, mixed review, 11 badges, streak, dark mode, Radix name/logo,
self-hosted fonts, offline service worker, GitHub Pages workflow.

Ideas not built yet:
- Component tests (Vitest + Testing Library) for Practice scoring/retry/reveal flows.
- Track mistake *types* (not just per lesson) and target review at them.
- French / Arabic (RTL) translations.
- Lighthouse audit (targets: a11y ≥ 95, LCP < 2.5 s on 4G, initial JS < 120 KB gzip; currently ~108 KB).
