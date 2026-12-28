# biochem

Explore 71 lessons, 307 recall questions and 25 interactive 3D scenes. [Open the progress log and chapter lookup](https://github.com/Finxsub/biochem/issues/1).

## Study

- **Library** filters lessons by topic, saved status, 3D availability and primary textbook chapter. Press `/` or `Ctrl/Cmd + K` to search. Try `beta oxidation`, `B12` or `glycolysis`.
- **3D Lab** includes a mitochondrion, three genetics scenes and 21 pathway maps. Drag to rotate, scroll or pinch to zoom, and select a numbered stop. The view menu also offers Diagram and Rebuild. On devices without WebGL 2 the maps switch to 2D and the four illustrated scenes use stills.
- **Review** starts a due set or five mixed questions. Mixed practice prioritizes due steps, then unseen ones. Each grade schedules another attempt. End the set to navigate freely.
- **Progress** shows steps recalled without help on the last attempt. Select a lesson to jump to its first unrecalled step, or open Notes to return to a specific annotation. Export a JSON backup before switching browsers, devices or site addresses. Data stays in the current browser.

## Run and verify

Use Node 22.12+ or 24. Run from the repository root.

```sh
npm ci
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Open [the local preview](http://127.0.0.1:4173/). For development use `npm run dev`. A static host can serve the contents of `dist/` over HTTP. Direct file opening can block JavaScript modules.

The optional browser checks require Python 3, Playwright and Chromium. With the preview running, use a second terminal.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
python tests/routes.py
```

The script uses system Chromium when available. Set `BIOCHEM_URL` to check another locally served build. Tests use fresh browser contexts.

## Handoff

The upload at `cfe47b3` had 62 lessons, 262 steps, four accessible scenes, an unused pathway renderer and no tests. No separate backlog was included. The completed scope was inferred from the code and textbook coverage.

| Work | Checkpoint |
| --- | --- |
| Catalog checks, scheduling and backup validation | [2597b83](https://github.com/Finxsub/biochem/commit/2597b83) |
| Clinical and energy-yield clarifications | [fabea30](https://github.com/Finxsub/biochem/commit/fabea30) |
| Chapters 23–27, nine lessons and 45 prompts | [d023bed](https://github.com/Finxsub/biochem/commit/d023bed) |
| Interactive pathway renderer and fallback | [87baf58](https://github.com/Finxsub/biochem/commit/87baf58) |
| Chapter filters, search, notes, progress and review | [6e24268](https://github.com/Finxsub/biochem/commit/6e24268) |
| Production files | [7035b9a](https://github.com/Finxsub/biochem/commit/7035b9a) |

**For maintainers** — `src/catalog.js` collects the lesson modules. Keep existing lesson IDs and step order stable. Notes and reviews use `lesson-id:zero-based-step` in `biochem.progress.1`. New pathway coordinates and edges belong in `src/models/layout.js`. Run the checks and commit regenerated `dist/` with any source changes.

**References** — Harvey & Ferrier, *Lippincott’s Illustrated Reviews: Biochemistry*, fifth edition. Lesson citations use printed pages. The PDF supplied for reference adds 10 pages of front matter and is excluded from this repository. All 33 chapters are represented by selected topics. See also [Hinkle on mitochondrial P/O ratios](https://doi.org/10.1016/j.bbabio.2004.09.004) for modern ATP estimates.

These are educational schematics. Arrows can summarize multiple reactions and the numbered study sequence can include parallel branches. The content received a targeted review. It has not undergone independent clinical validation.

Made by Subash.
