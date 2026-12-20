# Would Fourth Core keep its place on a different sample?

Fourth Core V9 had the highest macro F1 among the 11 fixed runs. It placed first on that measure in **65,044 of 100,000 paired resamples**. The central 95% of those ranks ranged from 1 through 5. A first place in this comparison is sensitive to the sample.

[Rank figure](v13_ranks.pdf) · [Counts](v13_ranks.json) · [Paired comparison](v13_international.md) · [Original dataset](https://pubmedqa.github.io/) · [Ten archived runs](https://doi.org/10.5281/zenodo.21736710)

| Measure | Fourth Core V9 | Mean of ten | V9 minus mean, pointwise 95% interval | First alone | Tied for first | Central 95% of ranks |
|---|---:|---:|---:|---:|---:|---:|
| Accuracy | 80.80% | 78.22% | +2.58 pp [−0.06, +5.22] | 20.782% | 4.426% | 1–6 |
| Macro F1 | .6590 | .6050 | +.0540 [+.0087, +.1001] | 65.044% | 0% | 1–5 |
| Balanced accuracy | 64.99% | 61.78% | +3.21 pp [−0.45, +7.08] | 46.095% | 0% | 1–6 |

Every system has the same weight in the mean. Excluding any one of the ten still leaves an observed margin of at least 2.22 percentage points in accuracy, .0489 in macro F1 and 2.92 points in balanced accuracy. A comparison to the mean says little about the strongest single reader. The intervals are exploratory, unadjusted for the three measures and conditional on these systems. Refer to the [paired tests](v13_international.md) for multiplicity-adjusted comparisons with individual readers.

## Reproduce the rank distribution

Fix all 11 predictions for each question. Exclude the synthetic plurality vote. Within each reference class, draw the original number of items with replacement. Draw an entire vector of 11 predictions together, preserving the correlation between systems. Count repeated prediction vectors and sample their frequencies with a multinomial draw. The original totals are 276, 169 and 55. Recompute all 11 confusion tables on every draw. Rank equals one plus the number with a strictly higher score after rounding to 12 decimals. Count ties separately. Use the 2.5th and 97.5th percentiles. The code pins seed 184287, block size 1,000, archive and reference hashes and reconstructs the original confusion matrices.

This resamples questions from the same set. The procedure does not run the readers again. The resulting frequencies do not give the probability of winning a new competition or a measure of variation across model seeds. All results concern the literature component on a familiar benchmark. No human correction enters any count.

~~~powershell
python -B scripts/v13_ranks.py score
python -B scripts/v13_ranks.py verify
python -B scripts/v13_ranks.py portable
python -B scripts/v13_ranks_figure.py
~~~

The first two commands require the same private inputs as the matched archive comparison. The last two work from aggregate results only.
