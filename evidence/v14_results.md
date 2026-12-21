# Study 14 · How can a visitor verify an answer?

[Live spatial checks](https://vahidmonfared.github.io/fourth-core-live/#agent-audit) · [Interactive scorecard](https://vahidmonfared.github.io/fourth-core-live/v13.html#agent-metrics) · [Presentation figure](v14_evidence.pdf) · [فارسی](v14_fa.md)

**Retain the previous reader. Upgrade the agent's selection and evidence checks.** The browser answers questions about a bounded, published study. The reader experiment asks a different question about the interpretation of research abstracts. No clinical advice, human validation, AGI or world record is claimed.

## What earns a point?

Score = completed tasks ÷ all attempted tasks. For a supported request every required field must pass. An unsupported request earns credit only for an appropriate refusal. The design adapts the outcome-based principle in [τ-bench](https://arxiv.org/abs/2406.12045) and the tool-selection focus of [Berkeley's function calling benchmark](https://gorilla.cs.berkeley.edu/leaderboard.html). These are locally authored tests of this application, not submissions to either benchmark.

| Frozen program and panel | Previous | Updated | Interpretation |
|---|---:|---:|---|
| Spatial agent, standard, 60 new English questions | 53 | 55 | 91.7%, Wilson 95% interval 81.9–96.4%. Two gains, zero losses, exact p = 0.50 |
| Same prompts in guarded mode | 50 | 53 | 88.3%. Alternative policy on the same cases |
| Bilingual results guide, all 120 acceptance tasks | 96 | 116 | Common routing criteria. Updated answers additionally pass the numeric contract |
| Same guide without two repeated prompts | 94/118 | 114/118 | 96.6% vs 79.7%. 23 gains, 3 losses, two-sided exact p = 0.000088 |

The previous results guide has no structured numeric payload. The paired test therefore compares intent, peer if applicable, source file and presence of an answer, including expected refusals. The updated guide must also verify structured values against a separate answer key before receiving the stricter score. The old and new routing endpoints have the same denominator. The new routing and strict totals coincide. The two-sided test treats the examples as independent. Similar prompts, especially within a single topic, can narrow nominal intervals and inflate apparent significance. The comparison is local and exploratory.

**Protocol.** Separate AI assistants authored questions from a task specification without reading the application, previous panels or source files. They knew which intents were supported. They saw no target scores or answer values. The router receives the text and seven public aggregate tables, never the evaluation label or grading key. The question panels are balanced by design. They do not represent a clinical workload or a human study. The correct numbers are intentionally available in the research tables. This is a test of finding and reporting evidence, not memorization or closed-book medical reasoning.

On first exposure, three earlier versions completed 109, 107 and 113 of 120 tasks on different panels. Their failures informed revisions. The production release replays all 360 successfully. Those are regressions. We froze the final code before commissioning the fourth panel and made no changes to the answering logic after testing. The final set scored 116/120. An additional [normalized wording check](v14_unique.json) detected two previously used Persian prompts. Removing both leaves 58/60 English and 56/58 Persian successes, with a descriptive overall Wilson interval of 91.6–98.7%. Similar meanings can remain.

| Outcome on the 118 remaining tasks | Count |
|---|---:|
| Supported, exact tool, peer, source and values | 94/98 |
| Supported, unnecessarily declined | 4/98 |
| Unsupported, correctly declined | 20/20 |
| Incorrect route or values among substantive answers | 0/94 |

Four misses concerned the maybe label, the published target, deletion stability and rounding. Observing no incorrect issued payload in 94 answers still permits an error rate of roughly 3.9% at the upper end of a two-sided Wilson interval. It says nothing about untested prompts or unrestricted prose. Three deterministic runs of the same fixed questions produced identical records. They do not count as three independent samples. The [guide protocol](v14_router.md) also covers 15 deliberately corrupted evidence tests and 12 additional foreign-dataset checks. None earned an unsupported numerical response in that regression set.

## How to demonstrate this

1. Open [the spatial agent](https://vahidmonfared.github.io/fourth-core-live/#agent-audit). Choose **Run agent checks**. Inspect the expected and actual answer, visible inputs, review decisions and the downloadable report. The 24 prompts shown are development cases.
2. In the workspace ask “Audit P99, hold out 1_A.” An invalid selection must stop before analysis. A previous implementation could silently use the menu selection. Keep the review unapproved to demonstrate the hidden map boundary.
3. In [the results guide](https://vahidmonfared.github.io/fourth-core-live/v13.html#ask-results) enter “How many BioDecision calls did V13 save?” Open the linked evidence. Ask for an unsupported dataset next. The guide checks aggregate identities and source agreement before issuing a value.

The [spatial checks](v14_audit.md) cover the exact output, patient, pair, core, tool choice, independent coordinate calculation and review state. The 60-item development panel improved from 54/60 on first use to 60/60 on replay. The new 60-item challenge gave 10/12 forecasts, 12/12 background checks, 9/12 link-count requests, 12/12 refusals and 12/12 invalid selections in standard mode. Two valid forecast requests and one count request were refused. Two count requests were routed to a general audit. Simulated review tests cannot establish human oversight or clinical safety. The public worker tests the deterministic pipeline with optional SmolLM2 off. Public research files are accessible to visitors. The holdout gate is a workflow control, not access control for confidential data.

## What improved technically?

The browser binds the requested patient, pair and held-out core as a single selection. Selection ambiguity stops the request. The guide checks dataset and request scope, maps phrase combinations to an operation, reconstructs numeric identities from archived tables, and refuses when the evidence is missing or inconsistent. The UI links the underlying data. Separate sentinels intentionally damage evidence, simulate an early read and append an unsupported numerical statement in development tests. The replay detects these failures. This is a deterministic tool orchestrator. No cloud API, new fine-tuning, general-purpose generative model or external LLM judge is required for these checks.

On this machine a warmed Node CPU replay across 21 paired batches of 120 requests measured median 35.3 µs for the previous guide and 187.4 µs after the extra checks. The new p95 was 393.9 µs. It is slower, with the in-process p95 below 0.4 ms in this run. Timing excludes downloads, browser rendering and GPU inference. Other activity can affect it. See [the receipt](v14_latency_blind.json). No CPU or cloud energy was measured here.

## When more evidence hurts

The [PubMedQA task](https://pubmedqa.github.io/) requires yes, no or maybe given the evidence. Inspired by [ERASER](https://aclanthology.org/2020.acl-main.408/), the [four-view experiment](v14_views.md) isolates the most relevant passage, removes it, tests a competing passage, and reads all eligible results under a matched header. New regularized heads use up to 65 features. We selected them using 500 development examples, 5 × 5 stratified folds and seven regularization values. We sealed the [predictions](v14_seal.json) before grading. The 500 test questions have informed earlier studies. This is an exploratory reuse of the test set.

![Three comparisons from the reliability audit](v14_evidence.png)

| Policy | Correct / 500 | Maybe hits / 55 | Predicted maybe | Macro F1 |
|---|---:|---:|---:|---:|
| V13 secondary memory, retained | 412 | 9 | 17 | 0.6605 |
| V14 compact | 409 | 8 | 16 | 0.6486 |
| V14 conditional | 408 | 8 | 16 | 0.6470 |
| V14 four views | 406 | 8 | 16 | 0.6441 |
| Compact sensitivity threshold | 383 | 19 | 80 | 0.6541 |

The intervention fit moved development cross-validation from 433 to 437 correct but lost six previously correct test decisions and recovered none. The development threshold targeting at least half the maybe labels found only 19/55 even in the best observed sensitivity arm. We retained 412/500 (82.4%, Wilson interval 78.8–85.5%) as the prior secondary result. The prior primary rule scored 405/500. None of this changes the original study endpoints.

Among 482 cases with a competing passage, the original reader erred in 39/166 (23.5%) when the anchor and alternative predicted different labels and 47/316 (14.9%) when they agreed. The other 18 cases had insufficient distinct spans. The association is observational. Replacing the original answers based on instability did not work. At 100 review slots the conditional queue caught 38/88 baseline errors, versus 37 for the original margin and 32 for the four-view score. A previous bagged-confidence queue caught 39. A post hoc probability blend projected onto the original winner's region preserved all decisions but flagged only 38 and slightly worsened log loss from 0.55392 to 0.55470. We retained the previous estimate. No reviewer corrections enter these scores.

**Incremental GPU cost.** The local RTX 3060 laptop ran 2,000 development and 2,000 test reads. Processing windows used 7.23 and 10.03 Wh of GPU board energy respectively. The test window took 723 seconds, including 516 seconds of cooling pauses. Peak sampled GPU temperature was 79 °C and peak allocated tensors about 2,059 MiB. These measurements exclude earlier model passes and other laptop components. The separate [V13 paired crossover](v13_crossover.md) on 100 cases measured 65.45% less GPU request energy and 65.61% less request time for a conditional BioDecision gate versus three full reads. The extra V14 reads did not produce those savings.

**External comparison.** The exploratory 406/500 arm exceeded nine of the ten [archived peers](v14_grade.json) numerically. Only GPT-OSS 20B and DeepSeek V4 Pro had lower scores with Holm-adjusted p below 0.05 across those ten accuracy comparisons. The prior [412/500 control](v13_matched.md) was four answers ahead of Qwen 3.7 Plus, without a significant difference. The [GPT-4 Medprompt value](https://pubmedqa.github.io/) of 82.0% and the [Medmarks Claude Opus 5.5 high value](https://sophont.med/blog/medmarks-fall-2026/) of 87.2% come from different protocols. We made no live calls to either. Surpassing 87.2% on 500 questions would require 437 correct, 25 more than the retained control. No global superiority is established.

[Raw aggregate metrics](v14_grade.json) · [Forecast policy](v14_policy.md) · [Confidence repair](v14_preserve.json) · [Independent agent panel](v14_eval_audit-blind.json) · [Case challenge](v14_spatial_new.json)
