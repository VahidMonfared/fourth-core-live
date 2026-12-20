# Secondary consensus check | added before opening the key for grading

The primary 500 and 100 perturbation decisions are already sealed at SHA-256 `3a69923efa87dc89f4a0ceffa3402337fb2b7e5cd78dc8f329b01effc1da3cf1`. The second check was proposed after the primary run began. It is exploratory. No prediction labels or grades have been inspected.

Run all 500 again with the same local model and settings but a new instruction emphasizing study design and statistical interpretation. Present evidence before the question. Allow no access to the first predictions or the key. Do not tune either prompt. Seal the second full run before computing any grade.

Accept a decision only when both prompts return the same definite answer, yes or no. Otherwise abstain. Measure coverage, error fraction among accepted items, correct decisions per 500, the fraction of reference maybe labels deferred, their fraction among deferred questions and corresponding full-run metrics. Compare with each single prompt accepting its own definite answers. Report the number of correct answers deferred. Do not call the resulting selective rate full-test accuracy. Both prompts use one model and can make correlated errors.
