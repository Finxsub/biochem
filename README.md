# biochem

An interactive study lab for metabolic pathways, genetics, clinical cases and spaced recall. [Progress and chapter lookup](https://github.com/Finxsub/biochem/issues/1)

## Run locally

Use Node 22.12+ or Node 24 and a current browser.

```sh
npm ci
npm test
npm run dev
```

Run `npm run build` to refresh the tracked `dist/` folder. Preview it with `npm run preview`, or serve that folder with a static HTTP server. Opening index.html directly from disk can block module loading.

## Handoff

The uploaded baseline at `cfe47b3` built with Node 24 and had 62 lessons, 262 study steps, four accessible models and zero automated tests. The pathway renderer was present but unreachable. No separate backlog came with the upload.

- [x] Add catalog checks and validate the review schedule and backup format.
- [ ] Wire up all metabolic pathway models, including diagrams on devices without WebGL.
- [ ] Add focused lessons for chapters 23–27.
- [ ] Integrate search, recall, progress and backup improvements.
- [ ] Check desktop and mobile behavior, rebuild and verify the production files.

Keep existing lesson IDs and step ordering stable. Notes and reviews are keyed by `lesson-id:zero-based-step`. Personal data stays in the browser. Use Progress to export it before switching devices or changing the site address.

Content references use printed pages in Harvey & Ferrier, *Lippincott’s Illustrated Reviews: Biochemistry*, fifth edition. The reference PDF is outside this repository. The study material is educational and the models are schematic.

Made by Subash.
