# Progress

## Done
- App in `app/`: content loader, Rating rule, schedule, queue, Review store, Grader, fake Grader, Study and Progress screens.
- 41 follow-up Reference Answers and draft Key Points for 53 Questions.
- Eval runner and label tests. ADR, README, screenshots.
- Code review (4 findings, all fixed). Clean clone check. Pull request.

## Next
- **Evals did not run.** When the API account has credit: `cd app && npm run eval`.

## Open problems
- `400 Your credit balance is too low` for the key in `GRADER_ANTHROPIC_API_KEY`.

## Real calls used
4 message calls (key check, browser error screen, eval runner twice) and 2 token counts, all rejected for low balance. 1 model lookup, which worked.
