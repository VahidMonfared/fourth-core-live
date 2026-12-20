# Exploratory V5 comparison with two spatial statistics

## Scope

These comparisons extend the [V5 plan](v5_plan.md) after its original reference set was fixed. They are descriptive, outside the prespecified family of tests. The two forecasting adapters follow the existing [common-panel protocol](world_plan.md) without fitting, model selection or threshold adjustment. They use only the four-field stratum of the external [QUICHE release](https://doi.org/10.5281/zenodo.14290163) and [stage III colorectal imaging release](https://doi.org/10.5281/zenodo.13901180). No two- or three-field participant enters this analysis.

## Findings

Across **25 participants, 100 fields and 385,663 cells**, V5 confirmed 663 of 800 issued predictions. The COZI adapter confirmed 585 and analytic Z confirmed 646. Stanford had no qualifying four-field participants. We kept its smaller specimens outside this analysis.

| Source | People | Available slots | V5 correct | COZI adapter correct | Analytic Z correct |
|---|---:|---:|---:|---:|---:|
| NeoTRIP | 5 | 160 | 103 | 85 | 93 |
| Colorectal IMC | 14 | 448 | 426 | 387 | 419 |
| Spain | 6 | 192 | 134 | 113 | 134 |
| **Combined** | **25** | **800** | **663** | **585** | **646** |

| Method | Correct yield | Wrong direction | Uncheckable | All eight correct |
|---|---:|---:|---:|---:|
| V5 | 82.875% | 39 | 98 | 47 of 100 fields |
| COZI adapter | 73.125% | 81 | 134 | 27 of 100 fields |
| Analytic Z | 80.750% | 33 | 121 | 49 of 100 fields |

V5 had a 9.75 percentage point advantage over the COZI adapter (paired 95% interval +6.88 to +12.75). Twenty people had more correct slots with V5, four tied and one had fewer. Against analytic Z the difference was 2.125 points (+0.375 to +3.875), with 12 higher, ten tied and three lower. Spain tied on the total number correct against analytic Z.

**The choice of objective matters.** Relative to analytic Z, V5 had 23 fewer unsupported predictions but six additional errors in direction. Its net gain was 17 correct slots. Analytic Z gave two more perfect lists. Both spatial controls selected six exact-zero scores and had a tie across ranks eight and nine in three fields. V5 had no such ties.

## What was run

The [published COZI method](https://www.nature.com/articles/s41467-026-71699-z) measures conditional cell-neighbor preference. We ran the actual [COZIpy 0.1.4 implementation](https://github.com/SchapiroLabor/COZIpy) with 1,000 permutations on each directed ten-nearest-neighbor graph. The package defaults leave all labels free to permute and apply no additional normalization by cell count. Within each source, the seed is 184287 plus the zero-based lexicographic rank of the selected field name. A symmetric pair receives the mean of the two directional Z values. An absent cell class contributes zero.

The second reference computes a Z statistic directly for the pooled observed edge count under uniform reassignment of the observed cell labels to graph vertices. It calculates the finite-population mean and variance, accounting for reciprocal edges and pairs of edges sharing one vertex. It assigns zero for a null standard deviation at most 10⁻⁶. The graph implementation has an independent exhaustive tiny-graph check. This analytic reference uses no simulation.

For each held-out field, average the signed statistic for a pair across the **three visible fields**. Rank the 15 pairs by the absolute value of this mean and retain eight. A positive mean predicts enrichment. A negative or exact zero mean predicts depletion, following the prior adapter. Ties follow the fixed panel order. Forcing a score to zero is a convention under missing labels and is one reason to report zero-score selections. The statistics alone generate no probability of sufficient support in the next field.

Verification uses the original V5 task. A correct prediction requires at least five expected links in the hidden field, a nonzero observed-minus-expected count and matching direction. A wrong sign and an uncheckable prediction both consume a slot. All four rotations of a participant remain together. Each contributes 32 slots. The pooled estimate weights participants equally. Percentile intervals use 10,000 paired participant bootstrap draws within source with seed 184287. The intervals condition on these sources and the fitted V5 model. Sparse source strata limit precision.

These are our adaptations to forecasting an unseen field. COZI's conditional preference has a different scientific target from this whole-field check. The comparison cannot rank the original methods for detecting actual cell interactions, infer causality or establish a general advantage across studies.

## Reproduction and integrity

Prepare the public inputs through `scripts/v5_fetch.py` and `scripts/v5_data.py` and use the released V5 three-visible-field model. Install the research dependencies including COZIpy 0.1.4, or use the exact pinned local wheel recognized by `world_graph.py`. From the repository root, run

```powershell
python -B scripts/v5_cozi.py --prepare nt crc spain stanford --workers 2
python -B scripts/v5_cozi.py --summarize
```

The preparation step accepts one or several sources, so a completed source need not be run again. It checks the source and reference array digests. It repeats the original field selection and verifies every value of the nine reference features, including observed and expected counts, by exact equality. It independently checks observed counts from the directed graph. The analytic expectation uses a different order of floating-point operations, so its maximum discrepancy must be below 10⁻⁹. Eligibility and direction checks must agree exactly after resolving near-integer rounding. A perturbation check replaces all statistics for each omitted field and verifies its corresponding three-field prediction stays identical.

Per-field artifacts stay under ignored `data/v5/`. The [aggregate report](v5_cozi.json) records code and source hashes, denominators, wrong and uncheckable selections, complete shortlists, ties, zero-score selections, and paired intervals. The driver publishes no individual identifiers, observations or predictions.

All nine features matched exactly for each of 1,500 field–pair combinations. The largest independent analytic expected-count residual was 7.28 × 10⁻¹². Eligibility and direction matched throughout. V5 counts, perfect lists and intervals matched the [primary report](v5_external.json) in each contributing source and overall.
