# Why did XGBoost favor enrichment or expect too little evidence?

**The strongest directional cue was whether the two cells belonged to the same class.** The strongest cue for insufficient evidence was the amount of expected support in the three visible fields. An analyst should check whether an apparent gain comes from favoring easier same-type pairs when the scientific question concerns two distinct cell types.

This post hoc explanation applies to the **XGBoost comparator** in the [V4 evaluation](v4_plan.md). The compact two-step model has a different decision rule. All model fitting and scaling used 37 TONIC primary donors. We explained all 720 candidate pairs across 48 fields from 12 Tietscher donors. The eight-slot selection reproduced the [archived counts](v4.json) of 351 correct, 22 wrong and 11 uncheckable forecasts out of 384.

![Signed feature contributions and the strongest XGBoost interactions on external breast tissue](v4_interactions.png)

## Two outputs with different meanings

XGBoost produces three raw scores before softmax. Call them D for depletion, E₊ for enrichment and U for insufficient evidence. A hidden sign is uncheckable if expected links are below five or the effect is zero.

* **Direction** uses E₊ − D, equal to the natural log of the model probability ratio for enrichment versus depletion. A positive contribution favors enrichment. A negative contribution favors depletion.
* **Insufficient evidence** uses U, the raw score for that class. A positive contribution raises U. Its probability also depends on both other scores. The values below are in model units and cannot be read as percentage points.

The feature ranking uses mean absolute SHAP contributions over all 720 candidates. The low and high columns instead show the **signed mean** at each end of the observed input range. For the binary indicator, 0 means different types and 1 means the same type. For continuous inputs shown here we use the bottom and top quartiles, including ties.

| Output | Feature in the [audit](v4_interactions.json) | Low input | High input | Mean absolute contribution |
|---|---|---:|---:|---:|
| Direction | `same_type` | −0.260 | +1.295 | 0.605 |
| Direction | `weighted_L20_mean` | −0.494 | +0.372 | 0.386 |
| Direction | `weighted_L10_mean` | −0.460 | +0.264 | 0.308 |
| Direction | `weighted_sign_mean` | −0.418 | +0.460 | 0.254 |
| Insufficient evidence | `weight_mean` | +0.514 | −1.323 | 0.890 |
| Insufficient evidence | `log1p_E_min` | +0.074 | −0.421 | 0.185 |
| Insufficient evidence | `log1p_E_median` | +0.177 | −0.099 | 0.131 |
| Insufficient evidence | `sqrt_larger_fraction_mean` | +0.060 | −0.093 | 0.092 |

Each field contributes a support weight **w = E / (E + 5)**, where E is the expected number of links for the pair on the 10-neighbor graph under random labeling. The 10- and 20-neighbor effects use the base-2 log of observed over expected links after adding 0.5 to both counts. The model clips each effect to [−3, 3], multiplies by w and averages over three fields. The weighted sign uses the 10-neighbor sign. The larger fraction is the square root of the larger of the two cell-type proportions, averaged over fields. All feature definitions and their exact order are checked against the original model input function.

## What changed when two signals appeared together?

TreeSHAP separates main effects on the diagonal of the interaction matrix from shared contributions off the diagonal. For each of 1,653 distinct feature pairs, we combine the two symmetric entries before taking the absolute value. Panels C and D show the mean negative and positive parts across all candidates, with zero contribution counted in the opposite part. The sum of the two bar lengths equals the mean absolute joint contribution.

* **Cell identity and the 20-neighbor effect.** The leading directional interaction averaged 0.083 in absolute magnitude (95% interval 0.080–0.086). Among candidates with high 20-neighbor effects, its signed contribution averaged **+0.087** for same-type pairs and **−0.057** for different-type pairs. The latter group included 40 candidates across nine donors. These are observed groups with different compositions. The joint term is only one part of the final score.
* **Mean support and its variation.** The leading interaction for U was between `weight_mean` and `weight_sd`, averaging 0.097 in absolute magnitude (0.089–0.106). With high mean support and low variation, the joint contribution averaged **−0.146**. The model assigned less weight to an uncheckable result through this term.

These interactions describe how a fitted model combines inputs. Shared cell counts, related graph scales and pair labels make some features strongly dependent. No intervention was performed. Neither the feature ranking nor a signed interaction establishes a biological mechanism, physical cell contact or clinical benefit.

## Reproducibility and uncertainty

The script reads the frozen XGBoost constructor parameters, including 160 boosting rounds and depth 3. It fits the original standardized 58 columns on TONIC only. External prediction receives only the pair name and three visible measurement blocks. Held-out outcomes enter the aggregate count check after scoring. The code uses [XGBoost’s native exact TreeSHAP predictions](https://xgboost.readthedocs.io/en/release_2.1.0/python/python_api.html#xgboost.Booster.predict) with approximation disabled.

All 720 candidates and three classes passed numerical reconstruction. We checked the bias plus feature contributions against the raw margins, the rows and columns of the interaction matrix against the individual contributions, and the matrix sum against the margin. The largest absolute discrepancy across all checks, including the two reported outputs, was **1.705 × 10⁻⁶** with a tolerance of 10⁻⁵. The small discrepancy reflects floating-point arithmetic.

The 95% intervals use 10,000 bootstrap draws of 12 whole donors, retaining each person's 60 candidates together. They condition on this trained model, omit training and annotation uncertainty, and do not adjust for inspecting many interactions. The report includes all feature summaries and the top 20 joint terms per output. Subgroups with fewer than 24 candidates or five donors are omitted. The experimental units remain 12 donors.

Run `python -B scripts/v4_interactions.py` after preparing the local TONIC and Tietscher feature tables and V4 results. To redraw the vector figure from aggregates alone, add `--figure-only`. No donor-level or field-level attributions are exported.
