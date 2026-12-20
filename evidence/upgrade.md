# Does a more complex model make eight review slots more useful?

**The largest measurable improvement came from changing how we chose claims.** With exactly the original rule's number of slots in each region, the new ranking delivered 44 more verified correct calls, 42 fewer incorrect calls and two fewer uncheckable calls. At a fixed eight slots, the model had little advantage over simple rates for each cell pair. The distinction matters when choosing what to run on a laptop.

![Three panels showing the mix of correct, incorrect and uncheckable calls, differences between policies, and which claims a penalty displaced](upgrade.png)

This exploratory extension used the same 35 people and 140 selected colorectal tissue cores as version 1. We wrote a [separate plan](upgrade_plan.md) after seeing the earlier results. No new subjects were recruited. All comparisons below are internal.

## What the reviewer chooses

Suppose the scientist has time to check eight of 21 cell pairs. Three regions are visible. The fourth stays hidden until the ranking is complete. A check requires at least five expected links and a nonzero log enrichment score in that hidden region. A correct call predicts its sign. This measures spatial reproducibility in the sampled regions, with no claim of molecular signaling.

The platform estimates two probabilities for each pair. Let **q** be the chance that the claim can be checked and **p** the chance of enrichment given sufficient evidence to check. Call enrichment for p ≥ 0.5, otherwise depletion. Write **c = max(p, 1 − p)** for confidence in that direction.

| Review preference | Rank high to low by | Meaning |
|---|---|---|
| V2 yield, primary | q × c | One point for a correct direction. Zero for an incorrect or uncheckable direction. |
| V2 penalty, secondary | q × (2c − 1) | Subtract one point for an incorrect direction. Keep zero for an uncheckable one. |

For example, q = 0.90 and c = 0.80 imply an estimated 72% chance of success, 18% chance of an incorrect sign and 10% chance that the hidden core lacks support. The two rankings score that example 0.72 and 0.54. They use identical predictions. Neither score guarantees a successful check.

## Eight slots per hidden region

The denominator for yield is **all 1,120 issued calls**. Agreement counts correct directions among checked calls. Coverage measures how many of the **2,501 checkable tasks** received a call. A separate 439 tasks lacked hidden support or had a tied sign.

| Within-region ranking | Correct | Wrong | Uncheckable | Yield | Agreement | Coverage |
|---|---:|---:|---:|---:|---:|---:|
| Majority vote, absolute median effect | 795 | 136 | 189 | 70.98% | 85.4% | 37.2% |
| V2 direction confidence only | 844 | 54 | 222 | 75.36% | 94.0% | 35.9% |
| Pair rates for support and sign | 905 | 127 | 88 | 80.80% | 87.7% | 41.3% |
| V1 joint logistic score | 908 | 114 | 98 | 81.07% | 88.8% | 40.9% |
| **V2 yield** | **910** | **110** | **100** | **81.25%** | **89.2%** | **40.8%** |
| V2 penalty | 909 | 89 | 122 | 81.16% | 91.1% | 39.9% |

V2 yield achieved 81.25% verified correct calls (95% interval 76.96–85.36%). It gained 10.27 percentage points over vote by margin (7.23 to 13.30), 0.45 points over pair rates (−1.43 to 2.32) and 0.18 points over V1 logistic (−0.80 to 1.16). The last two differences are unresolved. Requiring both q and c to reach 0.90 among the eight would leave 237 issued, 211 correct, 13 wrong and 13 uncheckable. This stricter option covers only 9.0% of checkable tasks.

**The penalty changes which science gets reviewed.** It removed 153 calls and replaced them with 153 others. Every removed call involved two different cell types. Of the replacements, 97 involved the same cell type. Wrong signs fell by 1.88 percentage points per slot (95% interval for the change −2.95 to −0.80), while uncheckable calls rose by 1.96 points (0.89 to 3.30). Checked agreement rose 1.87 points (0.74 to 3.03). Yield changed by −0.09 points (−1.43 to 1.25). The penalty may be unsuitable for a team primarily interested in interactions between different cell types.

| Subgroup | V2 yield agreement | V2 yield coverage | V2 penalty agreement | V2 penalty coverage |
|---|---:|---:|---:|---:|
| Same type | 96.2% | 80.8% | 96.3% | 92.6% |
| Different types | 81.9% | 26.8% | 83.2% | 21.5% |
| CLR | 85.3% | 40.9% | 87.3% | 39.7% |
| DII | 92.6% | 40.7% | 94.4% | 40.1% |

Only 13 of 21 pair types ever received a primary V2 slot. The [pair counts](upgrade_pairs.csv) show who was left out. The original sampling design differed between the two immune phenotypes, discussed in the sampling analysis.

### Match the first rule's actual capacity

The first deterministic gate issued 1,113 reports with a different count for each region. Assign V2 exactly that count for each region, decided from the visible data. The original gate returned 862 correct, 163 wrong and 88 uncheckable. V2 returned 906 correct, 121 wrong and 86 uncheckable. Yield increased 3.95 points (95% interval 1.42 to 6.57). Conditional agreement increased from 84.1% to 88.2%. This comparison changes both direction prediction and which pairs were chosen. The simple pair ranking and joint logistic ranking also reached 895 and 902 correct at these same budgets.

### Can the penalty work without a neural network?

After the first V2 run, we applied the identical penalty to the simpler comparators. These are additional exploratory controls and do not change the declared V2 policy.

| Penalty applied to | Correct | Wrong | Uncheckable | Yield | Agreement |
|---|---:|---:|---:|---:|---:|
| V1 logistic | 904 | 89 | 127 | 80.71% | 91.0% |
| Smoothed population rates by pair | 910 | 86 | 124 | 81.25% | 91.4% |
| Pair rates updated with visible regions | 913 | 88 | 119 | 81.52% | 91.2% |
| V2 nested ensemble | 909 | 89 | 122 | 81.16% | 91.1% |

The simple update can be implemented with counts. For either outcome, start from the training patients' pair rate **r = (successes + 1)/(trials + 2)**. If the three visible regions contribute **s** successes in **n** usable observations, use **(6r + s)/(6 + n)**. For q, use all three observations. For p, use only checkable observations. This gives an inexpensive, transparent option. The penalty ensemble's yield difference versus this update was −0.36 points (−1.61 to 0.80). Independent validation should include this simple alternative.

## What was learned and how it was checked

For each of 35 excluded patients we divided the remaining 34 by patient into five inner folds. Each model predicted the inner validation patients. We fit separate nonnegative weights summing to one for q and p, minimizing Brier loss plus 0.0001 times the squared weight norm. We refit the members on all 34 people, applied the weights once to the excluded person and ranked only within each hidden core. Structural pair labels are common to every rotation. Predictors use visible counts, ten-neighbor contact evidence, five- and twenty-neighbor summaries, the grid sensitivity and the composition of the same three regions. IDs serve only to keep records together.

| Member | Mean weight for q | Mean weight for p | Support Brier ↓ | Sign Brier ↓ |
|---|---:|---:|---:|---:|
| Pair rate | 0.4% | 22.8% | 0.1045 | 0.1552 |
| Visible update | 85.9% | 33.2% | 0.0984 | 0.1550 |
| V1 logistic | 0.0% | 0.0% | 0.1005 | 0.1554 |
| Evidence logistic | 7.7% | 0.8% | 0.0999 | 0.1546 |
| Context logistic | 1.6% | 9.8% | 0.0996 | 0.1548 |
| Histogram boosting | 0.9% | 20.0% | 0.1065 | 0.1572 |
| Residual network, 32 epochs | 1.5% | 9.8% | 0.1022 | 0.1538 |
| Residual network, 160 epochs | 2.0% | 3.6% | 0.1284 | 0.1713 |
| Combined predictions | — | — | 0.0993 | 0.1538 |

The logistic models standardize within each training fold. Evidence and context use L2 regularization with C = 0.025 and 0.004. The boosted model uses 120 iterations, five leaves, minimum leaf size 45, learning rate 0.055 and L2 penalty 4. Neural members predict adjustments to pair-specific log odds with hidden widths 40 and 16, SiLU, dropout 0.25 and AdamW at 0.004. The same network supplies both checkpoints. Longer training hurt both Brier scores in this cohort.

The original timed run used 210 training partitions × six seeds = 1,260 neural fits. The neural stage took 25.25 seconds on an RTX 3060 Laptop GPU, with 136.4 MiB peak PyTorch tensor allocation. Total fit and stacking took 80.18 seconds, excluding initial feature construction, evaluation and rendering. These are one-machine timings. Tensor memory excludes the CUDA context and memory reserved by the allocator.

We resampled all records for each patient together, 5,000 times, without refitting. The paired intervals describe these stored predictions, excluding uncertainty from retraining and exploring models on this cohort. The implementation checks that other rotations cannot alter the features for any of 2,940 tasks. A separate sentinel refit flipped the first held-out patient's labels, masked their phenotype and overwrote measurements in their other rotations. For the 21 predictions in the retained rotation, the maximum change in probabilities and fitted weights was zero. This test covers one full refit case.

Run `python scripts/upgrade.py` after the V1 predictions and support estimates exist. Use `python scripts/upgrade.py --sentinel` for the refit test and `python scripts/upgrade_figure.py` for the graphic. Inspect the per-task decisions, component forecasts, fold weights, [all budgets](upgrade_curves.csv), [machine-readable comparisons](upgrade.json) or vector graphic. Archived scores support replay of these exact inputs. New tissue requires fitting and validating a deployment model.
