
# LLM Fundamentals: AI Engineering Interview Study Guide

**⭐ = essential. Learn these 16 first.**

Each answer explains how it works and why it matters on the job, without the math. The number in parentheses is the one in your original list.

## ⭐ Study first (essential)

- [ ] ⭐ 1. In-context learning vs. fine-tuning (#17)
- [ ] ⭐ 2. Hallucination (#52)
- [ ] ⭐ 3. Editing facts in the model vs. RAG (#62)
- [ ] ⭐ 4. Evaluating long context (#39)
- [ ] ⭐ 5. "Lost in the middle" (#46)
- [ ] ⭐ 6. Temperature (#11)
- [ ] ⭐ 7. Greedy, top-k and top-p (#12)
- [ ] ⭐ 8. Models that ignore temperature (#45)
- [ ] ⭐ 9. Reasoning effort (#42)
- [ ] ⭐ 10. Reasoning models (#53)
- [ ] ⭐ 11. KV cache (#13)
- [ ] ⭐ 12. Slow prompts vs. slow generation (#24)
- [ ] ⭐ 13. Open vs. closed models (#57)
- [ ] ⭐ 14. Tokenization (#9)
- [ ] ⭐ 15. Inside a transformer block (#2)
- [ ] ⭐ 16. Self-attention (#3)

## Study next, if you have time

- [ ] 17. Logprobs (#33)
- [ ] 18. Migrating to a new tokenizer (#44)
- [ ] 19. The training pipeline (#34)
- [ ] 20. Distillation (#54)
- [ ] 21. Causal masking (#5)
- [ ] 22. Speculative decoding (#16)

---

## ⭐ Study first (essential)

### ⭐ 1. What is in-context learning, and how do you decide between it and fine-tuning? (#17)

In-context learning means the model does a task from what you put in the prompt (instructions and examples). Its weights don't change.

**Use the prompt when** the task is easy to describe, changes often, has low volume, or you are still iterating. You can change it in minutes.

**Fine-tune when** the task is stable and high-volume, you need a smaller or faster model, you have thousands of good examples, or the behavior is hard to describe (a tone, a house style, a special format).

Examples in a prompt mostly show the model the expected format, the possible answers and the kind of input. So a few varied examples beat many near-identical ones.

```mermaid
flowchart TD
    S["New task"] --> A{"Can you describe it in a prompt?"}
    A -->|No| FT["Fine-tune"]
    A -->|Yes| B{"Stable and high volume, with good data?"}
    B -->|No| P["Prompt with a few varied examples"]
    B -->|Yes| FT
```

**Follow-ups:** How would you choose few-shot examples? When have you seen prompting fail where fine-tuning worked?

### ⭐ 2. What are the root causes of hallucination, and what actually mitigates it? (#52)

**Causes**

- The model is trained to produce plausible text, not to check truth. A wrong answer can sound exactly like a right one.
- Guessing has often been rewarded more than saying "I don't know".
- Its knowledge is compressed, has no sources and stops at a cutoff date, so it can mix facts together.
- Once it invents something, it tends to stay consistent with the invention.

**Mitigations, roughly from most to least useful**

1. **Grounding (RAG with citations):** give it the source text and require answers based on it.
2. **Tools:** let search, code or a calculator do the error-prone work.
3. **Permission to abstain:** ask for "I don't know", and score confident errors as worse than abstaining.
4. **Verification:** a second pass checks claims against the sources.
5. **Product design:** show sources and keep a human involved where errors are costly.

Nothing removes hallucination completely. You reduce how often it happens and how much damage it does.

**Follow-ups:** How would you evaluate hallucination in a RAG product? When is made-up content actually wanted?

### ⭐ 3. A stakeholder wants to "just edit the fact into the model" instead of keeping a RAG pipeline. What do you say? (#62)

Model editing is real research, but I would not build a product on it.

- **Consequences don't update.** You change one fact, but related questions still get the old answer.
- **Repeated edits damage the model** and can disturb unrelated facts.
- **Demos mislead.** An edit that works with the exact test sentence often fails when you rephrase it.
- **Operations are poor.** There is no clear audit trail or easy rollback.

Use retrieval or tool calls instead: facts update instantly, you can cite sources, separate each customer's data and delete it when required. If the goal is to change style or behavior rather than facts, fine-tune.

The stakeholder usually imagines the model as a database. Correcting that idea is most of the conversation.

**Follow-ups:** When would fine-tuning beat retrieval for factual content? What would change your mind about model editing?

### ⭐ 4. A vendor advertises 1M context with perfect needle-in-a-haystack results. What has that proven? (#39)

Only that the model can find one distinctive sentence in unrelated text. That is close to the easiest long-context task.

It does not test:

- combining facts from different places;
- counting or summarizing every mention;
- handling similar or contradictory passages;
- saying "that isn't in the document";
- reasoning about what it found.

**What I would do:** test with our own documents at real sizes, with multi-fact questions, confusing near-duplicates and unanswerable questions. Increase the length until quality drops below our bar. That point is the **effective context**.

A long context also costs more and responds more slowly, so good retrieval often gives a better answer for less.

**Follow-ups:** How would you create confusing passages from a customer's documents? Why measure wrong answers to unanswerable questions separately?

### ⭐ 5. What is "lost in the middle"? (#46)

Models tend to use information better when it is at the **beginning or end** of the context than in the middle. The effect has shrunk in newer models but has not disappeared.

So accepting a long input does not mean using all of it reliably.

**In practice**

- Put instructions and critical material at the start or end.
- Repeat key rules near the end of long agent sessions.
- Summarize old history instead of letting it grow.
- Retrieve only the relevant passages.
- Measure it on your own workload.

**Follow-ups:** How would you test usable context length? Why are needle-in-a-haystack results optimistic?

### ⭐ 6. What does the temperature parameter actually do? (#11)

The model gives each possible next token a chance of being picked. Temperature changes how much the favorites dominate.

- **Low:** it almost always picks the top choice. Good for extraction, classification, structured output and code.
- **High:** less likely tokens get picked more often. Good for brainstorming and creative writing, with more errors.

It never changes the ranking of the options, only the gap between them.

Temperature zero does **not** guarantee identical answers. Also, some newer APIs reject or ignore this setting (see question 8).

**Follow-ups:** Why can temperature zero still give different outputs? What setting would you use for an LLM acting as a judge?

### ⭐ 7. Compare greedy decoding, top-k and top-p sampling. (#12)

These are ways of choosing the next token.

- **Greedy:** always take the most likely one. Predictable, but can sound bland or repeat itself.
- **Top-k:** choose among a fixed number of the best options. The number stays the same whether the model is sure or unsure.
- **Top-p:** choose among the best options until their combined chance reaches a limit. When the model is sure, few options remain; when unsure, more remain.

Top-k and top-p both cut off very unlikely tokens, because one bad choice can derail the rest of the answer. Top-p is the common default.

**Follow-ups:** Why does greedy decoding sometimes loop? When can top-p still let bad tokens through?

### ⭐ 8. Some frontier models reject or ignore temperature and top_p. How do you get consistency and variety? (#45)

- **Same input, same answer:** cache the response. This is the only real guarantee.
- **Consistent behavior:** use structured outputs, fixed answer options and clear decision rules.
- **Variety:** ask for several distinct options in one call and say how they must differ, or vary the prompt.
- **Reliable evals:** fix the model version, run each case several times, and compare systems on the same cases.
- **Need the settings anyway:** use a model that supports them, such as a self-hosted open-weight one.

Also remove unsupported settings in your API gateway, per model, so an old configuration doesn't cause errors after an upgrade.

**Follow-ups:** How would you take a majority vote across several answers? Where would you enforce per-model settings?

### ⭐ 9. How do you tune reasoning effort, and what goes wrong? (#42)

Treat it as a balance between quality, cost and response time. More thinking helps at first, then stops helping, and can even make easy tasks worse.

1. Build an eval for each task.
2. Try several effort levels.
3. Compare quality, speed and cost.
4. Pick the lowest level that meets your quality bar.

Route easy requests (classification, extraction, formatting) to low or no thinking, and hard ones to high. Some models cannot turn thinking off, so the fast route may need a different model.

**Watch for:** overthinking, hard token limits that cut off answers, a surprising bill (thinking is charged as output), and code that depends on reading the model's reasoning, which providers may hide or change.

**Follow-ups:** How would you build the router? How would you notice in production that the setting is no longer right?

### ⭐ 10. What are reasoning models, and when would you use one? (#53)

They are models further trained to work through a problem before answering. The training rewards them when a result can be checked, such as code passing its tests or a correct answer to a problem.

The key idea: you can spend more effort on each request, depending on its difficulty.

**Use one for** hard debugging, multi-step analysis, planning in agents, and cases where being right matters more than being fast.

**Don't use one for** extraction, classification, summaries, formatting, or cheap high-volume and time-sensitive paths.

In production, send most traffic to a fast option and reserve reasoning for requests that need it.

**Follow-ups:** Why do checkable results help training? How would you choose an effort level for each type of request?

### ⭐ 11. What is the KV cache, and why does it make generation fast? (#13)

The model writes one token at a time, and each new token needs information about all the earlier ones. The KV cache stores that information so it isn't recomputed at every step.

There are two phases:

- **Prefill:** reads the whole prompt. It determines how long you wait for the first token.
- **Decode:** writes the answer token by token. It determines how fast the text appears.

The tradeoff is **GPU memory**: the cache grows with context length and with the number of simultaneous users. That is why long conversations are expensive to serve.

**Prompt caching** reuses the work for a repeated beginning, such as a system prompt. Put stable content first and changing content last.

**Follow-ups:** When does prompt caching save money? What happens if you change the start of the prompt?

### ⭐ 12. Long inputs make models slow. Where does that show up: reading the prompt or writing the answer? (#24)

**Both, in different ways.**

- **Reading the prompt:** each token is compared with the earlier ones, so work grows much faster than the text. A prompt twice as long can take much more than twice the attention work. You feel it as a longer wait for the first token.
- **Writing the answer:** each step must read the growing cache from memory. You feel it as slower output and fewer simultaneous users.

**What helps:** send less context, retrieve only what's relevant, summarize history, use prompt caching and stream the response. A large context window doesn't mean you should fill it.

**Follow-ups:** How would you find out which phase is causing the delay? Why does RAG still matter with large windows?

### ⭐ 13. Open-weight vs. closed models: how do you choose? (#57)

| Question         | Closed (API)                                  | Open-weight (self-hosted)             |
| ---------------- | --------------------------------------------- | ------------------------------------- |
| Hardest tasks    | Usually stronger                              | Often good enough for routine work    |
| Setup            | Minimal                                       | You run the servers                   |
| Cost             | Pay per use; good for low or irregular volume | Can be cheaper at high, steady volume |
| Data and control | Depends on the provider's terms               | Stays in your infrastructure          |
| Changes          | Models can be retired or repriced             | You keep the version you chose        |
| Responsibility   | Shared with the provider                      | Safety and incidents are yours        |

Many teams combine them: a strong closed model for hard cases and a cheap or open one for high volume. Keep the model easy to swap, check the license, and decide with evals on your own tasks.

**Follow-ups:** When does self-hosting pay off? What would you ask before sending sensitive data to an API?

### ⭐ 14. Why do LLMs split text into subword tokens? (#9)

- **Whole words** can't cover new names, typos, code identifiers and every language.
- **Single characters** cover everything but make text very long and slow to process.
- **Subwords** are the middle ground: common words are one token, rare words are split into pieces.

**Why it matters at work**

- Cost and context limits are counted in tokens, not words.
- Some languages use more tokens than English for the same content.
- The model doesn't see individual letters, which explains mistakes in counting letters or reversing text. Do exact text operations in code.

**Follow-ups:** How does your choice of model affect cost for Portuguese text? Why does asking the model to spell a word help it count letters?

### ⭐ 15. What happens inside a transformer decoder block? (#2)

A model is many identical blocks stacked. Each block has two main steps:

1. **Attention:** each token gathers information from earlier tokens.
2. **Feed-forward network:** each token's information is processed on its own.

Each step **adds** its result to what was already there instead of replacing it. This preserves information and makes very deep models trainable. Normalization keeps the values stable.

Short version: **attention moves information between tokens; the feed-forward network processes it.**

```mermaid
flowchart LR
    I["Input"] --> A["Attention: look at earlier tokens"]
    A --> F["Feed-forward: process each token"]
    F --> O["Next block"]
```

**Follow-ups:** Why keep adding to the earlier information? What would the model lose without attention?

### ⭐ 16. Explain self-attention. What are Q, K and V? (#3)

Self-attention lets each token decide which earlier tokens are relevant to it.

Each token gets three versions of itself:

- **Query:** what am I looking for?
- **Key:** what can others find me by?
- **Value:** what information do I pass on?

A token compares its query with the keys, gives more weight to the best matches, and combines their values.

Example: in "Maria dropped the glass because **she** was distracted", the word "she" can pull information from "Maria".

These weights are worked out fresh for every input, so the same model handles different relationships in different sentences. In text generation, a token cannot look at future tokens.

**Follow-ups:** Why are keys and values separate? Why does attention get expensive with long text?

---

## Study next, if you have time

### 17. What are logprobs, and what are they useful for? (#33)

They are a score of how likely the model considered each token it produced, sometimes with the alternatives it almost chose.

**Uses:** confidence scores in classification, sending uncertain cases to a person or a stronger model, flagging doubtful names or numbers, and debugging odd outputs.

**Limits:** high confidence does not mean correct. Test thresholds on your own data. Not every API provides them.

**Follow-ups:** How would you build a router based on confidence, and how would you validate it?

### 18. A new model produces about 30% more tokens for the same text. What breaks? (#44)

- Output limits now cut answers or JSON off.
- Less history and fewer documents fit in the context.
- Cost per task rises.
- You reach tokens-per-minute limits sooner.
- Responses can take longer.
- Local token counting may be wrong.

**How to catch it:** replay real traffic on both models and compare token usage per route, not only quality. Then adjust your limits, ideally from one configuration per model.

**Follow-ups:** Which problem would show up first in monitoring? Why might the increase differ between English, Portuguese and code?

### 19. Describe the modern LLM training pipeline. (#34)

1. **Pretraining:** learns to predict text from a huge amount of data. This builds most of its knowledge.
2. **Mid-training:** continues on selected data, such as code or long documents.
3. **Supervised fine-tuning:** learns from example prompts and good answers, including how to follow instructions.
4. **Reinforcement learning:** is rewarded for preferred or verifiably correct results.

A pretrained model mostly continues text. The later stages turn it into a useful assistant. Fine-tuning is better at shaping behavior than at adding new facts.

**Follow-ups:** Why can fine-tuning on new facts encourage hallucination? Why do checkable rewards help with reasoning?

### 20. What is distillation? (#54)

A small "student" model learns to imitate a large "teacher" model. Usually the teacher generates many examples and the student is fine-tuned on them.

**Benefit:** a cheaper, faster model for a specific need.

**Limits:** the student can inherit the teacher's mistakes, the data must be filtered, and many API terms forbid using outputs to train competing models. Check before you do it.

**Follow-ups:** How would you filter the generated examples? How would you know the student is good enough?

### 21. What is causal masking, and why is it needed? (#5)

It stops each token from looking at the tokens that come after it. The model writes left to right, so during training it must not see the answer it is supposed to predict.

It still learns from every position of a text at once, which makes training efficient.

Padding masks are different: they tell the model to ignore filler added so that several inputs have the same length.

**Follow-ups:** What would the model learn if it could see the next token?

### 22. Explain speculative decoding. Why doesn't it change the quality of the output? (#16)

A small, fast model drafts several tokens. The large model checks them all at once, keeps those it accepts, and replaces the first rejected one.

The acceptance rule is designed so the results behave as if the large model had written them alone. It saves time because checking several tokens together costs little more than producing one.

It helps less when the draft model is often wrong or the server is already very busy.

**Follow-ups:** How would you measure whether it is actually making your service faster?
