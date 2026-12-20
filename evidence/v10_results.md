# Which answers deserve a second look?

**Research question.** Can a change in how we read an abstract improve a local reader, reveal errors worth reviewing, or save GPU work without changing the predicted class? The [review simulator](https://vahidmonfared.github.io/fourth-core-live/v10.html) uses aggregate records. The [spatial agent](https://vahidmonfared.github.io/fourth-core-live/#question) has its own routing and tool tests. A score here measures agreement with a PubMedQA label.

## What was fixed

We used all 500 official [PubMedQA reasoning-required questions](https://aclanthology.org/D19-1259/), with each conclusion withheld. The reference classes are yes (276), no (169) and maybe (55). Every question counts for the primary target of 450 correct. The question and evidence were separated from the answer key and document identifiers. The original test set has been evaluated before. The new models and diagnostics are follow-up experiments on a familiar test set. Their test grades never enter the inference path.

The specialists use [Fiorillo](https://huggingface.co/johanneli/fiorillo-v0.5) on a [Qwen3-4B base](https://huggingface.co/Qwen/Qwen3-4B-Base) and [BioGPT-Large-PubMedQA](https://huggingface.co/microsoft/BioGPT-Large-PubMedQA). We kept the externally trained weights fixed and fitted two local decision layers on the 500 non-test examples. A 12-feature logistic classifier used 270 cross-validation fits. The constrained combination used 450. The folds reuse development items, and the upstream models may have been trained on them. We saved prediction vectors and sealed them before grading. [Study design](v10_plan.md) · [Prior study](v9_pair.md) · [Implementation](v9_results.md)

## Full coverage

The V9 cost-sensitive rule remains our preferred full-coverage demonstration. The main V10 experiment got **403/500 (80.6%, Wilson 95% interval 76.9–83.8%)**. Replacing the original single view with a weighted average changed two final answers. One correct answer became wrong, and the other change was between wrong answers. The nominal paired exact p-value against the discount rule is 1.0. The new rule provides no evidence of improved accuracy.

| Rule | Correct / 500 | Macro F1 | Correct / predicted “maybe” | Fixed / lost vs V9 discount |
|---|---:|---:|---:|---:|
| V9 discount | 404 | 0.590 | 2 / 3 | 0 / 0 |
| V9 discount, maybe ×3 | 404 | 0.659 | 11 / 26 | 9 / 9 |
| V10 pooled, main | 403 | 0.578 | 1 / 2 | 0 / 1 |
| Pooled, maybe ×3 | 404 | 0.653 | 10 / 25 | 8 / 8 |
| Pooled without BioGPT | 395 | 0.565 | 1 / 2 | 11 / 20 |
| Pooled without Q | 402 | 0.577 | 1 / 2 | 1 / 3 |
| Geometric anchor | 403 | 0.578 | 1 / 2 | 0 / 1 |
| Development weights | 401 | 0.647 | 10 / 26 | 12 / 15 |
| Development weights, maybe ×3 | 370 | 0.642 | 23 / 96 | 21 / 55 |

The 55 inconclusive reference answers are included in every row. Tripling the weight for “maybe” in the fitted model found 23 but created 73 false calls. The more balanced V9 cost-sensitive rule still missed 44/55 inconclusive references. The five-view combination used one full view at half weight, and a heading-free and a results-focused view at a quarter each. It multiplied each component by the square root of the BioGPT score and divided by the fourth root of the question-only score. [All five-input results](v10_pool.json) · [Earlier cost change](v9_uncertain.md)

### Why changing class weights cannot close this gap

A [retrospective upper-bound calculation](v10_ceiling.md) allowed every possible nonnegative class-weight ratio held constant across the 500 questions. It even credited reference-favorable ties and relaxed rounding in favor of the reference. The resulting bounds are **408/500** for the discount scores, **409/500** for the pooled scores and **402/500** for the 2-to-1-to-1 weighted three-view scores. None reaches 450. These are limits on this family of reweightings using the reference labels. They were never used as predictions. A different score function, more independent evidence or a question-specific policy is outside this argument. [Bound calculations](v10_ceiling.json)

### Did three more votes help?

In one later exploratory test we used archived votes from Qwen 3B, Qwen 7B and Llama 8B. The baseline was the V9 threefold-cost rule. We centered the nine one-hot indicators within six development groups defined by the baseline winner and a 0.80 confidence cutoff. Within each training fold we fit a matrix of residual corrections to the existing log scores without a free intercept. Cross-validation on 500 development examples selected the strongest shrinkage among nine choices after another 450 fits. One development group contained a single case. All 500 test winners stayed identical. Log loss moved from 0.609688 to 0.609704. The extra readers give no demonstrated benefit for this correction. [Exploratory correction](v10_residual.json)

## Evidence sensitivity

![View comparisons and uncertainty](v10_views.png)

Removing the section names changed 5/500 top choices, with 2 gains and 1 regression. The ten-bin expected calibration error changed from 0.0470 to 0.0221. The average was closer to the observed accuracy within these bins. The overall accuracy change was one question. Focusing on results actually shortened 488 abstracts and changed 28 choices, with 7 gains and 14 losses. In the other 12 cases the complete input was retained. No test input was clipped. The 768-token limit clipped one development input under the full and heading-free presentations.

The fitted classifier had 85.4% development accuracy across folds and 78.0% test accuracy. It detected 7/55 inconclusive answers but also marked 19 definite answers as inconclusive. [Full view measures](v9_full.json) · [Print figure](v10_views.pdf)

## Agreement can miss most errors

All three presentations of the same specialist returned the same top class in 469 cases. The original V9 question-discount combination still missed **81 of those 469**. Of those 81 misses, 46 had combined scores of at least 0.80. Only 15/96 two-model errors were in the 31 cases with a change in top choice. Changed choices concentrate errors (15/31 versus 81/469) but miss most errors in absolute numbers.

A different control starts with the single full view at a threshold of 0.80. It kept 292 items and missed 27. Adding a requirement that both other top labels agree kept 290 and missed the very same 27. Both extra referrals were correct. These are correlated presentations of one model.

## A finite review budget

Rank the original 404-correct V9 answers for review using only model scores. Lock the queue, then count the errors using the reference key. These numbers do not credit a reviewer with any corrections. The primary score is entropy of the equal-weight average of the three probability vectors. The control uses low confidence in the V9 discount output. “Maybe” ranks the V9 probability for the inconclusive class. Dispersion is the average KL divergence from each reading to the mean. The last rule puts changed winners first, then sorts by low V9 confidence.

| Items reviewed | Entropy | Low confidence | “Maybe” | Dispersion | Changed first | Correct if every entropy referral were resolved perfectly |
|---:|---:|---:|---:|---:|---:|---:|
| 25 | 14 | 17 | 13 | 8 | 13 | 418 |
| 50 | 22 | 23 | 22 | 14 | 28 | 426 |
| 100 | 39 | 39 | 42 | 29 | 41 | 443 |
| 150 | 57 | 56 | 56 | 40 | 54 | 461 |

At 100 reviews the primary strategy tied its control at 39 errors despite sharing only 59 referrals. A random sample of 100 has expected yield of 19.2 errors. Even perfect correction of the 42 errors in the most productive observed queue of 100 would produce 446/500. With 150 entropy referrals, 311 correct answers would remain untouched. A reviewer would have to deliver 139/150 correct to reach 450 overall. These are counterfactual requirements. No human review took place. [All 20 queues](v10_triage.json)

## Selective accuracy and transfer

The [cutoff study](v10_risk.md) assigns equal weight to all three presentations. This differs from the 2-to-1-to-1 weighting in the pooled model. The conservative development policy selected 0.70. Its lower confidence bound on development did not carry over to the test. The 0.80 reference was fixed beforehand.

| Cohort and cutoff | Correct / kept | Accuracy on kept | Coverage | Deferred |
|---|---:|---:|---:|---:|
| Development, 0.70 | 367 / 388 | 94.6% | 77.6% | 112 |
| Test, 0.70 | 317 / 365 | 86.8% | 73.0% | 135 |
| Test, 0.80 | 252 / 276 | 91.3% | 55.2% | 224 |
| Test, no cutoff | 400 / 500 | 80.0% | 100% | 0 |

**17 of 24 errors** among the 276 answers retained at 0.80 were definite answers to inconclusive questions. Every one of the 17 retained “maybe” reference cases was wrong. The one-sided 95% lower accuracy bound among retained items is 88.0%. In an exploratory two-fold reanalysis, neither fold could select a cutoff under the simultaneous lower-bound requirement. The point estimate offers no 90% reliability guarantee. [Policy measurements](v10_risk.json)

## Conditional computation on a 6 GiB laptop

The full V10 main rule uses three shared inputs and two follow-up readings. The [stopping test](v10_skip.md) brackets the winning score and its rivals after each view. If even the strongest possible remaining vote cannot change the winner, we skip it. The weights and probabilities are unchanged. This proves a statement about the final label for fixed views. Other tasks, such as returning the probability vector or ranking cases by entropy, require all inputs.

In the [exact replay](v10_skip.json), 354 questions stopped after the shared inputs, 82 needed one more reading and 64 needed both. We skipped 790 of 1,000 follow-up evaluations. That cut the total count by 31.6%, from 2,500 to 1,710. All 500 labels matched the full five-input rule, which got 403 correct. In a secondary replay the threefold-cost version preserved 404 correct with 1,860 evaluations. This second rule has no measured conditional GPU cost.

The order matters. Reading the full context, results and then the version without headings used 278,080 unpadded context-view tokens. Results first, then full context, then no headings used 256,055 tokens but required 105 additional item evaluations. Minimizing the count of calls and minimizing input size gave different answers. The GPU test used the originally specified order, full context first.

### Measured GPU follow-up

| Scope | Item evaluations, all → conditional | Elapsed seconds | GPU board Wh |
|---|---:|---:|---:|
| Two additional readings | 1,000 → 210 | 485.75 → 167.33 | 7.349 → 2.177 |
| All inputs, three shared | 2,500 → 1,710 | 1,262.63 → 944.22 | 16.793 → 11.621 |

The **combined** measured windows used **30.8% less board energy and 25.2% less time** than running all five inputs on every item. For the **two follow-up readings alone**, the corresponding reductions were 70.4% and 65.6%. This is an optimization of the five-input method. The simpler three-pass V9 rule used 9.444 Wh on AC, got one more answer right and remains the practical option when additional views are unnecessary.

**500/500 final labels matched.** Rebatching did change a top choice in one of the 146 results-focused intermediate reads. Only 102/146 results-focused vectors and 35/64 heading-free vectors were exactly equal, with maximum component differences of 0.0123 and 0.0110 respectively. All 64 heading-free top choices were unchanged. The separately measured result is empirical. The exact mathematical guarantee for fixed view scores does not automatically extend to changed computations.

![Conditional GPU workload and label comparison](v10_efficiency.png)

The totals sum the inference windows. Both strategies share the same three AC measurements. The two follow-ups were physically measured in separate runs with different starting temperatures and cooling histories. They do not form a randomized timing study. The point estimates include pauses inside the recorded inference windows. They omit CPU routing, tokenization and separate BioGPT loading. GPU board Wh includes background board activity. It excludes other laptop components. [GPU execution](v10_active.json) · [Print figure](v10_efficiency.pdf)

## Numerical reproducibility

We repeated the original full, question-only and BioGPT passes on AC power. All **1,500 probability vectors** were exactly equal at the stored precision. These are three passes over the same 500 items. This checks the same machine, artifact versions and batch composition.

| Input, 500 items each | Battery seconds | AC seconds | Battery Wh | AC Wh | Peak AC tensor allocation |
|---|---:|---:|---:|---:|---:|
| Fiorillo, full | 270.0 | 499.6 | 2.894 | 6.325 | 1,932 MiB |
| Fiorillo, question only | 72.1 | 120.7 | 0.730 | 1.370 | 1,032 MiB |
| BioGPT | 59.6 | 156.6 | 0.651 | 1.749 | 3,147 MiB |
| Three windows | 401.7 | 776.9 | 4.275 | 9.444 | — |

AC runs included 584.1 seconds of cooling pauses versus none recorded in the battery windows. Peak AC temperature was 79 °C. The two series were collected at different times. These observations cannot isolate the effect of plugging in the charger. [Power measurements](v10_timing.json)

A separate [BioGPT diagnostic](v10_bio.md) checked all 12 token positions on the expected answer path against the full vocabulary. All 500 paths matched the local constrained answers with a positive margin above 0.001. Allowing even one correction from the tokenizer difference would yield at most 380 correct under this audit. These two factors do not explain the distance from the local 379/500 to [81.0% in the BioGPT paper](https://arxiv.org/pdf/2210.10341#page=10). The cause of the remaining gap is unresolved.

## Comparisons and next evidence

The [published GPT-4 zero-shot result](https://arxiv.org/pdf/2303.13375#page=10) is 75.2%. [GPT-4 with Medprompt](https://arxiv.org/pdf/2311.16452#page=12) reached 82.0%. The [dataset leaderboard](https://pubmedqa.github.io/) lists the latter and dates its last update to April 2024. It cannot settle a current global ranking. The older 404/500 local result is 5.6 percentage points above the former and 1.2 below the latter. Training exposure, examples, voting and computational budgets differ. We have no paired GPT-4 outputs, matched cloud timings or cloud energy readings.

[Singhal and colleagues](https://pmc.ncbi.nlm.nih.gov/articles/PMC11922739/) describe the limitations of a small test set and concern about reference noise. We did not relabel a single item. A failure here means disagreement with the supplied answer. It does not establish fabrication, clinical error or correctness of the underlying study. Future validation should freeze the system and obtain a genuinely independent set with blinded adjudication of inconclusive evidence. The earlier [external checks](v9_results.md) cover separate tasks. The new five-input rule still needs an external replication.
