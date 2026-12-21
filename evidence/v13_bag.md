# Can bootstrap averaging stabilize a sharp neighbor cutoff?

The [64-neighbor correction](v13_memory.md) assigns the same weight to the first and 64th neighbors and zero to the 65th. Slight differences around that cutoff could change an answer. This experiment replaces the hard cutoff with the average residual over every possible bootstrap resample of the **development** bank. The calculation uses the frozen reader scores from [the cost study](v13_memory_cost.md). It requires no additional reader calls.

## Comparison fixed before grading

Compare **bag64** with **standard64** on all 500 official PubMedQA test items. The primary outcome is the paired change in the number of correct answers. Also report precision, recall and F1 by class, macro F1, balanced accuracy, mean negative log likelihood in natural units and mean three-class Brier sum. Show 95% Wilson accuracy intervals and two-sided exact McNemar probabilities for differences in accuracy. The tests are exploratory and unadjusted. The team has repeatedly used this benchmark and already knows the reference reader's aggregate performance.

Keep the 500 original development keys and residuals fixed. Use the same reader inputs, rotations, geometric pool and class order as the reference. For each query, sort development rows by decreasing dot product with the query key. Break ties by original development order, including ties in resampled banks. Multiple copies of a row contribute separately.

## Exact calculation

For a development bank of size n, draw n rows independently with replacement. The count Xᵣ of draws from the first r ranked rows has a binomial distribution with n trials and probability r/n. Among the first k neighbors of the resampled bank, exactly min(k, Xᵣ) come from those r rows. The contribution from rank r is the difference of successive counts. Linearity gives its expected weight in the average residual.

    wᵣ = [E min(k, Xᵣ) − E min(k, Xᵣ₋₁)] / k

To avoid subtracting two nearly equal floating-point values, define the integer total shortfall over the nⁿ equally likely ordered draws.

    D(r) = ∑ⱼ₌₀ᵏ⁻¹ (k − j) C(n,j) rʲ (n − r)ⁿ⁻ʲ
    wᵣ   = [D(r − 1) − D(r)] / (k nⁿ)

The numerators are nonnegative and sum to k nⁿ. The code computes these integers exactly and converts the ratios to float64 once. Very small tail coefficients can round to zero. The same weights apply at every query because they depend only on rank, n and k. There is no random sampling in production.

For a width k, add the weighted development residual to the uncorrected geometric pool. Floor each component at 0.00001 and normalize. This averages the **residual before clipping**. The result can differ from the average of separately clipped forecasts or a majority vote over resampled decisions.

| Name | Rule |
|---|---|
| standard64 | Original arithmetic mean of the first 64 residuals |
| bag64 | Expected bootstrap residual with k = 64, primary |
| bag_mean | Arithmetic mean of the corrected distributions for k = 32, 64 and 128, normalized |
| bag_median | Componentwise median of those three corrected distributions, normalized |

Apply the [common half-count](v13_smooth.md) to each resulting distribution p using q = (64p + 0.5) / 65.5. This preserves every winning class. The control is the smoothed version of the previously selected loss rule. Neither secondary variant replaces the primary based on these test results. A change in this study cannot establish a world ranking or prospective clinical performance.

## Reproduction

From the prepared project root, run each step in a separate process.

~~~powershell
python -B scripts/v13_bag.py selftest
python -B scripts/v13_bag.py predict
python -B scripts/v13_bag.py score
python -B scripts/v13_bag.py verify
python -B scripts/v13_bag.py portable
~~~

The synthetic test counts every ordered bootstrap sample for each bank size from one to six at all legal widths. It also tests tied keys, clipping, smoothing and production weight constraints. Prediction blocks network, reference and evaluation-report access. It saves four private probability arrays, then seals the protocol and their digest. The grader reproduces the forecasts and checks the seal before opening the previous forecasts and official key. The public aggregate contains counts indexed by reference, control answer and candidate answer. Portable mode checks those counts, reconstructs paired and class metrics and compares control loss with the earlier smoothed report. Verifying the candidate probability losses themselves requires the full private run.

## Observed results

Exact bagging at width 64 matched all 500 decisions. Its log loss was .56297 versus .56399 after the same half-count for both. Brier score rose slightly from .29235 to .29263. Combining three widths by mean or median cost one correct answer. Their respective log losses were .55407 and .55861. We preserved the original label rule and studied [confidence with a disagreement check](v13_confidence.md) separately.

[All four arms](v13_bag.json)
