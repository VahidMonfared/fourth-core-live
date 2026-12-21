# Paired GPU trial under the same power condition

## Why repeat the cost measurement?

The [live check](v13_guard_live.md) compared a new conditional path to earlier full-model recordings. All 526 conditional calls used external power, versus 1,280 of the 1,500 earlier calls. Cooling and caching also differed. Here the primary endpoint is the relative reduction in **measured board joules inside BioDecision requests** on the same questions under AC power. The other endpoints are request time, batch windows, call counts and label agreement. This is a systems experiment. Full-task correctness remains a separate 500-question estimate.

## Fixed design

Draw 100 distinct positions uniformly without replacement from the 500 masked test inputs using NumPy PCG64 with seed 184287. Keep draw order and form 20 blocks of five. With the same generator shuffle ten full-first and ten conditional-first indicators. Commit the schedule hash before making any trial calls. No reference answers or past test decisions enter this experiment. The design follows knowledge of the earlier whole-panel results.

For every pair run both paths on the same five questions in the same order. Each arm starts with five fresh ABC requests. The full arm always runs BCA and CAB. The conditional arm selects extra orders only when the corrected score gap is no larger than the frozen development threshold. The two arms share cached F, B and Q scores and a read-only memory bank. No output from the first arm is supplied to the second. Both use the same warmed local server, model, options and thermal guard within a pair. Cache state can still carry across arms. Record results separately for both orders. A partially completed pair is repeated together in a new attempt directory. Account for committed pairs only.

## Costs and uncertainty

The call measure sums the per-request times and NVML cumulative energy differences. The window measure sums the batch windows from the [live protocol](v13_guard_live.md), including in-batch cooling but excluding pre-batch waits, disk writes, model startup and CPU routing between batches. The main percentage is 100 × (1 − sum of conditional joules / sum of full joules). Resample whole pairs 20,000 times within each order stratum using seed 184288. Take the 2.5 and 97.5 percentiles of each savings distribution. Also report the number of pairs with lower conditional cost. These intervals describe the blocks on this machine and do not cover other devices, training uncertainty, whole-system energy or cloud pricing.

The 100 paired inputs are a subset of a familiar benchmark. Agreement is measured against the freshly rerun full arm. No key is opened, so this experiment awards no extra correct answers.

## Reproduce

Run `python -B scripts/v13_crossover.py selftest` for a synthetic check. With the prepared private V13 workspace, run the same file with preflight, run, score, verify and portable as separate commands. Only run uses the GPU. The final portable command checks all public arithmetic, confidence intervals, protocol fingerprints and order counts, with no GPU or private inputs.

## Measurements

Both routes ran in the same warmed server session on 100 randomly selected inputs with AC connected. Twenty blocks of five were paired. Ten started with the full reader and ten with the gate. The gated path made 104 BioDecision calls versus 300. **Every decision agreed.** This measures agreement with the full route on the same subset, without assigning any extra correct answers.

| Measurement | Full | Gate | Decrease | Paired 95% interval |
|---|---:|---:|---:|---:|
| GPU energy in requests | 2.422 Wh | 0.837 Wh | 65.45% | 63.50–66.92% |
| Elapsed time in requests | 105.14 s | 36.15 s | 65.61% | 63.85–67.17% |
| GPU energy in batch windows | 4.405 Wh | 1.584 Wh | 64.05% | 58.81–69.00% |
| Elapsed time in batch windows | 319.19 s | 115.11 s | 63.94% | 55.81–71.35% |

Request energy was lower for the gate in 20 of 20 blocks. It fell 65.56% when the full reader ran first and 65.33% with reversed order. The broader window includes in-batch cooling. Only 19 of 20 blocks were faster in that window. Peak recorded request temperature was 79 °C. There were no invalid answers or missing options. Confidence intervals resample pairs within order strata with 20,000 draws. No estimate includes the other cached readers, whole-laptop power, CPU work, startup or between-batch waits. The trial measures one computer and a shared cache. It cannot establish savings versus GPT-4 or any cloud API.

[Measurement details](v13_crossover.md) · [All 20 block pairs](v13_crossover.json) · [Interactive power trial](https://vahidmonfared.github.io/fourth-core-live/v13.html#paired-power)
