# Timed reader calls after the first view

Does skipping the last one or two readers reduce measured GPU work on this laptop? The [earlier study](v13_cascade.md) counts calls by replaying stored scores. This follow-up executes two actual continuations starting from the same cached first view. It tests the **guarded secondary rule** on the same 500 PubMedQA items. That choice followed inspection of the earlier study. The measurement is exploratory, with one pass per workload and no test-time threshold search.

## Frozen decision rule

Each item has three scores in the order yes, no, maybe. Verify the masked input, V11 archive, reader code, fitted cutoffs and prior prediction receipt. Extract only the full-context Fiorillo log-probability array F from the archive. The control computes BioGPT logits B and question-only Fiorillo log probabilities Q for all items. It picks the largest entry of F + B/2 − Q/4 + (0, 0, log 3).

For the guarded route, use the existing α = .002 calibration and add a margin of 0.5 to each cutoff. At a stage, retain every class within the cutoff plus margin of the largest score, including exact boundary ties. Stop if only one class remains. At stage one use F. At stage two use F + B/2 + (0, 0, log 3). At stage three use the full score above. Every item receives an answer.

1. Run full B for all 500 items.
2. Run guarded B from scratch for the 380 items requested by F. Recreate the complete token sequence first, then filter it. Both B runs use the V11 layer probe, including intermediate projections. Only layer 48 enters decisions.
3. Run guarded Q on the subset requested by the **new** guarded B outputs. The previous Q count is not a constraint. Neither the control's B scores nor any stored Q values determine routing.
4. Run full Q for all 500. Both Q runs use the V9 calibrated question-only reader. The probability floor is 10⁻¹⁵, matching V11.

Each step runs in a separate AC-powered process. The upstream reader sorts by length within the requested subset. B uses batches of four and Q uses batches of six inside token-limited groups. Repacking changes padding and can change numerical output. We record the transition counts from each replay stopping stage to each live stopping stage. We compare all answers with the stored teacher and guarded replay, and with each other.

## Measurement boundaries

The primary totals add the two measured reader windows per arm. The published field names use “kernel” as shorthand for reader windows. They are host-observed durations, not profiler timings of individual CUDA operations.

* For B, the existing `v11_depth.forward` window begins after loading weights and ends after the last synchronized batch. It includes length sorting, intermediate probe work, host transfers and cooling pauses inside the window. Weight loading has a separate time and board-energy reading.
* For Q, sum `v9_reader.run_group` windows including the streamed decoder weights and cooling during each group. The head is created before the group timing begins. Fixed work can dominate when fewer items fit in one group.
* A wider, secondary envelope surrounds the complete B forward call or the Q monitor, head setup and group calls. The B envelope includes rereading the checkpoint for its SHA-256 check. Q checks the existing verified manifest, sizes and modification times before its envelope. These windows include different setup work. Neither includes the cached F pass, tokenization, routing logic, process startup or grading.
* GPU board energy is the cumulative NVML counter difference in joules. Divide by 3,600 for Wh. This reading includes other activity on that board during the window. It excludes other laptop components. The peak allocation is PyTorch’s tensor high-water mark, not all device memory. Temperature, AC status and cooling time cover the reader monitor and can include pauses outside the primary windows. Cooling already inside a timed window is counted once. Maximum observed temperature can miss peaks between samples.

For each quantity, report 100 × (full − guarded) / full. Negative values mean an increase. Elapsed times and board energy are specific to this hardware, pass order, cache and thermal history. They do not measure end-to-end agent latency or whole-laptop energy and cannot be extrapolated to a cloud model.

## Running and checking

Use a prepared project workspace on AC, with no other GPU workload. The first two checks use no GPU. The main command resumes from the first incomplete reader pass after checking prior records. Interrupted passes restart in full and their partial costs do not enter the comparison. Never combine checkpoints from different locked recipes.

~~~powershell
python -B scripts/v13_tail.py selftest
python -B scripts/v13_tail.py preflight
python -B scripts/v13_tail.py run
python -B scripts/v13_tail.py score
python -B scripts/v13_tail.py verify
python -B scripts/v13_tail.py portable
~~~

The run command locks this protocol and dependencies, saves complete measurements under `.runtime/v13/tail`, and seals both forecast arrays before any scoring. The prediction process excludes reference files and earlier answers. Scoring verifies the lock, private measurements, dispatch masks, forecasts and stored replay digest before reading the official key. The public results contain aggregate counts and receipt hashes. The five digits in each joint-count key index the reference, replay teacher, replay guarded, live full and live guarded labels, in that order. Digits 0, 1 and 2 mean yes, no and maybe. The two digits in each stopping-stage key give the replay and live stages.

Portable mode reconstructs metrics from the joint counts, checks the stage totals against both sets of costs, and recomputes savings without model weights, GPU access or individual answers. Private verification is required to reconstruct the actual forecasts and check the raw device traces.

## Measurements
