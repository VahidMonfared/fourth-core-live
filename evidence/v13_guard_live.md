# Can the memory gate skip real GPU work?

## Question

In the earlier V13 replay, the guarded memory reader matched every decision of the three-order teacher while using 524 of 1,500 cached BioDecision calls. This follow-up tests whether the same routing rule works on freshly generated scores. All 500 PubMedQA test questions stay in the denominator. The expected call count and previous agreement are observations, never constraints on this run. This is an execution check on a reused panel. There is no new independent test set.

## What runs

1. Verify the frozen memory study, development gate, 64-neighbor residual bank, masked inputs and V9 feature archive. Read only F, B and Q arrays from that archive. No model training occurs. The experiment pins the V12 BioDecision reader to the development ABC receipt, including model, engine, server and generation settings.
2. Run ABC on every masked question. Each fresh call scores three letters. The reader maps them back to yes, no and maybe. Compute the V9 log score from the cached views. Combine it geometrically with the new ABC distribution and correct it with the fitted development memory, following the single-order rule in [the cost study](v13_memory_cost.md).
3. Save the selection hash before running either additional order. Exit only when the difference between the two largest corrected probabilities exceeds the frozen development cutoff. A tie goes to the full reader. The remaining indices are determined by this run's ABC scores. Neither historical scores nor a fixed quota determine which questions advance.
4. Run BCA and CAB only on those indices. Recompute the complete geometric and memory rule for those rows using all three freshly generated orders. Keep the original single-order prediction for every early exit. With d deferrals this requires 500 + 2d BioDecision calls.
5. Seal the forecast, selected indices, timings and checkpoint hashes. A separate scoring process rebuilds all 500 predictions and checks the seals before accessing archived comparisons or the official answer key. An access filter blocks earlier test rotations, prior test results and the answer key during inference. The local model runs behind a loopback-only endpoint. Research inputs remain local.

## Timing and power boundaries

The GPU session requires external power. It verifies model and server identities, uses a synthetic warm-up outside the scored windows, verifies GPU residency and sets LLAMA_ARG_CACHE_RAM to zero as in the earlier live routing study. The existing meter samples temperature, power state and CPU activity. Guard checks may wait for cooling at 78 °C on AC and stop at 83 °C. Power is checked before and after each scored call. The code changes no power settings. Keep other GPU work out of this queue.

Each complete batch of up to ten questions becomes an immutable checkpoint. Interrupted runs can repeat the unfinished batch. The ledger includes only successfully committed calls. A re-run rechecks the model and existing checkpoints and uses the same recorded gate and finish timings. A new GPU session starts only when a required checkpoint is missing.

* **Call** sums the time and cumulative GPU board energy differences at the BioDecision API boundary. The joules cover the whole GPU board, including background activity. They omit CPU and other system power.
* **Window** sums batch windows, including prompt construction, in-batch guard pauses, power checks and call overhead. The pre-batch check, model startup, warm-up, checkpoint writes, gaps between batches, any discarded batches and final grading fall outside both windows.
* **Routing** records wall and thread times for the first CPU decision and the sparse final recomputation. These exclude input loading, model calls and receipt serialization. Thread clocks can round short intervals to zero. No estimate of CPU joules is added.

Compare the fresh conditional calls with the three full V12 test streams recorded earlier. This experiment has no contemporaneous full control. Temperature, cache behavior, other activity, resumptions and cooling can differ. Report both window definitions and the original AC coverage. Any difference is descriptive. F, B and Q were cached in this experiment, so it cannot establish an end-to-end latency or whole-laptop energy improvement.

## How to read the result

* **Full** is the prior three-order memory teacher. **Guarded** is its historical conditional replay. **Single** uses the current ABC results alone with cached V9 views and the same memory. **Live** uses the fresh conditional path.
* Agreement with the teacher measures reproduction, including shared mistakes. The official test key separately gives correct answers, per-class precision and recall, macro F1 and negative log likelihood. Accuracy intervals use Wilson's method. Paired wins and losses count changes in correctness on the same questions. The exact McNemar probabilities are exploratory and unadjusted.
* Compare the fresh selection with the earlier deferred set, the single-order prediction with its earlier version and the final forecast with the replay. The early and deferred groups have separate correctness and agreement counts. This separates extra work caused by route changes from changed answers.

## Reproduction

Run from the project root. Only the run command can start the GPU queue. The preflight command verifies private inputs on the CPU. It does not load the reader.

```text
python -B scripts/v13_guard_live.py selftest
python -B scripts/v13_guard_live.py preflight
python -B scripts/v13_guard_live.py run
python -B scripts/v13_guard_live.py score
python -B scripts/v13_guard_live.py verify
python -B scripts/v13_guard_live.py portable
```

The public files are results/v13_guard_live_lock.json, results/v13_guard_live_seal.json and results/v13_guard_live.json. The private batches, timing records, monitor logs and individual forecasts stay under .runtime/v13/guard_live. Portable checks the published source and receipt hashes, dispatch arithmetic, timing boundaries, confusion matrices, transition margins and comparison ledger from the distribution without model weights, telemetry logs or answer files. Recreating individual predictions and regrading the answer key requires the private caches and the verify command.

## Measurements

The fresh gate dispatched 13 of 500 to both additional orders. That used **526 BioDecision calls**, compared with 1,500 for the full reader and 524 in the earlier replay. One more question reached the second stage than in replay. All 500 answers matched the full reader and 412 matched the key. The extra orders corrected one answer relative to the fresh single-order route. Only 223 final probability triples matched the replay exactly. The largest absolute change was .04044.

Across two sessions the fresh route used 187.11 seconds and 4.223 Wh within model requests. Historical full inference used 890.70 seconds and 14.164 Wh. The broader batch windows measured 538.77 versus 1,703.39 seconds and 7.249 versus 21.070 Wh. Cooling inside fresh windows accounted for 349.96 seconds. The fresh path ran all 526 calls on AC, compared with 1,280 of the historical 1,500. Do not attribute the entire difference to routing. A user-requested pause after 410 ABC calls and the idle interval are excluded. Peak temperature was 80 °C across committed fresh windows.

[Recorded aggregate](v13_guard_live.json) · [Same-power design](v13_crossover.md)
