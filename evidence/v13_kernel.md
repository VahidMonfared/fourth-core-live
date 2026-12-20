# V13 · Does a neighborhood reveal systematic overconfidence?

**One primary forecast** combines the development log-loss winner from V13 memory with a smooth local recalibration. The evaluation counts the top answer on **all 500 PubMedQA test questions**, including every uncertain answer. The primary comparison is against the same hard-neighbor log-loss rule. The incumbent, the smooth rule by itself, and its uncorrected input are descriptive controls. No test outcome chooses the primary or changes a forecast.

The motivation comes from the earlier aggregate difference between development objectives. This follow-up reuses the same public benchmark and is exploratory. An independent panel would be needed to confirm a gain.

## The correction

Suppose a reader already predicts a high rate of “yes” near a question. The fraction of nearby answers labeled “yes” alone tells us little about its error. We compare that fraction with the reader's own expected rate on exactly those neighbors.

For query similarity `s_i` to each available development row, define `gap_i = max(s) − s_i`. The bandwidth is the kth smallest gap, floored at 1e−7. Normalize `exp(−log(8) × gap_i / bandwidth)` over the training rows to obtain weights `w_i`. At an untied kth neighbor the weight before normalization is one eighth of the nearest weight whenever the floor is inactive. All rows participate in the kernel. No test question serves as another test question's neighbor.

For each answer class c, compute

~~~text
N_eff = 1 / sum_i w_i²
O_c   = sum_i w_i × 1[label_i = c]
E_c   = sum_i w_i × P_i(c)
gain  = ((N_eff × O_c + tau/3) / (N_eff × E_c + tau/3)) ^ power
Q(c)  ∝ max(P_query(c), 1e−15) × gain
~~~

Equal observed and expected rates yield unit gain. Adding the same pseudocount to both rates pulls the ratio toward one when a few examples dominate. Effective sample size here is a shrinkage heuristic. It does not establish independent observations or Bayesian coverage.

## Locked development procedure

1. Rebuild the hard-neighbor loss control from the 484-recipe V13 memory development receipt. Check its pooled out-of-fold log loss to 1e−10. Use the same 500 development rows and five stratified five-fold partitions with seeds 184287 through 184291. For each validation question, only its 400 training neighbors may supply labels.
2. Evaluate 288 smooth recipes. In order, vary the similarity used by V13 memory (hashed question, hidden state, probability, combined), bandwidth rank (16, 64, 128), pseudocount mass (3, 12, 48), power (0.5, 1), and starting probabilities (incumbent, mean, geometric, mixed). For every row, average its five out-of-fold probabilities before taking the log. Select the smallest mean negative log probability of the true class, breaking ties by first occurrence.
3. Choose a continuous weight `t` in [0,1] minimizing that same development objective for `(1−t) × hard + t × smooth`. Floor each pooled true-class probability at 1e−15 before optimization. The derivative is monotone. Check the endpoints and use 56 bisections for an interior optimum. Exact ties favor the hard rule. This guarantees no higher **fitted development loss** than either endpoint. The selectors and mixing weight use the same development labels, so this loss is optimistic and gives no guarantee about test accuracy.
4. Freeze the recipe and weight. Apply both components with all 500 development neighbors to each masked test item. Seal all five arms together. Use the largest probability with ties in yes, no, maybe order. The score command reproduces the fit and sealed predictions before allowing access to the official key. No previous test evaluation rows, archived model answers, or other model calls enter the fit or forecasts.

## Reproduction

From the project root with the V13 memory development fit and its original local inputs already available, run each command in a separate process.

~~~powershell
python -B scripts/v13_kernel.py selftest
python -B scripts/v13_kernel.py fit
python -B scripts/v13_kernel.py predict
python -B scripts/v13_kernel.py score
python -B scripts/v13_kernel.py verify
python -B scripts/v13_kernel.py portable
~~~

The script uses one CPU thread for numerical libraries and reuses cached model features. This removes additional inference calls for this experiment. The cost of producing those features still matters in deployment. The script makes no energy or speed claim.

The public files are `results/v13_kernel_fit.json`, `results/v13_kernel_seal.json`, and `results/v13_kernel.json`. The item-level payload stays in `.runtime/v13/kernel_out.json`. Existing files must match byte for byte. Portable verification checks public receipts, recipe choice, class matrices, derived counts, Wilson intervals, and paired arithmetic. Full verification also checks private predictions, the official key, and probability metrics. Python's audit hook is an accidental-read safeguard.

Read `models.primary` first. Its `vs_loss` field counts paired wins and losses against the hard control. The `paired` field compares with V9. Exact two-sided McNemar p-values are descriptive and unadjusted for the wider sequence of experiments. The confidence gate is a secondary diagnostic. Every reported primary accuracy uses 500 as the denominator.
