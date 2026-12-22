# Progress

## Done
- App in `app/`: content loader, Rating rule, schedule, queue, Review store, Grader, fake Grader, Study and Progress screens.
- 41 follow-up Reference Answers and draft Key Points for 53 Questions.
- Eval runner and label tests. ADR, README, screenshots.

## Next
- Code review, clean clone check, pull request.
- **Evals did not run.** When the API account has credit: `cd app && npm run eval`.

## Open problems
- `400 Your credit balance is too low` for the key in `GRADER_ANTHROPIC_API_KEY`.

## Real calls used
3 message calls, all rejected for low balance (key check, browser error screen, eval runner check). 1 model lookup.
