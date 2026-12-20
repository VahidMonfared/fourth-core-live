# Replaying Study 12

Run from the Fourth Core project root with Python 3.10 (64-bit) and Node. The distribution contains code, aggregate measurements, fitted decision layers and hash receipts. The underlying research datasets, per-item decisions, GPU caches and pretrained weights stay outside the release. A portable check validates arithmetic, assets and design digests. Repeating private scoring also requires the source records. Hashes identify the files used and do not guarantee the test set was unseen in pretraining.

## Reproduce the public package

Install check dependencies, then run the following from the project root.

~~~powershell
python -B scripts/check_all.py
python -B scripts/v12_offline.py
~~~

Open the file named v12.html inside .local/Study-12. The offline copy also links to the student and the earlier network-disabled spatial demo. The Pages version fetches public aggregate records only. Neither version runs a remotely hosted verifier on user text.

## Local claim verifier

[Desktop guide](v12_desktop.md) · [Command-line guide](v12_claim.md) · [Model design](v12_nli.md)

Start-Claim-Review.cmd runs the desktop program in the prepared Windows workspace. For a new machine, install the pinned check dependencies plus onnxruntime 1.22.1, tokenizers 0.21.4 and Hugging Face CLI. Keep the published weights outside Git. Use the following commands with a working hf installation. The three downloaded files must match the exact SHA-256 values in the [reader lock](v12_nli_lock.json).

~~~powershell
hf download Xenova/DeBERTa-v3-base-mnli-fever-anli --revision 72a1ce83a0144efaf828b3c3844320a61197a53d --include config.json --include tokenizer.json --include onnx/model_quantized.onnx --local-dir .runtime/v12/nli
python -B scripts/v12_claim.py --selftest
python -B scripts/v12_desktop.py --selftest
python -B scripts/v12_desktop.py
~~~

The ONNX graph is 244,291,931 bytes. A local v12/lib directory inside .runtime can hold the pinned CPU packages. Two intra-op threads and one inter-op thread were used. Timings include tokenization and inference on a single pair after model warm-up. They exclude program startup, loading, ranking sentences, CPU time for the final heads, synchronization between programs and human review. The peak working set is sampled once per group, not a true peak. The ONNX conversion and preprocessing have only been checked in the described environment.

### Full NLI reconstruction

Recreate the [V9 SciFact](v9_external_plan.md) and [HealthVer projections](v9_more_plan.md) including archived inputs and [training exclusions](v9_suff.md). The optional reader fit requires scikit-learn 1.7.1. Use a clean working copy for an independent rerun. For a new measurement, keep historical receipts and scores in the original tree. In the new copy, begin without the generated v12_nli_seal.json and v12_nli.json outputs, since new hardware times alter their digests. Existing inference batches are reused only under their matching configuration and path. Every complete group contains up to 12 pairs.

~~~powershell
python -B scripts/v12_holdout.py stage
python -B scripts/v12_nli_fit.py lock
python -B scripts/v12_nli.py train scifact healthver holdout
python -B scripts/v12_nli_fit.py fit
python -B scripts/v12_nli_fit.py predict
python -B scripts/v12_nli_repeat.py
python -B scripts/v12_nli_score.py score
python -B scripts/v12_nli_score.py verify
~~~

The last two commands read evaluation annotations. The sealed predictions are recomputed from the three local score streams before the key is used. The original repeat dispatcher blocked its own output file. The separate repeat entry point calls the frozen function, permits its one output and restricts data access to the masked SciFact input. One reader call per view and fixed batch size one avoid padding interactions in the dynamic quantized operator. To scale, parallelize independent groups with separate workers and keep assembly ordered by the masked input index. This is a proposed execution strategy, with no cluster throughput claim.

For the separate post hoc adaptation, run the following after grading the three original panels. It preserves the directional model and trains on screened HealthVer training records.

~~~powershell
python -B scripts/v12_domain.py predict
python -B scripts/v12_domain.py score
python -B scripts/v12_domain.py portable
python -B scripts/v12_livegate.py run
~~~

The last command performs a separate matched timing replay of the original verifier on the 74 HealthVer pairs. Preserve its historical timing receipt elsewhere before measuring in an independent checkout.

## Cached local specialists

Recreate the V11 data and GPU score caches for the next experiments. Use the identifiers and separate stages in the linked methods. BioASQ training labels enter the first 500 examples of the binary calibration study. None enter prediction on the next 472 or the earlier 180. Predictor hashes are checked against their existing receipts.

~~~powershell
python -B scripts/v12_balance.py verify
python -B scripts/v12_echo.py verify
python -B scripts/v12_shap.py verify
python -B scripts/v12_precision.py verify
python -B scripts/v12_budget.py verify
~~~

[Binary calibration](v12_balance.md) · [Transfer](v12_echo.md) · [SHAP](v12_shap.md) · [Student](v12_student.md) · [Decision compression](v12_precision.md) · [Budget](v12_budget.md)

## Continuing the GPU study

Resume-GPU-Study.cmd starts the remaining GPU queue and scoring on the prepared laptop when AC is connected. Use only one instance. On this machine the first 220 additional calls reside in .runtime/v12/batches/test_abc as 22 records of ten. The runner checks their identity before reuse. A cutoff partway through a group may require rerunning that group. The script changes no sleep, charger or temperature settings. If working from another machine, recreate the V9 and V11 reader caches, install a CUDA-capable runtime, provide the exact GGUF weights using scripts/v12_fetch.py, and check the pinned local Ollama version and deployment receipt. Use a clean runtime to avoid mixing runs. The two later panels must first be staged using the [BioASQ](v12_external.md) and [HealthFC](v12_health.md) protocols.

~~~powershell
python -B scripts/v12_resume.py 0
python -B scripts/v12_score.py score
python -B scripts/v12_score.py verify
python -B scripts/v12_student.py score
python -B scripts/v12_student.py portable
python -B scripts/v12_echo.py predict external
python -B scripts/v12_echo.py score external
python -B scripts/v12_echo.py verify external
~~~

A nonzero argument to the runner sets a deadline in minutes for waiting for AC while the program is open. There is no persistent service. Scores in the release concern only completed experiments. The 2,940 combinations, three rotations, later-year BioASQ evaluation, HealthFC evaluation and student reference accuracy require their own completed receipts. No automatic upload occurs.
