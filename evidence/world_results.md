# Three regions to forecast a fourth

[Open the comparison](https://vahidmonfared.github.io/fourth-core-live/?case=challenge) · [Analysis plan](world_plan.md) · [PUCH cohort](third_source.md) · [135 rows](world_table.csv) · [Paired statistics](world.json) · [Capacity bounds](world_limits.json)

**On the new melanoma study, a model with just 45 training counts matched the three-state model on total correct forecasts.** Both reached 452 of 576. The two-step logistic model had the highest observed count at 456. The planned comparison against the simple update gave one extra correct forecast, with an interval spanning a loss and a gain. No method earned a general superiority claim.

![Three-cohort comparison with individual methods and uncertainty](world.png)

## What is the problem?

Three regions from a single specimen are visible. Which cell pairs will look closer together or farther apart than expected in a fourth region? Reviewers have eight slots. A large apparent effect can be impossible to check if one cell type becomes rare. Most spatial statistics characterize an observed field. Here, we must also forecast whether a finding will be checkable elsewhere.

The target is a sign on a directed 10-nearest-neighbor graph, summing both directions for unlike pairs. All cells count as neighbors. Five common cell classes give 15 unordered candidate pairs. A correct call requires the hidden region to have at least five expected links under a whole-field random-label reference, a nonzero effect and the predicted sign. The primary yield divides by **all issued slots**. This measures replication of an association under a specified reference. It does not demonstrate molecular signaling, treatment response or patient benefit.

| Study | People | Regions | Cells | Three-state | Simple update | Counts only | Highest observed yield |
|---|---:|---:|---:|---:|---:|---:|---|
| CRC, CODEX | 35 | 140 | 251,028 | 865/1,120 · 77.23% | 859 | 858 | 869 · unshrunk |
| TONIC, MIBI | 37 | 148 | 465,693 | 1,004/1,184 · 84.80% | 1,012 | 1,014 | 1,014 · counts only |
| PUCH, IMC | 18 | 72 | 297,778 | 452/576 · 78.47% | 451 | 452 | 456 · two-step logistic |

The 35 colorectal donors supplied training data. All rotations of a test donor were excluded together in CRC. No fitting used TONIC or PUCH. CRC and TONIC results were known during design. The local prediction plan and code were frozen before scoring PUCH. This was not a public preregistration. V2 remains an original-panel transfer control with missing macrophage evidence on PUCH. The harmonized comparison restricts every ranking to the same 15 options. The earlier 21-pair studies retain their own denominators.

## The small model and the correction

For each pair, store its training frequencies across three states, depleted, enriched and uncheckable. Add one to each count and divide by the sum including pseudocounts. Call these proportions b. Let v be the three counts from the three visible fields. The counts-only probability vector is **p = (6b + v) / 9**. Choose the larger of the depleted and enriched probabilities as the score. Its associated state gives the direction. Rank all pairs, taking eight. Three counts per pair make a 45-number table. The browser calculator reranks when a visible observation changes. Its editable colorectal example illustrates the formula using the full training table and is unsuitable for estimating generalization.

The primary model averages p and softmax(log p + XW). The regularized residual uses visible link support, size, abundance, effects under multiple neighborhood sizes and local-reference summaries. The L2 penalty is 60 times the sum of squared coefficients, with group-excluded training priors. XGBoost, Extra Trees, logistic models, V2 and spatial summaries receive the same eight opportunities. The count model and primary model each got 452 correct on PUCH, but made 60 versus 55 wrong calls and left 64 versus 69 unverifiable. Identical totals do not establish equivalence.

### Can the browser ranking be checked independently?

The [compact JSON model](pocket.json) is 984 bytes with counts, labels and the update rule. The same JavaScript ranker that runs in the demo matched the Python scores within 10⁻¹², with identical directions and ordering across all 3,300 pair forecasts on 220 external fields. The comparison used Node 22.16.0 on one laptop. Across 200 warm batches, the median time per field was 12.36 microseconds and the 95th percentile was 14.77 microseconds. This includes sorting and a checksum. It excludes feature generation, graphs, the UI, the LLM, transport and startup. The [timing record](pocket_bench.json) describes this specific run. Device and competing workloads matter.

## Primary and secondary evidence

- On PUCH the model had 452 correct, 55 incorrect and 69 uncheckable calls. Yield was 78.47% (95% interval 72.40–84.55%). Agreement among the 507 scorable calls was 89.15%. Of 18 people, six had higher yield than the update, nine tied and three had lower yield. The paired difference was +0.17 percentage points (−1.22 to +1.39, exact two-sided sign-flip p = 1.00).
- The two-step logistic model had four more correct calls but eight more errors. XGBoost had ten fewer correct calls. Neither difference is conclusive. After Holm adjustment across the 14 comparisons in the PUCH primary panel, four advantages remained below 0.05. The model delivered 82 more correct than median effect, 113 more than cell-weighted effect, 128 more than pooled ratio and 70 more than our COZIpy adapter. The last difference was +12.15 points (8.33 to 16.32, adjusted p = 0.00055). The graph Z comparison missed this corrected threshold (adjusted p = 0.0592).
- **Stress test.** Forcing all eight choices to be between different cell types reduced PUCH yield to 367/576 (63.72%). Across all three studies this constraint reduced yield by 11.32 to 14.76 points. Requiring at least four different-type choices retained the primary correct count in each cohort. On PUCH 423 of the original 452 successes still passed the tile-conditioned local check. A lost success can reflect either a different sign or insufficient support.
- **A separate policy.** The original selective gate on this 15-pair melanoma panel agreed on 368/411 checkable reports (89.54%). It issued 431 reports and reached 50.74% of 810 checkable questions. Selective agreement is different from eight-slot yield.

Paired 95% intervals use 10,000 whole-person resamples of fixed predictions. P values flip donor-level differences under a symmetry assumption, with Holm adjustment within each cohort and policy. Intervals are pointwise. They omit training variability, annotation uncertainty, selection effects and multiplicity across panels. No inference treats cells or rotations as independent people.

### Where can another model improve?

After scoring, we counted the maximum number of verifiable slots using the hidden data. For each field it is min(8, eligible pairs). This is an optimistic upper bound with perfect knowledge of which pairs are supported and their directions. It is inaccessible at forecast time.

| Study | Correct | Wrong sign | Additional uncheckable slots beyond minimum | Minimum unavoidable | Upper bound |
|---|---:|---:|---:|---:|---:|
| CRC | 865 | 116 | 102 | 37 | 1,083 |
| TONIC | 1,004 | 48 | 91 | 41 | 1,143 |
| PUCH | 452 | 55 | 50 | 19 | 557 |

On PUCH, nine regions had fewer than eight checkable pairs. Of 124 missed opportunities, 19 were unavoidable, 50 were extra unsupported selections, and 55 were direction errors. The 105-slot difference to the upper bound is **not** an expected improvement. For different types only, 30 of 72 fields lacked eight scorable choices. Even perfect foresight would leave 67 slots uncheckable. The bound was added after seeing results, without changing the forecasts.

## Comparison with published work

[COZI](https://www.nature.com/articles/s41467-026-71699-z) measures conditional neighborhood preference. We ran [COZIpy 0.1.4](https://github.com/SchapiroLabor/COZIpy) on each same directed graph with 1,000 permutations, averaged directional Z scores and used the visible mean to rank pairs. We also used an analytic random-label reference on unordered dyads, related to [permutation enrichment in Squidpy](https://squidpy.readthedocs.io/en/stable/_modules/squidpy/gr/_nhood.html) and [analytic enrichment work](https://arxiv.org/abs/2506.18692). This is our graph calculation. We did not run Squidpy. The benchmark target is a whole-field sign, which differs from conditional preference. The difference applies only to our forecasting adapters and outcome.

[CRAWDAD](https://www.nature.com/articles/s41467-024-55700-1) addresses multiscale spatial associations. [Multi-region spatial analysis](https://academic.oup.com/bib/article/25/6/bbae522/7828238) addresses repeated fields within people. The proposed contribution here is combining hidden-field prediction, a review budget, separate accounting for missing evidence and a reference-sensitivity audit across three assays. Each component has precedents. A claim of first use requires a systematic novelty review.

Source measurements by [Schürch et al.](https://doi.org/10.17632/mpjzbtfgfr.1), [Greenwald, Nederlof et al.](https://doi.org/10.5281/zenodo.14112853) and [Xiao et al.](https://doi.org/10.5281/zenodo.6838169). The analysis uses selected regions and supplied annotations. They were generated by the source studies, potentially using information across fields. This is conditional replication after annotation. Sample selection and assay effects are confounded with disease. See the separate [phenotype comparison](phenotype_world.md), [scope test](agent_holdout.md) and [same-machine repeat record](world_repeat.json).
