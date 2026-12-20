# What a three-question tree can explain

On the [Tietscher breast IMC study](fourth_source.md), the tree gave the same direction as V4 on **693 of 720 candidate pairs (96.25%)**. Yet it chose only **277 of the same 384 slots (72.14%)**. Direction agreement alone would have hidden an important cost of simplifying the model.

Use this tree to explain how history and visible evidence affect priority. Keep V4 for the actual shortlist. The tree gives a fixed direction to each cell pair, even when the tissue evidence changes. V4 can change direction. Both methods forecast a pattern of spatial neighbors in another measured field. A predicted excess of links does not establish cell communication or a treatment effect.

![Decision tree, fidelity to V4 and outcomes in two held-out groups](v4_tree.png)

Vector figure · [Full thresholds and numerical report](v4_tree.json) · Reproducible script

## Walk through one pair

Here is an example using the published [V4 training counts](v4_model.json). Among the 148 primary TONIC training fields, CD4–tumor links were below expectation in 141, above in two and uncheckable in five. Add one to each supported direction for smoothing. The pair's history of extra links is then (2 + 1) / (141 + 2 + 2) = 2.07%.

1. Is that history at most 48.63%? Yes. Every leaf on that side favors fewer links.
2. Is it at most 25.66%? Yes. Use the far-left branch.
3. Do all three visible fields have at least five expected links and a nonzero effect? If yes, the tree assigns 94.13% to fewer links with sufficient evidence in the next field. With fewer supported fields it assigns 68.13% to that same outcome.

These percentages are averages of the teacher's probabilities within each leaf. They refer to a spatial statistic, and they have no interpretation as individual patient risk. In particular, the 94.13% leaf score does not mean the branch reproduced in 94.13% of new fields.

## Read the eight rules

For each pair, let **H** be its smoothed historical enrichment fraction above, **S** the number of supported visible fields, and **M** the median expected link count in the three visible fields. Each row gives the more probable of the two supported directions and its joint probability. A leaf can assign most of its probability to insufficient evidence. Such a prediction receives a low priority. Choose the eight largest scores in a field, breaking ties in the fixed panel order. Use the JSON for exact thresholds.

| Pair history H | Visible evidence | Direction | Priority score | Uncheckable |
|---|---|---|---:|---:|
| ≤25.66% | S ≤ 2 | Fewer | 68.13% | 26.58% |
| ≤25.66% | S = 3 | Fewer | 94.13% | 2.31% |
| >25.66% to 48.63% | S ≤ 2 | Fewer | 45.97% | 25.64% |
| >25.66% to 48.63% | S = 3 | Fewer | 58.04% | 7.94% |
| >48.63% | M ≤ 5.593 and S = 0 | More | 17.82% | 80.33% |
| >48.63% | M ≤ 5.593 and S ≥ 1 | More | 34.26% | 61.43% |
| >48.63% to 70.60% | M > 5.593 | More | 59.18% | 3.47% |
| >70.60% | M > 5.593 | More | 80.91% | 15.56% |

## Fidelity to the teacher

Fidelity compares model outputs without looking at the hidden measurement. Direction compares the two supported classes even when uncheckable has the largest probability. Three-state agreement compares the most probable class including uncheckable. Rank correlations use midranks for ties within each field, then average across fields.

| Test | Tietscher, 12 people | TONIC extension, 3 people |
|---|---:|---:|
| Same direction across all candidates | 693 / 720 | 175 / 180 |
| Same most probable state | 671 / 720 | 167 / 180 |
| Mean absolute priority score error | 0.0927 | 0.0736 |
| Mean total variation between three-state distributions | 0.1062 | 0.0871 |
| Mean field-level Spearman correlation | 0.729 | 0.856 |
| Pair overlap at eight | 277 / 384 | 84 / 96 |
| Same pair and direction at eight | 277 / 384 | 82 / 96 |
| Fields with all eight pairs identical, ignoring order | 9 / 48 | 4 / 12 |
| Tree ties across ranks eight and nine | 31 / 48 | 8 / 12 |
| V4 ties across ranks eight and nine | 0 / 48 | 0 / 12 |

The tree has eight distinct scores, so the fixed tie rule can affect selection. In Tietscher, V4 changed the predicted direction across fields for three of the 15 pairs. In the extension it did so for two. The tree changed direction for zero pairs in either group.

## Verification against the held-out field

Each hidden field has 15 candidates and each method spends eight slots. A claim is correct only if the hidden field supports the test and the direction matches. Yield divides correct by eight per field, including all failed and uncheckable slots. Checked agreement excludes uncheckable slots. Coverage divides checked selections by all checkable candidates, 598 in Tietscher and 135 in the extension.

| Cohort and method | Correct | Wrong | Uncheckable | Yield | Checked agreement | Coverage |
|---|---:|---:|---:|---:|---:|---:|
| Tietscher V4 | 344 | 20 | 20 | 89.58% | 94.51% | 60.87% |
| Tietscher tree | 312 | 24 | 48 | 81.25% | 92.86% | 56.19% |
| TONIC extension V4 | 85 | 10 | 1 | 88.54% | 89.47% | 70.37% |
| TONIC extension tree | 86 | 9 | 1 | 89.58% | 90.53% | 70.37% |

**Where did the 32 correct selections go?** In Tietscher, the models agreed on the sign of all 277 shared selections and confirmed the same 248. Among the 107 selections unique to each, V4 got 96 right and the tree got 64. Across the 384 slots, the tree incurred 28 additional uncheckable calls and four additional wrong directions. The entire difference in this study arose from which claims entered the shortlist.

The paired V4 minus tree yield difference was **+8.33 percentage points** in Tietscher (95% donor bootstrap interval +4.17 to +12.24, 9 donors higher, 1 tied, 2 lower). In the TONIC extension it was **−1.04 points** (−6.25 to +3.13, one higher, one tied and one lower). With only three participants the latter estimate is descriptive and the bootstrap distribution is very coarse. Do not pool the two studies. These exploratory comparisons do not support a universal claim about distillation.

## Reproduction and limits

Run `python -B scripts/v4_tree.py` at the repository root after preparing the V4 inputs and teacher. A single multi-output CART regression tree uses squared error, maximum depth three, at least 40 candidate rows per leaf and seed 184287. These settings were fixed before testing this tree. Its 2,220 training rows are 37 TONIC primary donors × 4 rotations × 15 pairs. The training targets are the frozen V4 probabilities for depletion, enrichment and insufficient evidence on the same development data. The fitted teacher uses full training priors for distillation. This is an in-sample mimic fit. No training accuracy is offered as independent evidence.

Seven candidate inputs were the two smoothed pair priors, counts of supported and supported-positive fields, and medians of expected links, global log₂ effects and local log₂ effects. The fitted tree selected three. A feature omitted by this tree can still matter for V4. The tree summarizes behavior and cannot identify a biological mechanism. The script checks that the exported tree exactly replays scikit-learn predictions, then applies the same rank and verification functions as V4. Selection precedes use of the hidden truth. Intervals use 10,000 paired whole-person resamples with seed 184287 and condition on fitted models. The extension uses different participants from the same TONIC archive. Tietscher is a separate study with different acquisition and labeling. Only aggregate results and model parameters are released.
