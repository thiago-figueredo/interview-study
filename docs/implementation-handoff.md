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
`llm-fundamentals/key-points.yaml` has the Key Points of 10 Questions. The user approved them. Do not change them without reporting it. Draft Key Points for the other 53 Questions from the Reference Answers, at the depth the Question asks, with Core Points marked. Keep them few. Mark these as draft. The app must work with the drafts.

## Evals
`evals/cases.yaml` has 40 cases (10 Questions, 4 each: easy, good, hard, again). The user approved them. Fields: `missing` = Key Point ids the Attempt does not say; `false_statements`; `clear`; `short`; `rating`.

**No LLM judge.** The user removed it: the output is deterministic to check. Code compares the Grader result with the label. Do not add a judge model or a model-graded assertion.

- Write an eval runner that calls the same Grader code as the app.
- A test (no API) checks that every label follows the Rating rule and every `missing` id exists.
- **One full run:** 40 cases x 3 = 120 calls. A case fails if any run crosses between {again, hard} and {good, easy}. The suite passes with no crossing and at least 90% exact Ratings.
- Also report, without gating: mismatches in missing Key Point ids, False Statement severities, Clear and Short.
- **Then one re-run only:** if cases fail, fix the Grader prompt or code, and run only the failed cases 3 more times, once. No other full run. Report both results separately. A re-run of failed cases does not prove that other cases still pass; say so.
- Do not tune the prompt with real calls on the eval Attempts before the full run.
- Do not change a label or Key Point to pass. If you think one is wrong, leave it and report why.
- Outside the runs, use at most 5 real calls (key check, browser flow). Report the total call count.
- Save the results (date, model, per-case Ratings, pass rate) in the repository.

## Credentials and environment
The user set `GRADER_ANTHROPIC_API_KEY` in the cloud environment, with Full network access. Read it, else `ANTHROPIC_API_KEY`. Never print, log or commit it. Add `.env.example`. Do one small call early to check the key. If it fails (for example 403), finish everything with a fake Grader, do not claim the evals ran, report the error, and give the one command that runs them.

## Progress and usage limits
No backup task exists. After each step, commit, push the branch, and update `docs/progress.md` (done, next, open problems, real calls used). If a usage limit stops you, continue from that file when the limit resets. Never repeat a finished eval run.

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
`tdd`, `claude-api` (before Grader code and the eval runner), `frontend-design`, `shadcn`, `context7-mcp` or current docs for Next.js, `code-review` before the pull request. Use only the ones the environment has.
