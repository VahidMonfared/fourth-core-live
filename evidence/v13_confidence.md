# Can the probabilities improve without changing the answers?

This is a post hoc check on the same 500 questions. The three-width [bootstrap mean](v13_bag.md) reduced aggregate log loss but changed one top answer. Here the hard decision has priority. A confidence estimate that contradicts it should fall back to its own model's probability vector. We knew the earlier aggregates when choosing this experiment. We make no claim of improved calibration on unseen data.

## Decision and eligibility

The incumbent is the 64-neighbor correction with the [common half-count](v13_smooth.md). The alternative consists of the average predictions from exact bootstrap residual averages at 32, 64 and 128 neighbors with the same half-count. If both agree on the largest probability, use the alternative. Otherwise retain the entire incumbent vector. Ties in either vector use the original yes, no, maybe ordering. The switch uses no answers. It preserves all incumbent labels by construction.

Run with the original full-precision development bank and all three BioDecision orders. The calculation reuses the two sealed forecasts. The decision guarantee applies to these arrays. We do not combine the effects of this experiment with compression or the sparse GPU gate.

## Endpoints

Report accuracy, log loss, Brier score, confidence calibration error using ten equal-width bins and the largest log-loss penalty. The primary difference is mean negative log likelihood minus that of the smoothed incumbent. Give paired 95% percentile intervals for that and Brier score from 20,000 replicates, resampling within true class with seed 184287. The intervals address sampling variation conditional on this choice of intervention. They do not account for selecting a promising transformation on this benchmark. Report the number of strictly improved, tied and worse individual losses.

Run `python -B scripts/v13_confidence.py` with selftest, predict, score, verify and portable in that order. The score step verifies prediction identity before reading references. Portable checks validate aggregate arithmetic and the links to the earlier results.

## Observed results

The two forecasts agreed on 499 top labels, leaving one original vector in place. All 500 decisions stayed unchanged. Of the individual losses, 221 improved, 278 worsened and one was identical. The average improved because gains were larger. Mean log loss fell from .56399 to .55392. The paired 95% interval for the difference was −.01811 to −.00278. Brier score fell from .29235 to .29055 with an interval of −.00363 to +.00008, which includes zero. Ten-bin calibration error fell from .06551 to .05524. None of these statistics measures hallucinations in free-form answers.

[Aggregate and intervals](v13_confidence.json)
