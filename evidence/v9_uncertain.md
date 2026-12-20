# Which inconclusive answers can a small reader catch?

**A simple change in decision costs recovered nine more “maybe” answers at the same total accuracy.** On the 500 official PubMedQA questions, tripling the weight of “maybe” in the [two-reader discount rule](v9_pair.md) raised detection from 2/55 to 11/55 and macro F1 from 0.590 to 0.659. Both rules got 404/500 right (80.8%, Wilson 95% interval 77.1–84.0%). That leaves a gap of 46 correct answers to 90%.

The tradeoff matters. Of 23 decisions that changed, nine fixed mistakes, nine lost correct definite answers and five exchanged one wrong label for another. The new rule correctly identified 11 of its 26 “maybe” calls (42.3% precision), down from two of three (66.7%). It still missed 44 of 55 inconclusive answers.

## A deliberately difficult follow-up

We knew the earlier benchmark aggregates when designing this exploratory study. The [Fiorillo replication](v9_results.md) remains the main benchmark. All seven rules below, development coefficients and scoring code were frozen before applying these adjustments to the test. Predictions were sealed separately before reading the answer key. This experiment reuses the same 500 test questions, so an independent replication would be needed to confirm the tradeoff.

The main question here was whether a development-trained detector could modify a specialist's decisions. **The learned correction changed zero top labels.** The positive finding came from the simpler secondary control, which requires only the existing discount scores and no additional language model calls.

| Rule | Correct / 500 | Macro F1 | True / predicted “maybe” | “Maybe” recall | Fixed / lost vs discount |
|---|---:|---:|---:|---:|---:|
| Discount baseline | 404 | 0.590 | 2 / 3 | 3.6% | 0 / 0 |
| Joint detector, half strength · main | 404 | 0.590 | 2 / 3 | 3.6% | 0 / 0 |
| Joint detector, full strength | 404 | 0.590 | 2 / 3 | 3.6% | 0 / 0 |
| Text only, half strength | 404 | 0.590 | 2 / 3 | 3.6% | 0 / 0 |
| Votes only, half strength | 404 | 0.590 | 2 / 3 | 3.6% | 0 / 0 |
| Joint detector, full strength and 3× cost | 401 | 0.641 | 9 / 23 | 16.4% | 7 / 10 |
| 3× cost alone | 404 | 0.659 | 11 / 26 | 20.0% | 9 / 9 |

## How much review does the choice require?

Two distinct policies answer different questions. First, a **fixed review budget** selects items with the largest “maybe” scores. Looking at just the top 25 discount scores would surface 10 inconclusive items, a 40% yield against 11% prevalence in the full set. That is 3.64 times the average yield and captures only 18.2% of all 55. Tripling the “maybe” weight preserves that ranking exactly. The joint detector at full strength found nine in the first 25.

Second, a **fixed confidence cutoff** keeps an answer only if its largest normalized score is at least 0.80. Weighting changes score calibration. A common cutoff therefore sends different numbers of items to review.

| Rule | “Maybe” found in top 25 / 50 / 100 | Kept at 0.80 | Correct among kept | Kept errors | Sent for review |
|---|---:|---:|---:|---:|---:|
| Discount | 10 / 14 / 24 | 385 | 334 (86.8%) | 51 | 115 |
| Joint, half | 10 / 14 / 23 | 384 | 333 (86.7%) | 51 | 116 |
| Joint, full | 9 / 14 / 21 | 386 | 335 (86.8%) | 51 | 114 |
| Text only, half | 10 / 13 / 22 | 385 | 334 (86.8%) | 51 | 115 |
| Votes only, half | 9 / 14 / 24 | 386 | 335 (86.8%) | 51 | 114 |
| Joint, full and 3× cost | 9 / 14 / 21 | 335 | 300 (89.6%) | 35 | 165 |
| 3× cost alone | 10 / 14 / 24 | 342 | 305 (89.2%) | 37 | 158 |

The cost-only control retained 14 fewer mistakes while also retaining 29 fewer correct answers. Its review workload rose by 43 items. No human reviewer participated and no deferred answer counts as a success. A reference label of “maybe” describes the evidence. A decision to defer describes the workflow.

## Training and ablation

The development set contains 500 separate PQA-L questions, including 55 “maybe” labels. We trained binary logistic regressions to separate those 55 from the 445 definite answers. The specialist predictions were unavailable for development. No test labels or specialist scores entered training.

* The 54 text features cover question form, excerpt length, null results, significance, hedging, mixed effects, limitations and contrasts in the full excerpt and near its end.
* The 18 vote features encode [Qwen2.5 3B, Qwen2.5 7B and Llama 3.1 8B](v7_reading.md) labels, disagreement, unanimity strength and pairwise agreement. The joint model uses all 72 features.
* Ten seeded repeats of five stratified folds used three fixed regularization settings (C = 0.003, 0.015 and 0.075), for 450 fold fits across the three representations. Each training fold provided its own mean and standard deviation, with a scale floor of 0.25. We averaged probabilities across settings and repeats. A logistic calibration on the held-out development logits and three final full-development refits per representation produced the frozen detector.

These are out-of-fold development scores **before** fitting that final calibration. Average precision for a constant score is 0.110. The constant-prior Brier score is 0.0979.

| Detector | ROC AUC | Average precision | Binary Brier ↓ |
|---|---:|---:|---:|
| Text | 0.558 | 0.162 | 0.09749 |
| Votes | 0.535 | 0.132 | 0.09718 |
| Joint | 0.574 | 0.165 | 0.09775 |

For a detector probability \(u\), estimate an odds multiplier \(L=\mathrm{clip}([u/(1-u)]/[0.11/0.89],1/8,8)\). Starting from discount scores \(p\), keep the “yes” and “no” scores and multiply the “maybe” score by \(cL^a\). Divide all three by their new sum. The main rule uses \(a=0.5,c=1\) because both sources read the same evidence and can double count it. Full strength sets \(a=1\). The cost control sets \(a=0,c=3\). It rewards recognizing inconclusive evidence even when another label leads. These weights are exploratory choices without clinical validation.

On test, the half-strength joint correction moved average precision from 0.257 to 0.263 and ROC AUC from 0.689 to 0.688. The cost-only adjustment left both ranking metrics unchanged and worsened the binary Brier score from 0.09568 to 0.09739. Its larger count of recognized inconclusive answers reflects a different operating point.

## Reproduce the checks

The [aggregate results](v9_uncertain.json) include class counts, paired changes, review budgets, calibration metrics and file hashes. Run the following from the repository root with Python 3.10 or later.

~~~sh
python scripts/v9_uncertain.py portable
~~~

This checks arithmetic and source hashes using the Python standard library. It does not regenerate predictions. Full local replay needs the original staged development and blind inputs, ordered official references, archived local reader vote streams, the sealed discount predictions and the original NumPy, SciPy and scikit-learn environment. The script enforces separate file access for each stage and refuses to overwrite differing results.

~~~sh
python scripts/v9_uncertain.py fit
python scripts/v9_uncertain.py predict
python scripts/v9_uncertain.py grade
~~~

Only the aggregate JSON is intended for distribution. Private fitting and prediction files stay local. This is an evidence-reading benchmark, separate from the browser agent's routing and any patient-care decisions.
