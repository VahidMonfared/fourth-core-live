# Can two more reader votes help recognize inconclusive abstracts?

**Full-strength fusion matched 398/500 and recognized six of 55 inconclusive abstracts, up from one.** It also made 52 mistakes among the answers passing a fixed confidence cutoff, compared with 27 for Fiorillo alone. The main fusion rule, fixed at one-third weight, lost four correct answers overall. We retained the original calibrated reader as the primary result.

## What changed?

This exploratory experiment followed the main PQA-L evaluation. We used the published [Fiorillo v0.5 s7_b3 specialist](https://huggingface.co/johanneli/fiorillo-v0.5) and votes from the earlier [Qwen 3B and 7B runs](v7_reading.md). We scored every policy on the same 500 official questions. In the “maybe” column the denominator counts predicted maybes. The reference set contains 55 true maybes.

| Policy | Correct / 500 | Accuracy | Macro F1 | True / predicted “maybe” | Fixed / lost vs Fiorillo | Brier ↓ |
|---|---:|---:|---:|---:|---:|---:|
| Calibrated Fiorillo | 398 | 79.6% | 0.570 | 1 / 3 | — | 0.315 |
| Both votes, weight ⅓ · main fusion rule | 394 | 78.8% | 0.563 | 1 / 3 | 5 / 9 | 0.313 |
| Both votes, weight 1 | 398 | 79.6% | 0.616 | 6 / 10 | 20 / 20 | 0.339 |
| 3B only, weight ⅓ | 394 | 78.8% | 0.564 | 1 / 4 | 2 / 6 | 0.316 |
| 7B only, weight ⅓ | 398 | 79.6% | 0.570 | 1 / 3 | 6 / 6 | 0.311 |

At weight 1, **52 answers changed**. Twenty errors became correct and twenty correct answers became errors. Twelve changed from one wrong answer to another. Compared with Fiorillo, the number of correct “maybe” labels rose by five, while correct “yes” and “no” labels fell by four and one, respectively. The same headline score concealed a different distribution of mistakes. The main fusion rule's exact two-sided paired p-value against the calibrated baseline was 0.424. This exploratory analysis offers no evidence of higher overall accuracy.

## The effect on review workload

We left the acceptance cutoff at 0.80. Each policy's score scale changes, so a common cutoff can admit different numbers of examples. Coverage is the percentage of all 500 examples accepted.

| Policy | Accepted | Coverage | Correct among accepted | Mistakes among accepted | Held for review |
|---|---:|---:|---:|---:|---:|
| Calibrated Fiorillo | 292 | 58.4% | 265 · 90.8% | 27 | 208 |
| Both votes, weight ⅓ | 337 | 67.4% | 299 · 88.7% | 38 | 163 |
| Both votes, weight 1 | 364 | 72.8% | 312 · 85.7% | 52 | 136 |
| 3B only, weight ⅓ | 318 | 63.6% | 284 · 89.3% | 34 | 182 |
| 7B only, weight ⅓ | 334 | 66.8% | 297 · 88.9% | 37 | 166 |

Full strength would send 72 fewer answers for review, with 25 more accepted mistakes. Its higher multiclass Brier score also indicates worse probability estimates. The modeled review counts assume the gate alone selects cases. Nobody adjudicated the held cases here. Always separate a prediction of “maybe” from a decision to defer.

## How the votes enter the score

We estimated a table of ordered votes conditional on the correct label using only 500 development examples. Each question has an ordered pair of labels from Qwen 3B and Qwen 7B. Both choose among yes, no and maybe. Keeping the nine joint outcomes allows the votes to be dependent. For the single-reader controls, the table collapses to three outcomes before smoothing.

For a candidate class *y*, let *nᵧ* denote the development count for that class and *nᵧᵥ* the count of vote pattern *v* within it. Let *K* equal nine for two votes or three for one. Laplace smoothing gives every combination a nonzero probability.

```text
likelihood(v | y) = (nᵧᵥ + 1) / (nᵧ + K)
score(y) = ln P_Fiorillo(y) + weight × ln likelihood(v | y)
```

A softmax across the three scores gives the normalized weights. We take the largest, breaking ties in yes, no, maybe order. For example, both earlier readers chose “maybe” on five of 55 development questions labeled “maybe”, versus 11 of 276 labeled “yes”. Smoothing yields 6/64 versus 12/285. This pattern favors “maybe” over “yes” by a factor of 2.23 at full strength or 1.31 at one-third strength. All readers see related evidence, so this combination can count information twice. The resulting weights need fresh validation before use as confidence estimates.

## Audit and replay

Before applying the new policies, we fixed the scripts, input hashes, weights and evaluation metrics in `results/v9_fusion_lock.json`. The fitting process checked all 1,000 ordered question and context pairs against both staging formats and verified unique question text across the two splits. Its file allowlist excluded the official test key. It wrote aggregate development counts and anonymous predictions to `results/v9_fusion_predictions.json` and sealed their hash before the grading process opened the official key. Earlier aggregate test results were known when the experiment was proposed. This split is reused, and the comparison is exploratory.

Run the portable check with the archived results and Python 3.10 or later.

```sh
python -B scripts/v9_fusion.py --portable
```

It regenerates the 500 predictions per policy using the saved development tables and earlier scores, checks hashes, and verifies internal consistency of the score summary. Regrading requires the original local source files. To verify both fitting and grading locally, run `python -B scripts/v9_fusion.py --verify`. The original separate stages used `--lock`, `--predict` and `--score`, in that order. The code accepts existing outputs only when they match. The summary is `results/v9_fusion.json`.

All computations here reused saved GPU reader outputs on CPU. A new case would require up to two additional reader evaluations. This replay measures no incremental inference latency or energy. The [comparison notes](v9_sources.md) describe the external benchmarks and limitations of this split.
