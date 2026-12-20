# Protecting against extreme probabilities without changing an answer

The loss-selected [memory rule](v13_memory.md) got 412 correct answers but its test log loss rose to .6590 from .6097 for V9. Adding an estimated residual can push a probability below zero. The original rule clips before normalizing. A very small probability on the true class incurs a large negative log score. That suggests a single post hoc intervention to test. We observed the aggregate loss before designing the intervention.

## Fixed calculation

Take each distribution p from the loss-selected rule. Use its 64-neighbor count k and three labels. Apply the same symmetric half-count to every label.

    q(c) = (64 × p(c) + 0.5) / (64 + 3 × 0.5)

This is shrinkage toward the uniform distribution, inspired by a multinomial half-count. The output is not a Bayesian posterior. The 64 neighbors are neither independent draws nor the complete information behind p. We do not search for an optimal pseudocount. This transformation is strictly increasing in p(c) with a common denominator. It preserves the winning label including ties and sets a probability floor of 1/131. The largest possible single log penalty becomes log(131).

Check that all 500 decisions are preserved. Compare log loss, multiclass Brier score, 10-bin fixed-width top-label calibration error, the 0.8 review threshold, counts of true-class probabilities below .001, and paired differences from the unmodified distribution. A changed probability can affect the review queue. Compare the raw number of extreme predictions with the subset where the assigned low probability was for the correct label. Run 100,000 stratified bootstrap draws on the paired differences. Intervals are exploratory. Report any deterioration. Compute metrics separately from the new scores. The offline study does not retrain the reader, validate a probability on an unseen source or modify the stored forecasts.
