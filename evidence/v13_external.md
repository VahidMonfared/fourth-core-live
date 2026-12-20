# How much did the second reader add on later BioASQ questions?

On 152 questions with supplied snippets, the two-reader pool got **142 right (93.42%, Wilson 95% interval 88.31% to 96.39%)**. It corrected 12 mistakes made by Fiorillo at .50 without losing any correct answers. But BioDecision alone already got 141 right. Adding Fiorillo corrected two of those mistakes and introduced one new error. That one-answer difference was inconclusive.

The strongest result depends on what matters. The pool had the best observed accuracy and macro F1. The older .16 rule found 47 of 50 negative answers and incorrectly said “no” 13 times. The pool found 41 of 50 and incorrectly said “no” only once. The tradeoff was six missed negatives for twelve fewer false alarms.

[Aggregate results and paired tests](v13_external.json) · [Reader plan](v12_plan.md) · [Selection](v12_external.md) · [Calibration replay](v12_echo.md)

## Six frozen policies, all 152 questions

Each raw policy uses the ratio of the “no” score to the total “yes” and “no” scores. At or above the listed threshold the answer is “no”. The [four-coefficient calibration layer](v12_balance.md) uses the third score to interpret ambiguity before applying its own threshold. Its two rules reuse the same Fiorillo probabilities without another model call. The BioDecision binary rule uses .50. The fixed pool takes the geometric mean of the two readers’ probabilities for each label, then chooses between “yes” and “no” at .50. All six sets of answers were already sealed. No parameters or thresholds changed for this comparison.

| Rule | Correct | Accuracy | Wilson 95% interval | Macro F1 | Balanced accuracy | 12b / 86 | 13b / 66 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Fiorillo .50 | 130 | 85.53% | 79.06% to 90.24% | 0.8190 | 79.53% | 74 | 56 |
| Fiorillo .16 | 136 | 89.47% | 83.59% to 93.42% | 0.8860 | 90.63% | 78 | 58 |
| Calibrated .30 | 137 | 90.13% | 84.36% to 93.93% | 0.8918 | 90.61% | 78 | 59 |
| Calibrated .50 | 139 | 91.45% | 85.92% to 94.93% | 0.9016 | 89.55% | 79 | 60 |
| BioDecision | 141 | 92.76% | 87.51% to 95.91% | 0.9137 | 89.51% | 80 | 61 |
| Two-reader pool | 142 | 93.42% | 88.31% to 96.39% | 0.9221 | 90.51% | 81 | 61 |

The last two columns count correct answers by challenge edition. Balanced accuracy weights the two reference classes equally. The raw .16 rule retained a small numerical advantage on that metric. The sample contains 102 “yes” and 50 “no” references, so an always-yes baseline gets 67.11% accuracy.

| Rule | Yes hits | Yes precision | Yes recall | No hits | No precision | No recall |
|---|---:|---:|---:|---:|---:|---:|
| Fiorillo .50 | 99/102 | 83.90% | 97.06% | 31/50 | 91.18% | 62.00% |
| Fiorillo .16 | 89/102 | 96.74% | 87.25% | 47/50 | 78.33% | 94.00% |
| Calibrated .30 | 91/102 | 95.79% | 89.22% | 46/50 | 80.70% | 92.00% |
| Calibrated .50 | 97/102 | 92.38% | 95.10% | 42/50 | 89.36% | 84.00% |
| BioDecision | 101/102 | 90.99% | 99.02% | 40/50 | 97.56% | 80.00% |
| Two-reader pool | 101/102 | 91.82% | 99.02% | 41/50 | 97.62% | 82.00% |

## What changed on the same questions?

The primary calibration contrast was **.30 calibrated against .16 raw**. It fixed two “yes” errors and lost one correct “no” answer, for 137 versus 136 overall. The two-sided exact paired p value was 1. The other [planned calibration contrast](v12_echo.md) used .50 on both sides. It fixed 11 “no” mistakes and lost two correct “yes” answers. The exact p value was 0.02246 and the original two-comparison Holm adjustment gave 0.04492.

The broader table below is a **post hoc** comparison of every pair. Each win or loss reflects a change in correctness relative to the second column. We compute two-sided exact McNemar tests across 15 overall contrasts and 30 class-specific recall contrasts. Holm 15 adjusts the overall family and Holm 45 combines both families. The [aggregate file](v13_external.json) contains each class test, its Holm 30 and Holm 45 values, and Wilson intervals for class recall. The original two-comparison result and the larger family reuse the same observations. They are dependent.

| Rule | Reference | Wins | Losses | Net | Exact p | Holm 15 | Holm 45 |
|---|---|---:|---:|---:|---:|---:|---:|
| Calibrated .50 | Fiorillo .16 | 8 | 5 | 3 | 0.581055 | 1.000000 | 1.000000 |
| Calibrated .50 | Fiorillo .50 | 11 | 2 | 9 | 0.022461 | 0.291992 | 0.718750 |
| Calibrated .50 | Calibrated .30 | 6 | 4 | 2 | 0.753906 | 1.000000 | 1.000000 |
| BioDecision | Calibrated .50 | 6 | 4 | 2 | 0.753906 | 1.000000 | 1.000000 |
| BioDecision | Fiorillo .16 | 13 | 8 | 5 | 0.383310 | 1.000000 | 1.000000 |
| BioDecision | Fiorillo .50 | 13 | 2 | 11 | 0.007385 | 0.103394 | 0.258484 |
| BioDecision | Calibrated .30 | 11 | 7 | 4 | 0.480682 | 1.000000 | 1.000000 |
| Two-reader pool | Calibrated .50 | 5 | 2 | 3 | 0.453125 | 1.000000 | 1.000000 |
| Two-reader pool | BioDecision | 2 | 1 | 1 | 1.000000 | 1.000000 | 1.000000 |
| Two-reader pool | Fiorillo .16 | 12 | 6 | 6 | 0.237885 | 1.000000 | 1.000000 |
| Two-reader pool | Fiorillo .50 | 12 | 0 | 12 | 0.000488 | 0.007324 | 0.020996 |
| Two-reader pool | Calibrated .30 | 10 | 5 | 5 | 0.301758 | 1.000000 | 1.000000 |
| Fiorillo .16 | Fiorillo .50 | 16 | 10 | 6 | 0.326940 | 1.000000 | 1.000000 |
| Calibrated .30 | Fiorillo .16 | 2 | 1 | 1 | 1.000000 | 1.000000 | 1.000000 |
| Calibrated .30 | Fiorillo .50 | 15 | 8 | 7 | 0.210040 | 1.000000 | 1.000000 |

Against raw .50, the pool corrected ten “no” errors and two “yes” errors. Its 12-to-zero overall result survived adjustment across 45 comparisons. The isolated “no” contrast had adjusted p = 0.07617 across all 45. Against raw .16, the pool corrected 12 “yes” errors and lost six “no” hits. Its overall advantage was inconclusive. Against BioDecision alone, the two-reader result does not justify claiming that the second reader is necessary.

## What the laptop measured

| Reader | Question reads | Window | GPU board energy | Peak sampled GPU temperature |
|---|---:|---:|---:|---:|
| Fiorillo, shared by four policies | 152 | 121.99 s | 1.741 Wh | 79 °C |
| BioDecision, one order | 152 | 249.01 s | 2.543 Wh | 79 °C |
| Sum for two readers | 304 | 370.99 s | 4.284 Wh | — |

These are observed windows on a local RTX 3060 Laptop GPU. The Fiorillo window includes 17 cooling pauses totaling 75.94 s. The BioDecision windows include waiting between calls. Its separately measured 152 requests took 92.91 s and 1.659 Wh, with a median of 590 ms and a 95th percentile of 900 ms. The measurements have different boundaries. The sum represents the two separate reader windows and excludes program startup, CPU postprocessing and other laptop components. It cannot be used as end-to-end latency or compared to unmeasured cloud energy. Compared with the summed board consumption, BioDecision alone used 40.6% less energy in those windows at a net difference of one correct answer.

## Coverage and provenance

The [BioASQ challenge](https://participants-area.bioasq.org/datasets/) supplies biomedical questions and expert-selected evidence. The [protocol](v12_external.md) identifies two pinned public mirrors and credits the BioASQ team. The analysis screened 184 binary questions, 102 from challenge 12 and 82 from challenge 13. Earlier-publication overlap removed 22, one matched an earlier twelve-token window and nine shared a publication within the new panel. The remaining 86 and 66 questions comprise the full evaluation. No cases were dropped for low confidence or disagreement.

The grader checks the [original prediction seal](v12_seal_external.json) and [calibration lock](v12_echo_external_lock.json), checks the masked selection against the original projection and repeats the collision screen against the 500 calibration cases. It verifies that there are 152 singleton groups, 2,751 distinct linked publications, no flagged markers and no detected overlaps by ID, publication, normalized question, normalized context or twelve-token window within the panel or with calibration. These checks cannot exclude all paraphrases or prior exposure during model training.

These data assess binary reading of supplied text. This is a local study of selected later-year questions, without an official challenge submission, live retrieval or patient validation. Its percentages cannot be transferred to three-way PubMedQA or the full agent.

## Reproduction

~~~powershell
python -B scripts/v13_external.py portable
~~~

Portable mode reconstructs metrics and tests from aggregate counts and checks receipt hashes. Full regrading additionally requires the prepared [private V12 workspace](v12_run.md), including the original score streams, source archives and PyArrow. Both commands below check the saved predictions before decoding any reference answers. Neither runs a reader or fits a model.

~~~powershell
python -B scripts/v13_external.py score
python -B scripts/v13_external.py verify
~~~

## Interview summary

> We tested two local readers on 152 later-year BioASQ questions after screening for overlap. Combining them corrected twelve errors from our conventional baseline with no reversals. The stronger single reader was already within one correct answer of the combination. That result gives us a concrete reason to test whether the additional computation is worthwhile on a fresh panel.
