# What happens if one tissue core is unavailable?

**For nine of 35 patients, omitting one region could change the predicted immune phenotype.** The combined model switched its classification in 12 of 140 omissions. Nine switches turned a correct prediction into an error and three corrected an error. Seven of the nine affected people belonged to the CLR group and two to DII.

![Patient-level shifts after a single omission and uncertainty across three sampling conditions](three_core.png)

This is a **post hoc descriptive stress test** of the original phenotype analysis. The model classifies Crohn’s-like lymphoid reaction (CLR) versus diffuse inflammatory infiltration (DII). The separate hidden-core study asks whether a spatial association repeats. These two endpoints require different interpretations.

## Same model, fewer regions at inference

| Regions shown | Possible subsets per patient | Combined ROC AUC (95% interval) | Balanced accuracy | Patients with any change from four cores |
|---|---:|---:|---:|---:|
| Two | 6 | 0.840 (0.747–0.914) | 77.1% | 13/35 |
| Three | 4 | 0.904 (0.813–0.970) | 84.0% | 9/35 |
| Four | 1 | 0.948 (0.853–1.000) | 88.4% | Reference |

We refit each original model on four-core summaries for 34 people and applied that same fit to the excluded person's full sample, all six pairs and all four triples. No thresholds, features or training settings changed. The combined model uses cell composition and contact statistics. A score at least 0.50 indicates CLR. The script checked exact equality with all 175 original four-core and 1,050 original two-core scores across the five models. The stored metrics and intervals also matched exactly.

**Example.** For P06, the four-core score was 0.782. Leaving out core 11_A changed it to 0.108. Leaving out any other core gave 0.857–0.890. A reviewer could examine this region before relying on the full-sample result. Its specific tissue architecture cannot be inferred from the identifier. P06 was selected for illustration in the prior analysis.

For each CLR–DII patient pair we averaged the ranking statistic over every combination of the possible subsets, assuming uniform sampling. With three cores, the combined ROC AUC was 0.064 higher than with two (paired 95% interval +0.043 to +0.092) and 0.043 lower than with four (−0.079 to −0.016). Composition alone reached 0.895 with three cores. The incremental difference from adding contacts was +0.009 (−0.031 to +0.055).

All 5,000 stratified bootstrap draws retain each person's correlated observations together and hold trained scores fixed. Only 35 people were studied. The number of ways to change a prediction differs between two and three cores, and the classifier was trained with four. These data do not establish a recommended biopsy count. The 140 omission records, [model comparisons](three_core.json) and vector figure reproduce with `python scripts/three_core.py` from the project root.
