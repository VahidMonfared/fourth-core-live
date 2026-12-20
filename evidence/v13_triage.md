# Can review catch more missed “maybe” answers at the same cost?

The [first review experiment](v13_review.md) exposed missed “maybe” answers among retained decisions. This exploratory follow-up reuses all 500 PubMedQA questions and their fixed 64-neighbor memory answers. Prior aggregate results informed the question. The exercise cannot establish performance on a fresh test set.

## Primary comparison

Refer 100 questions for review and keep 400. Compare `plus_one` against `loss_gap`. Success requires **strictly fewer missed “maybe” answers and no increase in total errors** among the 400 retained answers. A missed “maybe” is a reference “maybe” answered “yes” or “no”. Every referred item leaves the automatic answer set. No reviewer outcomes or corrections are assumed.

## Four fixed queues

Let *p* denote the frozen memory probabilities, *v* the frozen V9 probabilities and *a* the memory answer. For a probability vector *u*, define the error score *E* = 1 − *u*(*a*). Define *M* = *u*(maybe) for a definite answer and 0 when *a* is “maybe”. These scores approximate risk under a calibration assumption. Their sums can exceed one.

| Queue | Probability vector | First to review |
|---|---|---|
| `loss_gap` | *p* | Smallest gap between the top two entries |
| `plus_one` | *p* | Largest *E* + *M* |
| `plus_two` | *p* | Largest *E* + 2*M* |
| `v9_blend` | (*p* + *v*) / 2 | Largest *E* + *M* |

V9 only informs priority. All four queues retain answer *a*, even when V9 disagrees. Original row order resolves exact ties. Each queue uses nested prefixes at 0 through 50% in five-point steps, then 60, 70 and 80%. Other budgets and alternatives serve as sensitivity analyses. No fitting or threshold search occurs.

## Reading the output

For each budget, `kept_wrong_by_class` and `caught_by_class` partition original errors by reference label. The latter counts errors sent to review. The report also records correct referrals, coverage, and descriptive 95% Wilson intervals on retained accuracy. `main_overlap` isolates the errors in the shared and exclusive portions of the two primary queues.

Equal cost counts every retained error once. Double-maybe cost adds one unit per retained missed “maybe”. Both scales apply to every queue, including the higher-penalty `plus_two` sensitivity analysis. Under `vs_gap`, positive savings mean lower cost than the gap queue at that budget. A favorable weighted cost alone does not satisfy the primary criterion. These illustrative weights carry no clinical or monetary interpretation.

## Reproduction

Run from the repository root with Python assertions enabled.

```sh
python -B scripts/v13_triage.py selftest
python -B scripts/v13_triage.py predict
python -B scripts/v13_triage.py score
python -B scripts/v13_triage.py verify
python -B scripts/v13_triage.py portable
```

The synthetic test uses no study inputs. Prediction checks the prior memory and review seals, reconstructs the original queue and seals the new private rankings before grading can read the key. The public receipt in `results/v13_triage_seal.json` binds the source, protocol and private payload digests. Scoring writes aggregate `results/v13_triage.json`. Verification recomputes from private files. Portable checks aggregate counts, costs, prior baseline and protocol hashes without private files or labels. It cannot independently reconstruct individual rankings.

## Observed results

**The new priority missed its main target.** At 20% referral the gap rule retained 51 errors, 33 of them missed “maybe” answers. Adding one unit of priority to uncertain definite answers reduced missed “maybe” to 32 but left 54 total errors. Double-maybe cost increased from 84 to 86. Neither alternative resolved this tradeoff at 100 referrals.

Effects varied with budget. At 40% review the first alternative left 24 errors including 15 missed “maybe” cases, compared with 26 and 16 for the gap. At 5%, the two-unit variant left 77 errors including 40 missed “maybe” cases, compared with 79 and 43 for the gap. These are exploratory contrasts across many budgets. We retained the gap as default.

[All four policies](v13_triage.json) · [Interactive comparison](https://vahidmonfared.github.io/fourth-core-live/v13.html#review13)
