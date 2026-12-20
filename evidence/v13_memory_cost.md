# How many answer orders does residual memory need?

## Scope

This is a cost replay of the V13 PubMedQA log-loss selection. That variant already scored 412 of the same 500 examples before the replay was proposed. The primary question is whether a fixed early exit can save BioDecision calls while matching those decisions. Report any changed decisions, gains and losses, including class-specific losses. Count all 500 questions for every method. A score above 410 clears the published 82% number arithmetically. A score of 425 reaches 85%. This reused panel cannot establish prospective generalization or superiority to a system with a different evaluation protocol.

## Frozen starting point

The parent search compared 484 settings on 500 development questions. Recover its lowest pooled out-of-fold negative log likelihood, using the exact three-order geometric mixture and a 64-neighbor residual correction of weight one. For each example, let L be the V9 log score from F, B and Q and let H be the mean of the log probabilities for the ABC, BCA and CAB answer orders, each decoded back into yes, no, maybe. The initial distribution is softmax((L + H) / 2).

Store four groups of three square-root probabilities, scaled by one half, from F, B, L and H. Alongside each 12-number key store three residuals, the one-hot development answer minus its initial distribution. For a new query, sort by descending dot product, breaking ties by development order. Add the mean residual from the first 64 keys, floor every component at 0.00001 and normalize. Full keys have unit norm. In the two-view projection the common change of norm preserves the ordering. The correction uses development examples only. The keys and residuals are private learned data, excluded from the public aggregates.

## Locked comparisons

| Row | Reads used on one query | Retrieval |
| --- | --- | --- |
| v9 | F, B, Q | None |
| geometric | F, B, Q and all three orders | None |
| full | F, B, Q and all three orders | Exact parent loss rule, 64-bit bank |
| single | F, B, Q and ABC | Use ABC in place of H in the query only |
| two | F and ABC | Project the full bank to F and H, use F and ABC in the query and initial mixture, 32-bit bank |
| float32 | Same reads as full | 32-bit keys, similarities and residuals |
| guarded | Start with single, request BCA and CAB only if needed | Primary gate |
| efficient | Start with single or two, request all remaining reads if needed | Secondary gate |

All methods reuse the same fitted residuals. Inference needs no new text features or hidden representations. The replay reads cached arrays for every order to grade the counterfactuals. An early decision depends only on its allowed prefix. A deferred decision is recomputed with the full rule. No question is dropped. The two-view path still requires full development features at training time.

## Development gate selection

Use five stratified folds with each of the original five shuffle seeds 184287 through 184291. A validation query retrieves from its 400 training rows only. Check the full rule's mean number correct and pooled log loss against the parent. Gate margin is the gap between the top two corrected probabilities. Use strict greater-than for exit. Each active candidate must exit at least 30 distinct development questions over the five repeats. A disabled gate uses full directly.

* **Guarded** sets the threshold to the largest single-view margin at which the single and full decisions disagree across the 2,500 development predictions, or zero if there are no disagreements. Disable if the minimum number of exits is missed. This gives zero development decision changes by construction. It does not guarantee future agreement.
* **Efficient** evaluates both prefixes over the 20 cutoffs in the script, including one for no exits. Require no reduction in total correct within any answer class across repeats, no reduction in the mean of five whole-development macro F1 scores and at most 0.01 increase in pooled log loss. Pooled loss uses each question's probability averaged over repeats. Maximize saved reader calls, counting two per single exit and four per two-view exit. Break ties with fewer changes, lower loss, preference for single, then larger cutoff. Counts give each reader equal weight, independent of runtime.

The five predictions of each development question are correlated. The development conditions are design choices rather than independent statistical evidence. No new threshold or model is chosen from the test results.

## Verification and measurement

Run from the repository root, with the original local caches available for the private phases.

```text
python -B scripts/v13_memory_cost.py selftest
python -B scripts/v13_memory_cost.py fit
python -B scripts/v13_memory_cost.py predict
python -B scripts/v13_memory_cost.py score
python -B scripts/v13_memory_cost.py verify
python -B scripts/v13_memory_cost.py portable
```

Fit has access to development data only. Predict has access to the bank, fixed gate specification, sealed inputs and test reader caches without answers. It seals every prediction, per-query read mask, replayed meter totals and repeated timings before grading. Scoring first checks the receipt and recomputes every forecast and mask, then checks the three parent forecasts and the official answer key hash and ordering. Verify repeats the private grade. Portable checks published receipts, counts, confusion matrices, storage, timing arithmetic and cost bounds without access to individual forecasts or labels. It cannot recompute individual paired outcomes or the exact subset energy. The public outputs are results/v13_memory_cost_fit.json, results/v13_memory_cost_seal.json and results/v13_memory_cost.json. The private bank and replay stay in .runtime/v13.

Accuracy intervals use Wilson's method. Paired comparisons to full and V9 count corrections and regressions on the same questions and include exploratory, unadjusted two-sided exact McNemar probabilities. Report multiclass Brier score as the mean sum of squared errors across all three classes. Negative log likelihood uses natural logs. Agreement can stay high while the rare maybe class loses recall.

For the CPU layer, use one numerical thread, one warm-up of each path and nine repeated passes over all 500 cached queries with cyclic starting positions. Report median wall milliseconds and mean thread CPU milliseconds per 500, including retrieval, gating and masks. Thread clocks can be coarse on Windows. Exclude disk I/O, memory-bank preparation, cached log-score preparation, model inference and grading. Bank bytes count dense array payload only, including both arrays for a projected gate with full fallback. They exclude temporary similarity matrices, model weights, software overhead and serialized files.

Rotation seconds and joules sum the original BioDecision API call windows corresponding to the selected mask. Omitted cached calls were actually executed in the earlier experiment. This replay estimates conditional savings only. F, B and Q are counted separately without attributing their energy or latency. Batch effects, startup, cooling, rest-of-system power and a fresh end-to-end GPU run are outside the measurement.

## Measurements
