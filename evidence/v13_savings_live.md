# Measuring the cost of 56 second-reader requests

The [routing replay](v13_savings.md) used a fixed 0.95 confidence threshold on BioASQ. It selected 56 of the 152 questions for BioDecision. This follow-up asks how much those 56 requests actually cost when executed together, and whether repeats change any of the 152 final decisions. The remaining 96 decisions use only the earlier, frozen Fiorillo predictions. This is a repeat on a familiar sample with a previously examined outcome. There is no threshold fitting or new training.

## Protocol

* Recompute the routing mask using the saved Fiorillo probabilities and the BioASQ 11b calibration. A calibrated probability of no at least 0.50 predicts no. If the larger of the two calibrated probabilities is strictly below 0.95, route to the second reader. Pin the selection digest and settings before starting. The GPU process cannot read the earlier second-reader predictions, the replay outcomes or reference archives.
* Use the V12 engine, question format and request code, the original model and server binary, temperature, single-token options and ABC order. Require the same GPU and AC power, an isolated loopback server, model identity checks and the existing thermal guard. Set `LLAMA_ARG_CACHE_RAM=0` in the server environment. This requests a reduced cache. No assumption about its realized size enters the analysis. Run a synthetic warm-up outside the measured windows.
* Issue only selected questions, in original order. Keep ten per checkpoint except for the last six. Record the input order, batch identity, per-call timing and energy, pre/post temperatures, monitor samples, charging status, peak device memory and reported token counts locally. Rerunning the command verifies and reuses complete batches. Account only for successful batches and report the number of contributing sessions. An interruption can add unmeasured retry cost.
* For each dispatched question use the original yes and no probabilities from both readers and select the larger geometric mean, with ties going to no. The first-stage calibration determines the route and the 96 early answers. It does not enter this pool.
* Seal all 152 decisions and the 56 new probability triples. In a separate process, verify the saved routing mask against the earlier replay and compare decisions with the full two-reader run, the first reader alone and the replay. Reconstruct the archive before reference access. Report agreement, paired fixes and losses, per-class and overall metrics, and generated-score drift. Agreement alone cannot establish correctness.

## Timing and power

Both ledgers compare the live second-reader run against the earlier 152-call V12 run. Charge the same measured first-stage time and board energy to both sides in the combined ledgers. The first reader is reused. It is not run again. Report the second reader by itself as well.

1. The **request ledger** sums only the time and GPU-board energy inside each local generation request, using the original V12 function. Inter-request guard waits are outside this measure.
2. The **batch ledger** sums windows starting after the batch-level power check and ending after its final item. It includes the guard checks and any cooling pauses within each batch. The live diagnostics additionally record cumulative in-window cooling seconds and the energy sampled across guard checks that paused. Subtracting these gives an estimate of the live window without those checks. Earlier V12 batches lack an exact separate cooling counter. Compare like-for-like request and batch windows across runs.

The first-stage group windows include their own guard pauses in both ledgers. Server startup, loading, synthetic warm-up, pauses between batches, discarded partial batches, checkpoint writes, dispatch logic and browser interaction are excluded. Board energy covers GPU activity during the observed window, including other processes. No CPU, display or whole-device power measurement is available. The runs are sequential on different occasions, without randomized order or control of thermals, cache state and competing load. Differences cannot be attributed entirely to routing.

## Run and verify

Use the original local V12 assets after the other GPU tasks have ended, on AC power. The first two commands do not initiate GPU work. Only `run` performs inference.

~~~powershell
python -B scripts/v13_savings_live.py selftest
python -B scripts/v13_savings_live.py preflight
python -B scripts/v13_savings_live.py run
python -B scripts/v13_savings_live.py score
python -B scripts/v13_savings_live.py verify
python -B scripts/v13_savings_live.py portable
~~~

Private records live under `.runtime/v13/savings_live/`. Portable mode checks the public protocol and result arithmetic without the private files, model or answer archive. It does not reproduce the underlying inference.
