# Can a shared review budget recover missing evidence?

**Sharing the budget raised V5 yield from 663 to 671 correct forecasts in 800 slots.** It also increased wrong directions from 39 to 42. Eleven people gained correct forecasts, ten lost some and four tied. A reviewer who owes each participant the same number of assessments may prefer eight fixed slots.

![Fixed and shared budgets on the primary task and donor permutation checks in all three tasks](v5_budget.png)

[Vector figure](v5_budget.svg) · [Aggregate results and shuffle histograms](v5_budget.json) · Reproduction script

This exploratory analysis was designed after seeing the [fixed V5 results](v5_external.json). In 21 of 100 primary fields, fewer than eight pairs met the evidence rule. A pair needs at least five expected neighbor links under label reassignment and a nonzero difference from the observed count. Hidden labels serve only to score choices and to calculate retrospective bounds. All original V5 models, parameters and tests remain unchanged.

## Where the eight additional successes came from

Every method scored the same 15 candidate pairs. In each study and each simultaneous round, one field was hidden per person. We compared eight slots per field with a shared budget averaging eight and allowing six to ten. The 25 participants in the primary task contributed 100 held-out fields. Their rotations are repeated measurements.

V5 reassigned 71 slots. The original 71 included 42 correct, four wrong and 25 uncheckable forecasts. The new 71 contained 50 correct, seven wrong and 14 uncheckable forecasts. Across all fields, **31 received six slots, nine received seven, 11 received eight, 27 received nine and 22 received ten**.

With perfect advance knowledge of support and direction, fixed lists could reach at most 744 verified successes. Sharing could raise that ceiling to 775. Even that ideal allocation leaves 25 slots without enough evidence. The extra capacity of 31 successful forecasts is an upper-bound difference. The real allocation gained eight.

## Results at the same total cost in slots

Each cell shows the number correct with a fixed budget followed by the number correct with a shared budget. Tasks use disjoint groups. The first number in a column header counts visible fields and the second counts total fields. Changing the number of fields also changes the population.

| Method | 3 → 4, 800 slots | 2 → 3, 3,144 slots | 1 → 2, 5,920 slots |
|---|---:|---:|---:|
| **V5** | **663 → 671** | **2,691 → 2,732** | **4,712 → 4,794** |
| V4 | 656 → 664 | 2,690 → 2,746 | 4,737 → 4,809 |
| TONIC counts | 646 → 652 | 2,649 → 2,695 | 4,697 → 4,816 |
| Two-step logistic | 665 → 674 | 2,698 → 2,727 | 4,724 → 4,793 |
| XGBoost | 654 → 663 | 2,705 → 2,728 | 4,671 → 4,769 |
| Extra Trees | 657 → 674 | 2,681 → 2,723 | 4,664 → 4,742 |
| V5 without context | 662 → 670 | 2,701 → 2,738 | 4,700 → 4,784 |
| TONIC logistic | 661 → 673 | — | — |
| TONIC XGBoost | 644 → 657 | — | — |

The two TONIC-only machine learning controls require three input fields. On that task the highest observed shared totals were 674 for two-step logistic and Extra Trees. The V5 gain varied across studies, with six more in NeoTRIP, two more in Spain and no change in colorectal tissue. On the one-visible-field task, Spain gained 82 while Stanford lost six. In this last task, 121 people gained correct forecasts and 141 lost some. Shared choices depend on the other people present at that moment. These observed changes warrant a separate assessment of review burden and equitable access.

## Do the visible fields carry donor-specific information?

We held the V5 budget at eight per field and reassigned entire donor histories at random inside each study. The table compares each observed yield with the exact mean over all such assignments. A separate set of 10,000 random assignments estimates the central range and upper tail. A range here describes random reassignment. It is not a confidence interval for a population effect.

| Task | People | Own fields | Mean reassigned | Middle 95% under reassignment | Difference in points | Shuffles matching or exceeding own | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| 3 → 4 | 25 | 82.88% | 79.03% | 77.00–81.50% | +3.84 | 3 / 10,000 | 0.00040 |
| 2 → 3 | 131 | 85.59% | 81.35% | 80.50–82.22% | +4.24 | 0 / 10,000 | 0.00030 |
| 1 → 2 | 370 | 79.59% | 77.42% | 76.86–77.97% | +2.18 | 0 / 10,000 | 0.00030 |

Differences use unrounded yields. Matched histories helped on average. They can retain information about assay quality, tissue composition and sampling practice as well as biological organization. The three-to-four difference ranged from −0.17 points in Spain to +9.50 in NeoTRIP. The randomization calculation assumes donor histories are exchangeable within study and field-count group. Unmeasured subgroups or common acquisition conditions can weaken that interpretation. There is no clinical outcome or causal test here.

## Analysis choices

- Replay all models in the V5 external report on the same visible fields and verify their fixed counts. Preserve the original eight slots. Apply the earlier shared rule within each study and omission round separately. Give every participant their six highest scores, then distribute two more slots per participant in aggregate, considering only ranks seven through ten. Resolve exact ties by the existing donor and pair order. Never transfer slots between studies or rounds.
- Compute a retrospective ceiling for each policy assuming perfect knowledge of support and direction. Count the checkable pairs in each target field. A fixed list can recover at most eight. A shared list can recover at most six in the guaranteed portion plus up to four more from each field, capped by the simultaneous round's remaining slots. Hidden measurements enter scoring and this ceiling only.
- In a separate V5 check, keep eight slots fixed. Shuffle entire visible histories among donors in the same study and field-count stratum, keeping all omission rounds aligned. Use 10,000 uniform permutations, allowing chance self-matches. Compare the original count with the shuffle distribution. The one-sided Monte Carlo tail includes ties and one additional observed draw. Apply Holm correction across the three pooled shuffle comparisons only. Every allocation comparison and study breakdown is descriptive.

For a study with n donors, let M[i,j] count correct slots across all rotations when donor i receives donor j's fixed V5 forecasts. Forecasts depend only on the supplied visible fields, so moving a forecast block gives the same result as recomputing it from the assigned histories. The matched count is the matrix trace. The exact expected count is the sum of all entries divided by n. Add counts across studies before dividing by total slots. No individual matrix is exported.

Run `python -B scripts/v5_budget.py` from the repository root after the standard V5 analysis has built its local field summaries. The script checks all archived fixed counts and verifies that every primary shared allocation matches the original V4 routine. It uses one CPU worker. Run `python -B scripts/v5_budget.py --plot-only` to draw the figure from aggregate reports.
