# Fourth Core 11 | What would it take to reach 85%?

**The local PubMedQA score remains 404/500 (80.8%).** The new primary model got 401/500 (80.2%). We retain the earlier cost-sensitive policy. The main result is a limit on what routing can achieve, plus an analysis of which errors a reviewer could see. [Interactive study](https://vahidmonfared.github.io/fourth-core-live/v11.html) · [Spatial agent](https://vahidmonfared.github.io/fourth-core-live/#question) · [Previous study](v10_results.md)

## A reader, a correction and a challenge

We asked whether **how a reader changes its mind when evidence is withheld** can improve its decisions. We preserved the V9/V10 systems. Two frozen specialists, [Fiorillo](https://huggingface.co/johanneli/fiorillo-v0.5) and [BioGPT-Large-PubMedQA](https://huggingface.co/microsoft/BioGPT-Large-PubMedQA), each saw the full input and a question-only version. We supplied the evidence. There was no web retrieval, cloud inference, additional language-model fine-tuning or feedback from the answer key.

For each label, the earlier rule combines full-context probability F, question-only probability Q from Fiorillo and BioGPT probability B. Pick the largest value of **F × √B ÷ ∜Q**, multiplying the “maybe” score by three before choosing. The new correction uses 12 centered scores, 42 earlier-layer score features, eight 1,600-coordinate differences between full and empty evidence, and [24 text cues](v11_text.md). Kernel normalization used training rows only. We ran 1,350 development fits across six readouts, nine regularization levels, five folds and five seeds. The primary readout selected 0.01 by log loss. Its mean development accuracy of 86.68% did not transfer. Prior exposure of the upstream specialists to those development cases is possible.

We stored predictions and checksums for both panels before grading. We used all official [PubMedQA](https://aclanthology.org/D19-1259/) test IDs and withheld the conclusion. This is a previously studied test set. The evidence supports exploratory comparisons. Neither a new blind benchmark submission nor a clinical deployment was attempted. [Protocol](v11_plan.md) · [Design receipt](v11_lock.json) · [PubMedQA seal](v11_seal_test.json) · [Transfer seal](v11_seal_transfer.json)

## Full coverage on PubMedQA

| Rule | Right / 500 | Macro F1 | Log loss | Change vs V9 cost rule |
|---|---:|---:|---:|---:|
| V9 cost rule | 404 | .659 | .610 | 0 |
| V11 primary | 401 | .642 | .596 | −3 |
| Remove depth scores | 401 | .642 | .599 | −3 |
| Remove state similarity | 400 | .640 | .598 | −4 |
| Remove text cues | 397 | .635 | .601 | −7 |
| Scores alone | 398 | .642 | .614 | −6 |
| BioGPT learned readout | 372 | .534 | .669 | −32 |
| Fiorillo alone | 398 | .570 | .580 | −6 |
| BioGPT alone | 379 | .543 | .881 | −25 |

V11 changed 12 decisions. It corrected three, introduced six errors and switched between wrong answers three times. The paired exact p-value was .508. The Wilson 95% intervals are 77.1–84.0% for V9 and 76.5–83.5% for V11. Lower log loss for V11 is a modest improvement over V9, while its Brier score was essentially unchanged (.3123 vs .3120). It found only 9/55 inconclusive references against 11/55 for V9. Removing the depth scores cost no net correct answers. Additional features carry no guarantee of generalization. [Complete tables, class counts and GPU measurements](v11.json)

**Why the next seven answers are difficult.** [GPT-4 Medprompt](https://arxiv.org/pdf/2311.16452#page=12) reports 82.0%, equivalent to 410/500. A strict numerical improvement requires 411. Reaching 85% requires 425. Even an oracle with the key could get only **407** by choosing between the two local policies on each question. With both standalone specialists available, the bound is 433. With all 13 evidence-using outputs, 442. These last two figures are ceilings for picking existing outputs, never measured prediction accuracy. A useful four-way router must recover a net 21 of 29 possible extra successes to hit the goal. It needs evaluation on fresh data. [Switching protocol](v11_audit.md) · [Audit](v11_audit.json)

## Ten comparisons on the same questions

We matched all 500 IDs and checked reference letters for each [archived run](https://doi.org/10.5281/zenodo.21736710). V9 had a higher count than seven runs, tied two and trailed Qwen 3.7 Plus by four. V11 had a higher count than seven and trailed three. Against Qwen 3.7 Plus, V9 got 27 items right that the other run missed and lost 31 in return. **No difference passed 0.05 after Holm adjustment across 20 paired comparisons** (minimum adjusted p = .0557). The paired archive does not include Medprompt. Prompts, training and inference budgets vary. We cannot claim equivalence, a world record or better energy efficiency than a remote API. [Source audit](v11_sources.md) · [Matched counts](v11_peers.json) · [Figure 1](v11_compare.pdf)

**A useful review queue with a specific weakness.** The four-reader disagreement rule flagged 98 questions. These included 40 of V9’s 96 errors, compared with an expectation of 18.82 errors for a random 98 (2.13× enrichment). The queue had 40.8% precision and 41.7% recall for errors. On the first BioASQ panel the corresponding counts were 41/89 errors in 71 reviews, versus 12.64 expected (3.24×). No reviewer took part.

On the 112 questions that at most five archived runs got right, V9 was correct on 42 and V11 on 38. All ten archived runs missed 42 questions. V9 recovered four and V11 recovered two of those same four. The two local policies and ten outside runs jointly missed 38. Disagreement would flag only six of those 38. This is a concrete reason to sample some unanimous decisions for independent human review. It gives no reason to change the reference answers.

## What changed inside the model?

BioGPT changed 151 PubMedQA answers when evidence was removed. It got 118 of those right with the abstract and 23 with only the question. On BioASQ, 83 changed, with 52 versus 24 correct. For an intervention without label-based selection, we ranked coordinates by the average absolute contribution of the full-minus-empty state to the top-two logit margin on development examples. We then replaced selected final-state coordinates with the corresponding empty-context values.

| Panel | Replaced / 1,600 | Changed | Mean changed, 200 random sets | Correct before → after | Fixed / lost |
|---|---:|---:|---:|---:|---:|
| PubMedQA | 16 | 21 | 7.18 | 379 → 372 | 5 / 12 |
| PubMedQA | 64 | 40 | 14.49 | 379 → 367 | 10 / 22 |
| PubMedQA | 256 | 99 | 29.48 | 379 → 333 | 22 / 68 |
| BioASQ | 16 | 13 | 5.09 | 391 → 390 | 4 / 5 |
| BioASQ | 64 | 32 | 10.54 | 391 → 394 | 15 / 12 |
| BioASQ | 256 | 58 | 21.71 | 391 → 386 | 22 / 27 |

All six flip counts exceeded the random 97.5th percentile. The correct count fell below the corresponding 2.5th percentile in all three PubMedQA settings and none on BioASQ. **A sensitive coordinate need not carry equally useful information across tasks.** A post-normalization intervention may produce an unnatural state. Position and length also change when evidence is removed. We make no causal claim about individual reasoning neurons, text spans or biology. [Method](v11_patch.md) · [Control distributions](v11_patch.json) · [Figure 2](v11_patch.pdf)

## Transfer and replication

The first 500 [BioASQ 11b](https://zenodo.org/records/7655130) cases contained 374 yes and 126 no answers. In the main three-output protocol, any “maybe” counted as an error. V9 got 411/500 and V11 got 409/500. Restricting the decoder to yes/no yielded 423 vs 427 (85.4% for V11). The separate scores-only readout got 431 (86.2%). The highest observed single-reader result was **440/500 (88.0%) for Fiorillo**, macro F1 .811. Its maximum-score gate of 0.80 kept 361 and got 346 right (95.8% on 72.2% coverage). This conditional score excludes 139 cases. [Selection and overlap checks](v11_external.md)

We then froze **one** reader, the standalone winner on that first panel, and used every eligible remaining item. Of 543 screened questions, 55 shared articles with earlier material and 16 overlapped within the new panel. On the remaining **472** (356 yes, 116 no) it got **409 right, 86.65%**. The 95% Wilson interval was 83.3–89.4%, crossing 85%. Always predicting “yes” would get 75.4%. The macro F1 was .783. The source snippets may state the answer. Different articles in the same training archive provide a within-source check only. [Replication plan](v11_repeat.md) · [Seal](v11_repeat_seal.json) · [Scores](v11_repeat.json) · [Figure 3](v11_repeat.pdf)

| Fixed score threshold 0.80 | First panel | Replication |
|---|---:|---:|
| All correct / all | 440 / 500 | 409 / 472 |
| Kept correct / kept | 346 / 361 | 318 / 333 |
| Kept accuracy and coverage | 95.84%, 72.20% | 95.50%, 70.55% |
| Flagged errors / flagged | 45 / 139 | 48 / 139 |
| Share of all errors flagged | 75.0% | 76.2% |
| Errors still in kept set | 15 | 15 |
| Recall for “no” on all rows | 69 / 126 | 58 / 116 |

**The high overall result concealed a weakness.** The repeat reader got 351/356 “yes” cases right but only half of all “no” cases. We explored a different decision threshold after seeing these aggregate results. We fitted a single cutoff on the first 500 only, maximizing balanced accuracy over 99 settings. We fixed it at .16 and stored its second-panel decisions before grading the change. The replication is now familiar, so this analysis is strictly post hoc.

| Second panel | Original binary cutoff .50 | Exploratory cutoff .16 |
|---|---:|---:|
| Overall accuracy | 409/472 (86.65%) | 407/472 (86.23%) |
| Recall for “no” | 50.0% | 84.5% |
| Precision for “no” | 92.1% | 67.6% |
| Recall for “yes” | 98.6% | 86.8% |
| Balanced accuracy | 74.3% | 85.6% |
| Macro F1 | .783 | .828 |

With the new rule, 40 missed “no” answers were recovered at the cost of 42 previously correct “yes” answers. If a missed “yes” has penalty 1 and a missed “no” has penalty **w**, the two total penalties are **5 + 58w** and **47 + 18w**. They coincide at **w = 1.05**. This is a transparent sensitivity calculation for this sample. No patient outcome, financial cost or clinical severity is estimated. [Design](v11_balance.md) · [Cutoff receipt](v11_balance_lock.json) · [Comparison](v11_balance.json)

## GPU and scope

The NVIDIA GeForce RTX 3060 Laptop GPU ran the new local experiments. The existing PubMedQA Fiorillo outputs were reused. BioGPT test probes took 54.86 seconds and 1.011 Wh with evidence plus 12.22 seconds and .223 Wh with no evidence. Peak tensor allocation was 3,147 MiB. The full-context Fiorillo passes took 349.7 seconds and 4.986 Wh on 500 BioASQ questions, then 216.3 seconds and 3.787 Wh on 472. The latter included 110.2 seconds of cooling pauses. One input reached the reader limit in each run and both remained in the denominator. Peak measured temperature across the new runs was 79 °C. Power is measured at the GPU board during the recorded windows. It excludes other laptop components. Different sequence lengths and cooling make these runs unsuitable as a speed competition. No commercial inference endpoint was called.

For a credible external superiority claim, freeze the final method before opening a fresh, independently adjudicated set, obtain comparable model runs under the same evidence and budget, and report paired uncertainty and the full denominator. The reading task measures agreement with reference labels. It does not quantify hallucination in free text, agent task completion, or clinical utility.
