# Does the grid origin change a spatial interpretation?

**In colorectal CODEX, 200 of 258 apparent reversals disappeared under at least one grid shift.** The observed cell pairs and all neighbor edges stayed fixed. Only the tile boundaries used to calculate expected contacts moved. In breast IMC, 8 of 22 apparent reversals disappeared. This sensitivity analysis concerns the local explanation. The original forecasting rule and all its outputs remain unchanged.

[Download the figure](v8_offsets.pdf) · [Vector artwork](v8_offsets.svg) · [Aggregate data](v8_offsets.json)

![Comparison across both cohorts and three visible fields from P18](v8_offsets.png)

## Two studies, one analysis

The unit is one measured field and one unordered cell-type pair, counted once across rotations. [Schürch et al.](https://doi.org/10.17632/mpjzbtfgfr.1) supplied colorectal CODEX data from 35 donors with four fields each and 21 pairs. The [Tietscher et al. protein panel](https://doi.org/10.5281/zenodo.4911135) supplied breast IMC data from 12 donors. The [existing adapter](fourth_source.md) takes four fields per donor and 15 pairs, excluding the unmapped macrophage class. Both analyses retain other cells in the background.

| Question | Colorectal CODEX | Breast IMC |
|---|---:|---:|
| Global and all 16 local expectations ≥ 5 | 2,445 / 2,940 | 595 / 720 |
| Both positive and negative local signs | 560 / 2,445 · 22.9% (20.2–25.6%) | 30 / 595 · 5.0% (3.1–7.1%) |
| Local scores reach both ≤ −0.1 and ≥ +0.1 | 149 / 2,445 · 6.1% | 8 / 595 · 1.3% |
| Local direction opposes global at original origin | 258 / 2,445 · 10.6% | 22 / 595 · 3.7% |
| Opposes global at any origin | 618 / 2,445 · 25.3% | 44 / 595 · 7.4% |
| Opposes global at every origin | 58 / 2,445 · 2.4% | 14 / 595 · 2.4% |
| Original reversals that disappear at some shift | 200 / 258 · 77.5% (71.3–83.3%) | 8 / 22 · 36.4% (20.0–55.6%) |

At individual origins, the colorectal reversal count ranged from 251 to 295. Those similar totals conceal changes in *which* pairs reverse. A researcher who trusts the original grid alone would also miss 360 of 2,187 initially agreeing records that reverse elsewhere. The ±0.1 log₂ margin gauges how many changes extend beyond a small neighborhood of zero. It has no clinical interpretation.

## Walkthrough with P18

Select **B × CD8**, holding out **35_A**. Each row uses a different visible field. The score is log₂((observed + 0.5) / (expected + 0.5)). A positive sign means more directed contacts than the chosen reference expects.

| Visible field | Observed | Global score | Local score range | Origins opposing global |
|---|---:|---:|---:|---:|
| 35_B | 91 | +0.610 | +0.125 to +0.426 | 0 / 16 |
| 36_A | 591 | −0.087 | −0.094 to +0.056 | 5 / 16 |
| 36_B | 93 | +0.584 | −0.782 to +0.153 | 13 / 16 |

The original grid reverses the interpretation in both 36_A and 36_B. The shifts show different degrees of sensitivity. The three global signs already disagree, so the original agent defers for human review. The additional check neither reveals the reserved field nor votes on the forecast.

## Method and limits

1. Use author coordinates and labels before display rounding. Fix each cell's ten directed nearest neighbors, with equal distances ordered by source row. The global expectation uses random assignment of the field's labels without replacement.
2. On each axis, assign tile index `floor(4 × (coordinate − min) / (max − min + 1) + shift)`. Cross all shifts in {0, ¼, ½, ¾} in x and y. Additional partial edge tiles stay separate with no wraparound. Arrays list x in the outer loop and y in the inner loop.
3. For each ordered tile pair i,j, multiply its edge count by the chance of labels u,v after shuffling labels independently within tiles. With nᵢ cells and cᵢᵤ cells of type u, this probability is `c[i,u] × (c[j,v] − I[i=j and u=v]) / (n[i] × (n[j] − I[i=j]))`. Skip empty edge strata. Sum both orientations for distinct labels. This computes the exact permutation mean without Monte Carlo noise.
4. A reversal requires strict opposite signs of observed minus expected under the global and local references. Exclude any supported record with an absolute difference ≤ 10⁻⁸ at any reference. Both studies had zero such ties. For each fraction, draw donors with replacement 10,000 times within study (seed 184287), retaining all records per donor. Recompute the pooled count ratio per draw and report 2.5th and 97.5th percentiles.

All origins carry equal weight. The 13/16 figure counts dependent grid configurations and cannot estimate the probability of a biological interaction. Tissue, acquisition, field selection and label panels differ across studies. The comparison cannot isolate their effects, establish clinical validity or rank prediction methods.

## Reproduction

The [machine-readable results](v8_offsets.json) include the full 17-bin histogram for zero through sixteen opposing origins, per-origin counts, intervals and only the three visible example fields. The portable check needs Python alone. Full replay needs NumPy, SciPy, pandas, requests and the public input tables.

```powershell
python -B tests/v8_offsets.py --portable
python -B scripts/fetch.py
python -B scripts/fourth.py --fetch
python -B tests/v8_offsets.py --full
```

The full test enumerates all label permutations of a small graph, then recomputes both analyses and compares the entire result. It checks original observed, global and local expected counts against the sealed CODEX archive and the original IMC graph implementation, plus the IMC cache when available. Run `python -B scripts/v8_offsets.py` to regenerate the JSON. No model fitting, GPU, or remote inference is involved.
