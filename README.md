# Restaurant Consolidation Diagnostic Tool

A static, single-page diagnostic tool that helps an independent or small-chain restaurant assess its readiness to consolidate its software onto one integrated platform. It returns a readiness profile across seven dimensions and a recommendation, with the rule and sources behind it.

- **Try it online:** https://ethanzebedee.github.io/restaurant-consolidation-diagnostic/ (rebuilt and redeployed on every push to `main` after the tests pass).
- **Use it offline:** open `dist/index.html` in a browser. It is one self-contained file: no server and no network access needed.
- **Build it:** `npm install`, then `npm run build`. Use `npm run dev` for a live-reloading development server.
- **Test the logic:** `npm test` (Node 20 or later).
- **Rerun the evaluation:** `npm run build && npm run evaluate` (needs Google Chrome).
- **Layout:** `js/questions.js` (questions, dimensions, sources) and `js/logic.js` (scoring and decision logic) are shared by the page and the tests. `src/` is the React interface. `legacy/` is the first, plain HTML version.
- **Differences from the report:** see `DESIGN_NOTES.md`.
- **Evaluation:** see `evaluation/`.

Interface built with the [Carbon Design System](https://carbondesignsystem.com/), an open-source design system by IBM, used under the Apache License 2.0. Not affiliated with or endorsed by IBM. Nothing is stored, sent or tracked, and the tool names no software providers.
