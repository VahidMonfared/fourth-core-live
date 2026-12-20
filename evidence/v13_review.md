# How should a fixed review budget be spent?

A reviewer can inspect only part of a queue. Which uncertainty score sends the most incorrect answers to that queue, and how many mistakes remain in the answers released automatically? This exploratory replay covers every one of the 500 official [PubMedQA](https://aclanthology.org/D19-1259/) questions. The benchmark has already informed the project. No clinician participated in this simulation. A referral alone never earns credit for a correct answer.

## Frozen decisions and review rules

Use the previously sealed [memory study](v13_memory.md) predictions. Its secondary rule, selected on development log loss, uses the full 64-neighbor correction to the geometric pool in probability space with weight 1. Use the unrounded, normalized three-class probabilities in the sealed archive. No training, inference, new thresholds or changes to the predicted answers occur here. The original V9 decision stream provides a second reference.

The review queue always starts with the most uncertain case. If the three probabilities in descending order are a, b and c, a small gap a − b indicates competing top answers. Entropy measures spread over all three. The scores are priorities for allocating work, without a claim that they are calibrated probabilities of error.

| Policy | Answers being evaluated | Priority for review |
|---|---|---|
| `loss_gap` | Full memory rule | Smallest gap between the top two probabilities, primary |
| `v9_on_loss` | Full memory rule | Smallest V9 gap, primary comparison |
| `v9_gap` | Original V9 | Smallest V9 gap |
| `loss_entropy` | Full memory rule | Largest entropy −Σ p ln p, with 0 ln 0 defined as 0 |
| `loss_one_minus_max` | Full memory rule | Largest 1 − a |

Break equal priorities by the original masked order. A tie between predicted classes follows the stored yes, no, maybe order. Each policy has a single queue. Increasing the budget extends that queue without reranking earlier entries.

## Denominators

The **primary budget is 20%**, or 100 reviewed cases and 400 answers retained automatically. The complete grid is 0%, 5%, 10%, 15%, 20%, 25%, 30%, 35%, 40%, 45%, 50%, 60%, 70% and 80%. These budgets are nested views of the same decisions.

For each queue and budget, let R be the number reviewed, C the correct retained answers, W the wrong retained answers and E the original errors among all 500.

- C + W + R = 500. Coverage is (C + W) / 500. Conditional accuracy is C / (C + W), with a descriptive 95% Wilson interval. The fraction of the full panel correctly answered automatically is C / 500.
- E − W is the number of original errors sent to review. Error recall is (E − W) / E. Review precision is (E − W) / R. Undefined ratios are stored as null. Sending correct answers to review also consumes capacity.
- `maybe_support` counts retained questions whose reference is maybe. `missed_maybe` counts those answered yes or no. This differs from the number of forecasts labeled maybe and from the number of referrals. The same retained correct and wrong counts are stored for every reference class.

Compare ranking methods on identical decisions first. The four memory queues have the same total error pool E. At each budget the report lists every tied leader among those four. The V9-only queue may start with a different number of errors. Its raw count of referred errors cannot isolate a ranking advantage. The two V9-ordered queues refer the same cases and allow a direct comparison of the underlying decisions.

## Main comparison at 100 review slots

Contrast `loss_gap` with `v9_on_loss`. Both prioritize the same frozen memory decisions. Count shared referrals, shared errors and errors found only by each queue. The net difference equals the decrease in remaining wrong answers.

For descriptive uncertainty, condition on the cases referred by exactly one queue. Each exclusive set contains m cases because the budgets agree. If the two sets contain x and y errors, the conditional null treats the x + y errors as exchangeable across those 2m cases. The number in the first set has a hypergeometric distribution. Sum the probabilities for differences at least as large as |x − y| in either direction. Identical queues give a probability of one. This comparison concerns a single preselected budget. It assumes exchangeability and does not model human corrections or article dependence. The other budgets and scoring rules are descriptive. No rule is promoted from these results alone.

## Reproduction and safeguards

~~~powershell
python -B scripts/v13_review.py selftest
python -B scripts/v13_review.py predict
python -B scripts/v13_review.py score
python -B scripts/v13_review.py verify
python -B scripts/v13_review.py portable
~~~

The synthetic checks cover ties, zero probabilities, different answers under the same queue, every budget and missing classes. Prediction verifies the frozen memory recipe, source digests and selected configuration. It stores private decisions and queue order under `.runtime/v13/review_queues.json`. The public seal binds their digest to the source and protocol hashes. Prediction has no access to answer keys, evaluation reports or network connections.

Scoring first recomputes the private queue and checks the seal, then verifies the official key and masked order in a separate step. Verification repeats grading and checks the existing aggregate memory counts at zero review. Portable mode checks the public receipts, denominator arithmetic, Wilson intervals, class totals, nested queues and conditional test without an answer key. It cannot independently reconstruct the original private queue order.

The public output `results/v13_review.json` uses `models[policy][percentage]`, for example `models["loss_gap"]["20"]`. `main_comparison` summarizes the 100-slot comparison. `best_same_answers` reports tied leaders by budget. No question IDs, text, individual predictions or ranked lists appear in the public report.

## Observed results

At the primary 20% budget, the memory gap sent 37 of 88 errors and 63 correct answers to review. The other 400 contained 349 correct answers (87.25%, Wilson interval 83.62–90.17%). Of the 51 remaining errors, 33 had “maybe” as the reference. In fact those 33 were all the “maybe” questions left in the automatic group. A higher aggregate rate here conceals a complete failure in the smallest class.

V9 on its own decisions retained 343 correct answers. Using the V9 gap as a queue on the 412 memory decisions retained 349. The two routing rules shared 67 referrals, including 26 errors. Each exclusive set of 33 contained 11 errors. There is no improvement in error capture from changing just this ranking at the primary budget. At 80% review, the memory gap retained 98 correct answers of 100, covering just one fifth of the study. No human labels or corrections were supplied.

[Counts](v13_review.json) · [Interactive budget](https://vahidmonfared.github.io/fourth-core-live/v13.html#review13)
