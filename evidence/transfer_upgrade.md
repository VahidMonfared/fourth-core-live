# Can a colorectal model prioritize evidence in breast tumor images?

**In 1,184 available slots, the CRC-trained ensemble made 1,072 correct calls.** It made 46 wrong calls and 66 could not be checked. A simple formula updating population rates from three visible regions made 1,079 correct calls. Their difference is small relative to uncertainty. This result supports keeping a low-cost option in any further evaluation.

This was an **exploratory transfer test**. The [V1 TONIC results](external.md) were known before this [transfer plan](transfer_upgrade_plan.md). All model choices came from the [CRC study](upgrade_plan.md). The software completed fitting and selection on 35 people with colorectal cancer before opening the breast cancer data. No weights, thresholds, training scale factors or hyperparameters were fit to TONIC.

## What changed between studies

The [TONIC archive](https://zenodo.org/records/14112853) used a different imaging platform and tumor type from the colorectal CODEX source. We used the authors’ archived primary tumor samples from a [study of metastatic triple-negative breast cancer](https://www.nature.com/articles/s43018-026-01114-5). The task predicts which cell types are spatially enriched or depleted under a random-label reference. It does not evaluate response to therapy.

The [field-selection plan](external_plan.md) retained 37 people with at least four real fields of view in one primary tissue. The first four fields by name contributed 465,693 cells. Each field was hidden once. Of 3,108 field and pair combinations, 2,489 met the hidden support requirement. We use three visible fields from that person to rank pairs before revealing the fourth.

Both studies contribute broad B, CD4 T, CD8 T, macrophage, tumor and stromal labels. Three macrophage labels and three cancer labels were pooled within their respective groups. Fibroblasts and cancer-associated fibroblasts are an approximate counterpart to the CRC stroma label. Other cells retained their positions. The [cell-label check](external_versions.json) found no change in these coarse classes between two public annotations. These broad labels cannot ensure identical biology or imaging resolution.

## Eight calls per hidden field

Each method received exactly eight of 21 slots in each of 148 fields. **Yield** counts correct calls per slot. **Agreement** counts correct directions among checkable calls. **Coverage** counts selected checkable tasks out of all 2,489 checkable tasks. These denominators matter. For example, the margin-ranked vote had 94.59% agreement but lost 260 slots to insufficient hidden evidence.

| Ranking | Correct | Wrong | Uncheckable | Yield | Agreement | Coverage |
|---|---:|---:|---:|---:|---:|---:|
| Majority vote, absolute median effect | 874 | 50 | 260 | 73.82% | 94.59% | 37.12% |
| CRC pair rates | 1,044 | 46 | 94 | 88.18% | 95.78% | 43.79% |
| CRC logistic models | 1,064 | 47 | 73 | 89.86% | 95.77% | 44.64% |
| **V2 ensemble** | **1,072** | **46** | **66** | **90.54%** | **95.89%** | **44.92%** |
| Pair rates with three-field update | 1,079 | 42 | 63 | 91.13% | 96.25% | 45.04% |

For the ensemble, the 95% intervals are 87.42–93.24% for yield, 94.33–97.22% for agreement and 43.04–47.11% for coverage. The paired yield difference was +2.36 percentage points versus static pair rates (+0.08 to +4.81), +0.68 versus logistic (−0.34 to +1.77), and −0.59 versus updated rates (−1.69 to +0.42).

The **updated rate** starts with the smoothed average r in the CRC training data for that cell pair. Given n usable visible observations with s successes, the adjusted estimate is (6r + s)/(6 + n). Apply that formula separately to checkability and sign. For checkability, all three visible fields count. For sign, count only supported fields. The [same rule](upgrade.md) was already evaluated in CRC. The update uses ordinary input measurements in each case, with no access to a hidden field or other TONIC patients.

**Which calls transfer?** Among the selected ensemble calls that excluded stroma as a pair member, the model correctly predicted 868 of 907 checked (95.70%), covering 55.10% of all checkable non-stromal tasks. For pairs of different cell types the result was 558 of 599 checked (93.16%) and 32.66% coverage. These analyses retain the original ranking. The non-stromal restriction still uses a model whose broader tissue context can include stroma.

## Match the original gate's actual choices of capacity

In each field, ask the original rule how many calls it would issue before seeing the hidden data. Let every alternative fill precisely that many slots. The capacity now totals **1,530**.

| Ranking | Correct | Wrong | Uncheckable | Yield | Agreement | Coverage |
|---|---:|---:|---:|---:|---:|---:|
| Original gate | 1,358 | 103 | 69 | 88.76% | 92.95% | 58.70% |
| CRC pair rates | 1,316 | 88 | 126 | 86.01% | 93.73% | 56.41% |
| CRC logistic models | 1,351 | 84 | 95 | 88.30% | 94.15% | 57.65% |
| V2 ensemble | 1,363 | 82 | 85 | 89.08% | 94.33% | 58.06% |
| Pair rates with three-field update | 1,363 | 88 | 79 | 89.08% | 93.94% | 58.30% |

Against the original gate, the ensemble returned five additional correct calls, 21 fewer wrong calls and 16 additional uncheckable calls. The yield gain was uncertain at +0.33 percentage points (−1.20 to +1.84). Agreement changed by +1.38 points (+0.16 to +2.50).

**Cost sensitivity.** With eight slots, subtracting a full point for each predicted error in the ranking reduced ensemble errors from 46 to 32. It also raised uncheckable calls from 66 to 118. The resulting 97.00% checked agreement came at a yield of 87.33%, a loss of 3.21 points (−5.15 to −1.44). The cost choice behaves differently across cohorts.

## What was fitted

Five inner CRC patient folds supplied validation predictions. The frozen ensemble weighted the visible update at 55.5% for checkability, with the remaining weight on evidence and context logistic models. For sign, the weights were 25.3% for static pair rates, 28.5% for the visible update, 21.4% for boosting and 24.8% for the 32-epoch network. The other components received negligible weight. Without selecting calls, ensemble sign accuracy was 86.58% and ROC AUC 0.930 across the 2,489 scorable tasks.

All intervals use 5,000 paired resamples of whole TONIC participants with the CRC fits fixed. They omit uncertainty in the training cohort, tissue selection, cell harmonization and prior exploration. No multiplicity adjustment was made. The script verifies the original gate, static rates, logistic and vote counts against the separate V1 implementation. With both source studies prepared, run `python scripts/transfer_upgrade.py` at repository root. The [aggregate output](transfer_upgrade.json) includes all comparisons and source weights. The computation writes no target donor-level predictions.
