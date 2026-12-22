# LLM Fundamentals: Follow-up Questions

Draft Reference Answers for the 41 Follow-up Questions of `questions.md`. Claude wrote them from the study guide. A person has not approved them yet.

## #17.1 How would you choose few-shot examples?

Pick a few examples that are **varied** and look like real inputs.

- Cover the different cases and labels, including the edge cases and the ones that fail now.
- Keep the format exactly as you want the output.
- Then check on an eval set. Keep an example only if it helps.

Many near-identical examples make the model copy them.

## #17.2 When have you seen prompting fail where fine-tuning worked?

Answer with a concrete case from your own work: what the task was, what the prompt did wrong, and what proved that fine-tuning fixed it.

Typical cases are behavior that is hard to describe in words (a house style, a special format), many subtle categories, or a smaller model that must do the job fast. Show that you tried the prompt first and compared both on the same eval set.

## #52.1 How would you evaluate hallucination in a RAG product?

Evaluate two parts separately.

- **Retrieval:** did we fetch the passage that has the answer?
- **Answer:** is every claim supported by the retrieved text (faithfulness)?

Include questions that the documents cannot answer, and check that the system says it does not know. Use real questions, check a sample by hand, and calibrate any automatic judge against those human labels.

## #52.2 When is made-up content actually wanted?

When the task is to create and not to report facts: fiction, brainstorming, names, marketing variants, role play or synthetic test data.

The user must know that the content is invented. Facts inside creative work, such as quotes or claims about real people, still need checks.

## #62.1 When would fine-tuning beat retrieval for factual content?

Rarely. It can make sense when the facts are **stable**, used very often, and retrieval is not practical: no room in the context, tight latency, offline or small devices. An example is the deep vocabulary of one domain.

You lose easy updates, citations and deletion. Retrieval stays the default.

## #62.2 What would change your mind about model editing?

Evidence that an edit is reliable in real use:

- it works when the question is rephrased;
- related facts update too;
- unrelated behavior does not get worse, even after many edits;
- we can audit and roll back each edit.

I would test this on our own facts before trusting it.

## #39.1 How would you create confusing passages from a customer's documents?

Take real passages and make near-copies that differ in one important detail: another date, amount, version, product or customer. Old and new versions of the same policy are a natural source.

Put them at different places in the context, and ask a question that only the correct passage answers.

## #39.2 Why measure wrong answers to unanswerable questions separately?

Because it is a different failure. The model **invents** an answer when it should say that the information is not there.

A single average score hides it: a model can score high on answerable questions and still invent often. These errors can be costly, so set a separate limit for them.

## #46.1 How would you test usable context length?

Use your own documents and tasks. Put the needed fact at different **positions** (start, middle, end) and grow the input **length**. Ask multi-fact questions and use similar distractors.

The usable length is where quality drops below your bar.

## #46.2 Why are needle-in-a-haystack results optimistic?

The needle is distinctive and unlike the text around it, so it is easy to find. The task only asks to find one sentence.

Real work needs combining several facts, separating similar passages and reasoning, which are much harder.

## #11.1 Why can temperature zero still give different outputs?

Zero only means "take the top choice". The scores themselves can change slightly between runs: servers process many requests in batches, and floating-point arithmetic gives tiny differences. When two tokens are almost tied, the pick flips, and the rest of the text follows.

A provider can also change the model or the hardware behind the API.

## #11.2 What setting would you use for an LLM acting as a judge?

Use a low temperature (zero if the model supports it), so that scores are as stable as possible. Add a clear rubric, fixed answer options and a pinned model version.

It is still not deterministic, so run important cases more than once and check the judge against human labels.

## #12.1 Why does greedy decoding sometimes loop?

It always takes the top token. When a phrase makes the same phrase likely again, greedy picks it every time and cannot leave the cycle.

Sampling or a repetition penalty can break the loop.

## #12.2 When can top-p still let bad tokens through?

When the model is **unsure**, the probability is spread over many tokens. To reach the limit, top-p must include a long list, with some poor options. A high limit or a high temperature makes this worse.

## #45.1 How would you take a majority vote across several answers?

Call the model several times with the same input. Force a small set of answer options (structured output), then count them and take the most frequent one.

Decide in advance what a tie or a weak majority does, for example send it to a person or a stronger model. Free text cannot be counted directly. The cost grows with the number of calls.

## #45.2 Where would you enforce per-model settings?

In one central place: the API gateway or the client wrapper that all calls go through, with a configuration per model. It removes or changes unsupported parameters.

Then application code does not need to know each model's rules, and a model upgrade is one change.

## #42.1 How would you build the router?

Start simple: route by **task type** with fixed rules, because most requests come from a known feature. Use a small classifier only when the type does not tell the difficulty.

Escalate to more effort when a check fails or confidence is low. Validate the router with an eval set and log each routing choice.

## #42.2 How would you notice in production that the setting is no longer right?

Monitor per route: quality on a sample of real traffic, latency, cost, thinking tokens, cut-off answers and user complaints or retries.

Alert when they move, and run the eval again after a model change or a change in the traffic.

## #53.1 Why do checkable results help training?

Reinforcement learning needs a reward. When code can check a result (tests pass, the answer is correct), the reward is cheap, automatic and hard to argue with, at very large scale.

Without a check you need human or model judgments, which are slower, noisier and easier to game.

## #53.2 How would you choose an effort level for each type of request?

For each type, build a small eval, try several effort levels, and compare quality, latency and cost. Choose the lowest level that meets the quality bar. Check it again when the model changes.

## #13.1 When does prompt caching save money?

When many requests start with the **same long prefix** (system prompt, tools, documents) and arrive while the cache is still alive.

It does not help with short prompts, changing beginnings or rare traffic. Writing the cache can cost extra, so it needs enough reuse to pay back.

## #13.2 What happens if you change the start of the prompt?

The cache matches from the beginning. A change near the start breaks the match, so everything after it is processed again: higher cost and a longer wait for the first token.

That is why stable content goes first and changing content last.

## #24.1 How would you find out which phase is causing the delay?

Measure two numbers separately:

- **time to first token** (reading the prompt);
- **output speed**, or time per token (writing the answer).

Stream the response to see both. Then change the input length and the output length one at a time. Also check queueing time, which is not the model.

## #24.2 Why does RAG still matter with large windows?

Sending everything costs more and responds more slowly on every request, and quality drops with very long inputs.

Retrieval sends only the relevant text. It also handles collections larger than any window, gives citations and applies access control.

## #57.1 When does self-hosting pay off?

When volume is **high and steady** enough to keep the hardware busy, and an open model meets the quality bar. Compare the full cost, including engineers and operations, not only the GPUs.

It can also be required for data control, even when it is not cheaper.

## #57.2 What would you ask before sending sensitive data to an API?

- Is the data used for training?
- How long is it kept, and can we get zero retention?
- Where is it processed and stored?
- Who can access it, and which certifications and contract apply?

Also ask whether we need to send that data at all, or can remove it first.

## #9.1 How does your choice of model affect cost for Portuguese text?

Each model family has its own **tokenizer**. The same Portuguese text can give more or fewer tokens, usually more than English.

So the price per token is not enough. Count tokens on real Portuguese samples and compare the cost per task, together with quality.

## #9.2 Why does asking the model to spell a word help it count letters?

The model sees tokens, not letters. When it writes the word letter by letter, each letter becomes a separate token in the context, and then it can count what it sees.

For exact results, use code.

## #2.1 Why keep adding to the earlier information?

Adding (a residual connection) means each step only makes a change to what exists. Information from earlier layers is not lost, and the training signal can flow through many layers, so very deep models can be trained.

## #2.2 What would the model lose without attention?

The exchange of information **between tokens**. Each token would be processed alone, so the model could not use context: no link between "she" and "Maria", no following of instructions given earlier.

## #3.1 Why are keys and values separate?

They have different jobs. The key is used to decide **whether** a token is relevant. The value is **what** it passes on.

With two separate versions, the model can learn to be found by one property and deliver different information.

## #3.2 Why does attention get expensive with long text?

Each token is compared with all the earlier tokens, so the work grows roughly with the **square** of the length. The memory for the KV cache also grows with the length.

## #33.1 How would you build a router based on confidence, and how would you validate it?

Use a cheap model first and read its logprobs. If confidence is above a threshold, accept the answer. If not, send the case to a stronger model or to a person.

Validate on a labeled set: measure accuracy above and below the threshold and the share that is escalated. Choose the threshold from the cost of errors, and monitor it over time, because a model change moves the scores.

## #44.1 Which problem would show up first in monitoring?

Usually the ones with a hard limit: **cut-off outputs** (stop reason is the token limit, broken JSON) and **rate-limit errors** on tokens per minute. The higher cost appears in the usage and billing data.

Watch these per route right after the switch.

## #44.2 Why might the increase differ between English, Portuguese and code?

A tokenizer is built from training text, and it splits each kind of text differently. Languages, code, spaces and symbols get different numbers of common pieces.

So measure each kind of real traffic. Do not apply one average factor.

## #34.1 Why can fine-tuning on new facts encourage hallucination?

If the examples state facts that the model did not learn in pretraining, the model learns to **answer confidently even when it does not know**. It copies the form of the answer, not the knowledge.

Give facts through retrieval, and include examples that say "I don't know".

## #34.2 Why do checkable rewards help with reasoning?

The model can try many times, and code can check which attempts are correct. Reasoning steps that lead to correct results are reinforced.

The signal is cheap and reliable, so training can run at large scale without human judges.

## #54.1 How would you filter the generated examples?

- Automatic checks first: valid format, tests or rules that must pass.
- Remove duplicates and near-duplicates, and keep the variety balanced.
- Use a judge model for quality and a human review of a sample.
- Remove private or unsafe content, and keep test data out of the training data.

## #54.2 How would you know the student is good enough?

Set the quality bar before training. Compare the student and the teacher on a **held-out set of real examples**, including hard cases.

It is good enough when it meets the bar with the lower cost and latency that you wanted. Then monitor it in production.

## #5.1 What would the model learn if it could see the next token?

It would learn to **copy** it. The training score would look excellent, but the model would not learn to predict, so it would fail when it generates text, because the next token does not exist yet.

## #16.1 How would you measure whether it is actually making your service faster?

Compare with and without it on the **same real traffic and load**. Measure end-to-end latency, output speed and throughput, including the slow percentiles.

Also track the share of draft tokens that are accepted. If it is low, or the server is busy, the gain can disappear.
