# When is a second BioASQ reader worth the cost?

This is an exploratory replay of a [screened BioASQ 12b and 13b panel](v12_external.md) with supplied snippets. Earlier V12 readers already ran on the same 152 questions. All forecasts for this replay are fixed before its grading process reads the references. The panel is familiar and offers no independent confirmation of a policy selected after V12. No questions are excluded.

## Frozen protocol

1. Pay the entire measured Fiorillo group cost on all 152 items. The primary first answer uses the [frozen BioASQ 11b calibration](v12_balance.md) at a 0.50 threshold. The secondary answer uses the uncalibrated binary ratio N / (Y + N) at the same threshold. Here Y and N are the frozen reader's published-calibration outputs for yes and no. A tie chooses no. Both heads use exactly the same first pass.
2. With first probability p of no, **ask for the second reader when max(p, 1 − p) is strictly below 0.95**. Extra comparisons use 0.80, 0.90, 0.975, 0.99 and a forced full call at 1.0. Only the first reader controls dispatch. No threshold is fitted on this panel.
3. When dispatched, use the existing V12 binary geometric pool. Multiply each reader's original yes probability by the other's yes probability and repeat for no. Choose no if its product is at least the yes product. The first-stage recalibration is absent from both products. This makes every dispatched decision identical to the full-pool control.
4. Compare each policy with both its own first reader and the always-pool control. Report changes in both directions, wins and losses, exact two-sided McNemar probabilities, accuracy, class metrics, balanced accuracy and macro F1. P-values are descriptive. No equivalence or noninferiority margin was specified.

## Cost accounting

Every BioDecision request in the original experiment actually ran. The replay sums the archived request times and GPU-board joules attached to the skipped indices. It subtracts these sums from the full ledger. Count one first-stage item evaluation per question even though execution was batched. Retain the entire Fiorillo group wall time and board energy, including any cooling within those groups. Add only BioDecision request windows. These are host-observed request durations and GPU-board counters. Startup, second-reader inter-request waits, CPU and display energy, routing overhead and how dispatch affects caching or thermal behavior are outside the estimate. Savings are simulated. A deployment would need a timed rerun before making an end-to-end latency or energy claim.

## Reproduction

~~~powershell
python -B scripts/v13_savings.py lock
python -B scripts/v13_savings.py predict
python -B scripts/v13_savings.py score
python -B scripts/v13_savings.py verify
python -B scripts/v13_savings.py portable
~~~

Lock pins this protocol above the replay results, the scripts, V12 reader receipts and fitted weights. Predict verifies the masked input, both readers, the calibrated probabilities and the exact binary pool. It saves all 152 first probabilities, full second-call traces, selection masks and forecasts in a private archive before sealing its digest. Only score and verify permit reference access after reconstructing the archive and checking its seal. Portable validates the public receipts and aggregate arithmetic without private rows. It cannot rescore individual answers. No command loads a language model or calls an online service.

## Replay results

**The preselected 0.95 calibrated gate would have retained every one of the two-reader decisions while omitting 96 of the 152 BioDecision requests.** Both policies answered 142/152 correctly (93.42%). The 10 errors are identical. Perfect agreement with a reference implementation is different from perfect agreement with the BioASQ key.

| Component | Second-reader calls | Charged seconds | GPU-board Wh |
|---|---:|---:|---:|
| Measured Fiorillo groups, retained in both totals | 0 | 121.99 | 1.741 |
| Measured BioDecision requests, all | 152 | 92.91 | 1.659 |
| Full combined ledger | 152 | 214.90 | 3.400 |
| Simulated primary ledger | 56 | 155.12 | 2.347 |
| Simulated reduction | 96 | 59.78 | 1.053 |

The omitted requests account for 3,790 J. Counting the entire first reader, the projected reduction is 27.82% of the time ledger and 30.96% of the GPU-board energy ledger. The replay charges 208 item evaluations across both readers compared with 304 for the full pool. At the same 0.95 routing threshold, using the raw first-stage ratio required 91 second calls. Recalibration removed 35 of those calls in aggregate while preserving all 152 final decisions. A separate live experiment is needed to confirm realized savings.

Relative to the calibrated reader alone (139/152), the primary gate corrected five answers and lost two (exact paired p = .453). Six decisions changed from no to yes and one from yes to no. Precision for no rose from 89.36% to 97.62% while its recall fell from 84% to 82%. The raw first reader alone had 130/152 correct. The same full pool gained 12 and lost none relative to that weaker baseline. The primary comparison is against the full pool.

### Prespecified controls

Wins and losses compare each route with the stated reference. Every row counts all 152 questions. Columns for time and energy include the same measured first-stage cost.

| First head | Gate | Second calls | Correct | Wins / losses vs full pool | Wins / losses vs first only | Seconds | GPU-board Wh |
|---|---|---:|---:|---:|---:|---:|---:|
| Calibrated | 0.80 | 23 | 141 | 1 / 2 | 3 / 1 | 137.08 | 2.001 |
| Calibrated | 0.90 | 38 | 141 | 0 / 1 | 4 / 2 | 145.20 | 2.164 |
| Calibrated | 0.95 (primary) | 56 | 142 | 0 / 0 | 5 / 2 | 155.12 | 2.347 |
| Calibrated | 0.975 | 74 | 142 | 0 / 0 | 5 / 2 | 166.11 | 2.531 |
| Calibrated | 0.99 | 117 | 142 | 0 / 0 | 5 / 2 | 192.70 | 2.997 |
| Calibrated | Always | 152 | 142 | 0 / 0 | 5 / 2 | 214.90 | 3.400 |
| Raw | 0.80 | 30 | 141 | 0 / 1 | 11 / 0 | 139.72 | 2.072 |
| Raw | 0.90 | 61 | 142 | 0 / 0 | 12 / 0 | 159.11 | 2.400 |
| Raw | 0.95 | 91 | 142 | 0 / 0 | 12 / 0 | 177.04 | 2.717 |
| Raw | 0.975 | 131 | 142 | 0 / 0 | 12 / 0 | 202.08 | 3.157 |
| Raw | 0.99 | 152 | 142 | 0 / 0 | 12 / 0 | 214.90 | 3.400 |
| Raw | Always | 152 | 142 | 0 / 0 | 12 / 0 | 214.90 | 3.400 |

[Protocol fingerprint](v13_savings_lock.json) · [Prediction seal](v13_savings_seal.json) · [All costs, movements and metrics](v13_savings.json)
