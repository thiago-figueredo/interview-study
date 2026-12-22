# Handoff: implement the Interview Study app

The user is asleep. They expect a working app when they wake up. Work to the end without questions. Where something is open, choose the simplest option that fits this document, and record the choice in the final report.

## Read first
- `CONTEXT.md`: glossary. Use its terms in code and UI (Question, Attempt, Rating, Topic, ...).
- `DESIGN.md` and `design/stitch/B-*-topic.png`: the approved design (design B).
- `llm-fundamentals/questions.md`: 22 Questions (16 marked ⭐) with Reference Answers and Follow-ups. 41 follow-ups, 63 Questions in total. Mermaid diagrams and code blocks. `matrix.md` is empty.

## App
Local, single user, on the user's computer only. Next.js + TypeScript in `app/`. JSON/YAML files for data. No database, no auth, no deploy.

**Scheduler:** https://github.com/thiago-figueredo/spaced-repetition (SM-2, no dates, no storage, `dist/` committed). Install from GitHub. The npm package named `spaced-repetition` is a different package. Read its API before use.

**Review flow:** the user types an Attempt. The Grader (Claude API, official SDK, model `claude-haiku-5-5`, chosen by the user; confirm the id and structured output support in current docs) returns: each Key Point present or missing; False Statements (serious or minor); Clear yes/no; Short yes/no. **Code** computes the Rating. The user cannot change it. No "I disagree" button. Then show the result, the Reference Answer and diagrams.

| Grader result | Rating |
|---|---|
| A Core Point is missing, or a serious False Statement | again |
| All Core Points, but another Key Point is missing, or a minor False Statement | hard |
| All Key Points, not Clear or not Short | good |
| All Key Points, Clear and Short | easy |

A good answer: complete at the depth the Question asks, clear, and as short as possible.

**Queue:** due first, then 3 new per day in guide order (⭐ first). Each follow-up is its own Follow-up Question. It unlocks after the first non-`again` Rating of its parent and comes before the next main Question. Identity is the original number (`#17`, follow-up `#17.1`).

**Topic:** every Question has one Topic. All current ones: "AI Engineering". Group by Topic on Progress (collapsible), show it on Study. The data model must allow more Topics.

**Files:** `llm-fundamentals/key-points.yaml`; `llm-fundamentals/follow-ups.md` (you draft the 41 Reference Answers); `data/reviews.jsonl` (append-only: Attempt, Grader result, Rating, next due date; gitignored).

**Screens:** Study (answering, grading, result, Grader error, empty queue) and Progress (all 63 Questions, last Rating, next due date, locked follow-ups). Desktop first. Render Markdown, code and real Mermaid.

**Defaults:** a day is the local calendar day. A failed Grader call keeps the Attempt on screen and saves no Review. Write one ADR in `docs/adr/`: code computes the Rating, no override.

**Do not copy from the mockups:** sample Key Points, Ratings, dates and counts are invented. In Progress the total under the title is for all Topics.

## Key Points
Draft them for all 63 Questions from the Reference Answers, at the depth the Question asks. Mark Core Points. Keep them few. The user has not approved any: mark the file as draft. The app must work with the drafts.

## Evals (the user asked for these: run them, and make sure they are well written and coherent)
- About 40 examples (Attempts with expected Rating and expected Grader findings) from 10 Questions, mixed levels and all 4 Ratings. Include hard cases: correct but long, unclear, confident and wrong, very short but complete, instructions inside the Attempt.
- 3 runs each. A case fails if any run crosses between {again, hard} and {good, easy}, in either direction. The suite passes with no crossing and at least 90% exact Ratings.
- Before the run, have a fresh subagent review Key Points, examples and labels for coherence against the Reference Answers. It sees no Grader output. Fix what it finds.
- When a case fails, decide if the Grader prompt, the Key Point or the label is wrong. Do not change a label only to pass. Report each label or Key Point you changed after a run, and why.
- Labels are not checked by the user yet. Say so in the report.
- Save the results (date, model, per-case Ratings, pass rate) in the repository.

## Credentials
The user chose to add an API key to the cloud environment. Read `GRADER_ANTHROPIC_API_KEY`, else `ANTHROPIC_API_KEY`. Never print, log or commit it. Add `.env.example`. If no key is there or the API is blocked, finish everything with a fake Grader, do not claim the evals ran, and give the one command that runs them.

## Done means
- `app/` installs and builds from a clean clone; type check, lint and tests pass.
- Rating rule, queue, unlock and schedule logic have tests (test first).
- A browser run of the full flow (answer, result, next, Progress) works, with screenshots in the report. Compare them with design B.
- Evals ran and pass, or the report says exactly what failed.
- `README.md`: setup and run in a few commands.
- Commit in small steps, push a branch, open a pull request. Do not merge. The repository is **public**: no secrets, no Attempts, no personal data.

## Style
Write to the user in ASD-STE100 Simplified Technical English: short sentences, simple words, active voice.

## Suggested skills
`tdd`, `claude-api` (before Grader code; its `build-eval` part for the eval set), `frontend-design`, `shadcn`, `context7-mcp` or current docs for Next.js, `code-review` before the pull request. Use only the ones the environment has.
