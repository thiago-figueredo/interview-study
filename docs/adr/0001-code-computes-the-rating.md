# Code computes the Rating, with no override

The Grader reports facts about an Attempt: which Key Points it says, its False Statements (serious or minor), and whether it is Clear and Short. Code then applies the Rating rule (`app/src/lib/rating.ts`). The learner cannot change the Rating, and there is no "I disagree" button.

We chose this because the rule is then testable without a model, the same facts always give the same Rating, and the evals can compare the Grader with the labels without a judge model. An override would let the learner move their own schedule, which makes the Ratings say less.

**Consequence:** when the Grader reads an Attempt wrongly, the Rating is wrong and stays. The fix is a better Grader prompt or better Key Points, checked with the evals.
