# How much can a single memory example change?

This is an exploratory stress test following the [loss-selected retrieval result](v13_matched.md). Fix the readers, development bank, 64-neighbor rule, training choices and all 500 test representations. The unseen component of the experiment is the response to memory perturbations. No new test data are implied. Record the alternatives before reading the grading key. No case identifier or index will be public.

## Leave one example out

The reference bank contains 500 entries. Removing an example outside the first 64 does not affect a decision. Removing a selected neighbor replaces it with the 65th entry in stable similarity order. Add (replacement residual − removed residual)/64 to the unnormalized score. Check the resulting 250,000 combinations including unchanged queries. Report the number of distinct questions ever changed, the largest number of switches caused by a single removal, the 500 individual deletion accuracies as a histogram and the number of worse, tied and better runs. Keep every entry in the release, irrespective of this diagnostic.

## Bound for corrected development labels

A label correction moves 1/64 probability mass from at most one class to at most one other class. With keys and all other parameters fixed, a winner's score margin against a rival can shrink by at most 2/64. For b arbitrary label edits, a pre-clipping margin strictly greater than 2b/64, plus a numerical tolerance of 10⁻¹⁰, guarantees an unchanged argmax. Clipping at .00001 followed by normalization cannot remove a unique leading class when three scores sum to one and the largest is at least one third. Report counts at b = 1, 2, 4, 8. This is a sufficient condition and applies only to fixed retrieval with label-only edits. It says nothing about correctness, new articles, modified embeddings or refitting the rule.

## Storage ablation

The [earlier 32-bit replay](v13_memory_cost.md) preserved decisions. Test 8-bit storage of keys, residuals and both. The 12 key entries lie in [0,.5], quantized to round(510 × x) as unsigned bytes. Each of three residuals lies in [−1,1], stored as round(127 × x) in signed bytes. The query and arithmetic remain float64. Decode without retraining or using a learned scale. Stable tie handling is unchanged. The reported bytes count only the stored dense arrays, excluding neural weights, overhead and transient arrays. Recompute neighbor ordering for quantized keys. Primary comparison is both arrays compressed versus the original bank. Measure accuracy, fidelity, macro F1 and class-specific hits separately. No post hoc removal, retraining or adaptation is part of this experiment.
