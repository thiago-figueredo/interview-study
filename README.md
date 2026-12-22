# Interview Study

A local, single-user app to practice AI engineering interview questions with spaced repetition. You type an answer (an Attempt). Claude (the Grader) checks it against the Key Points, and code computes the Rating that sets the next Review.

![Study result](docs/screenshots/result.png)

## Run

You need Node.js 22 or later, git and an Anthropic API key with credit.

```bash
cd app
npm install
cp .env.example .env.local   # then put your key in .env.local
npm run build
npm start
```

Open http://127.0.0.1:3000. For development, use `npm run dev`.

The server listens on your computer only. Your Reviews are in `data/reviews.jsonl`. Git ignores this file.

To try the screens without an API key, run `GRADER=fake npm run dev`. The fake Grader only compares words, so its Ratings are not real. Its Reviews go to `data/fake/`.

## Checks

```bash
npm run typecheck
npm run lint
npm test
```

## Evals

`evals/cases.yaml` has 40 labelled Attempts. The runner calls the same Grader as the app and compares the results in code.

```bash
npm run eval              # one full run: 120 calls
npm run eval -- --rerun   # once, after a fix: only the failed cases
```

Results go to `evals/results/`. A finished run is not repeated. A run that stops continues where it stopped.

## Content

| File | Content |
|---|---|
| `llm-fundamentals/questions.md` | 22 Questions with Reference Answers and follow-up lines |
| `llm-fundamentals/follow-ups.md` | Draft Reference Answers for the 41 Follow-up Questions |
| `llm-fundamentals/key-points.yaml` | Key Points: 10 Questions approved, 53 marked `draft: true` |

To approve a draft Key Point, edit its text if necessary and remove `draft: true`. Restart the app after you change content.

See `CONTEXT.md` for the terms, `DESIGN.md` for the design and `docs/adr/` for decisions.
