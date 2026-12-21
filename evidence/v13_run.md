# Reproducing Study 13

## Open the demo

Use the [hosted results tool](https://vahidmonfared.github.io/fourth-core-live/v13.html#ask-results) or rebuild the network-disabled copy below. The [spatial demo](https://vahidmonfared.github.io/fourth-core-live/#question) is a separate interface. Do not enter identifying or clinical information. The hosted pages and offline pages do not ship the large reader weights.

## Check a source archive

Extract the ZIP to a local directory. Use a short path on Windows. In its top-level directory, with Python 3.10 and Node.js installed, use PowerShell. See check dependencies and install them in your own environment. These checks need no answer keys, API key or GPU. The builder writes to .runtime/public and .local inside the extracted directory.

~~~powershell
python -m pip install -r requirements-checks.txt
python -B scripts/build_site.py
python -B scripts/v12_offline.py
python -B scripts/v13_offline.py
python -B scripts/v13_check.py
~~~

Open .local/Study-13/v13.html. The offline page embeds the comparison JSON and rejects network requests through its content security policy. External links still point to online sources. The Node tests verify the initial, second and third query parsers as well as the release. The aggregate checks validate arithmetic and links between saved artifacts. Their scope excludes reconstructing private model outputs, verifying absence of pretraining contamination, and measuring clinical utility. The figures can be rendered with Matplotlib using scripts/v13_figure.py, scripts/v13_ranks_figure.py, scripts/v13_memory_figure.py, scripts/v13_review_figure.py and scripts/v13_edge_figure.py. Available fonts may change the appearance.

## Repeating inference on local hardware

The full experiment needs the private workspace with data and model caches described in V9, V11, [V12](v12_run.md), [archive provenance](v11_sources.md), [BioASQ](v12_external.md), [HealthFC](v12_health.md), [clause inference](v13_cross.md), and [BioDecision](v12_plan.md). Respect all access and research-use terms. The archive excludes raw questions, answer keys, article-level metadata, third-party predictions, private traces, pretrained weights and local executables. Trained small decision heads and aggregate receipts are in results. A hash is a consistency check. It does not make a private source reconstructible.

The measured GPU was an NVIDIA RTX 3060 Laptop GPU. Inference validates pinned model, binary and input identifiers. Several scripts deliberately require this hardware profile. A new configuration requires its own experiment and receipts. Work in a separate prepared research copy before generating new timings. New energy readings, sampling or changed model bytes must not overwrite old receipts. Reusing the same workspace with existing receipts checks existing stages and skips completed GPU batches. If the source data or hardware profile differs, the checks can stop. Do not delete a reference result to force a pass.

Run a single GPU queue while connected to AC. Keep the existing temperature checks. The batch runner stops or pauses when the guard detects unsuitable conditions. It does not change power, fan or sleep settings. The initial reader job resumed earlier ten-item checkpoints. After an allocation error a new local process requested a zero multi-request RAM cache via LLAMA_ARG_CACHE_RAM. The model context window and prompts stayed fixed. This change does not turn a run into a cold-start benchmark. The observed timings are specific to this laptop.

~~~powershell
python -B scripts/v13_cross.py run
python -B scripts/v13_cross.py verify
python -B scripts/v13_recover.py
foreach ($stage in 'external','test','health','refinement','stability','review','temporal','live','conditional','guarded','batches','compression','crossover') {
    python -B scripts/v13_finish.py $stage
    if ($LASTEXITCODE) { throw $stage }
}
~~~

The queue assumes the earlier V12 design, prepared masked sources and fixed student. For the separate early-exit replay, run the steps in [cascade](v13_cascade.md) before the live stage. [Measured continuations](v13_tail.md) use cached first-view data. See the [fresh rotation gate](v13_guard_live.md) for the retrieval study and the [second-reader measurement](v13_savings_live.md) for the other GPU timing window. Both have narrower scope than end-to-end application costs. The [memory](v13_memory.md), [early rotation exit](v13_memory_cost.md), [kernel](v13_kernel.md), [joint correction](v13_joint.md), [gain](v13_gain.md), [adaptation](v13_adapt.md), [chronological split](v13_temporal.md) and [four-batch](v13_batches.md) notes give separate controls. Final labels are not an input for fitting on the development set. The [oracle analysis](v13_bound.md) deliberately reads the key for diagnosis only.

For archived comparisons, run the scoring and verification steps in [matched results](v13_international.md), then [rank stability](v13_ranks.md) and [sensitivity](v13_trade.md). Never mix a measurement from a changed reader into old hashes. A new GPU run can differ in latency, cooling time, memory and numerical details. The short repeat specifically tests first-reader consistency. It supplies no long-term stability guarantee.

## Additional CPU checks on the original research copy

After the memory fit and the comparison described above, the [stability audit](v13_stability.md) can be rerun with the stability stage. The [matched secondary comparison](v13_matched.md) needs the archived predictions. The [half-count calibration](v13_smooth.md) needs the original probability arrays.

~~~powershell
python -B scripts/v13_smooth.py predict
foreach ($stage in 'score','verify','portable') {
    python -B scripts/v13_smooth.py $stage
    if ($LASTEXITCODE) { throw $stage }
    python -B scripts/v13_matched.py $stage
    if ($LASTEXITCODE) { throw $stage }
}
~~~

Before any four-batch model call, we found a restriction preventing the first reader from verifying its V9 input checksum manifest. The amended script permits reading this one manifest. The original v13_batches_lock.json is retained. The new v13_batches_lock2.json must match the former receipt in every field except the amended script hash. This change preserves the 246 inputs and the scoring protocol.

The compression stage runs separate [bootstrap](v13_bag.md), [storage](v13_pack.md) and [probability](v13_confidence.md) checks. The [paired power trial](v13_crossover.md) requires the same GPU and AC, regardless of whether the private forecasts from the earlier stage already exist. The 100 inputs are a subset of the full 500. Generated English and Persian reading pages ship with the source archive. To update them after editing the reports, install Markdown 3.10 and run scripts/v13_pages.py before the static builder.
