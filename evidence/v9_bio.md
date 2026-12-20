# BioGPT-Large as a second PubMedQA reader

## What this measures

This is a supervised specialist evaluated on 500 PubMedQA question and abstract pairs. Microsoft fine-tuned the checkpoint. The local routine freezes its weights and computes three uncalibrated scores. It requires no local fine-tuning, retrieved articles, external API calls, long answers or gold decisions. It does not establish that the browser agent uses BioGPT or that a tissue forecast is accurate.

[Luo et al., BioGPT, Table 11](https://arxiv.org/pdf/2210.10341#page=10) give **81.0%** for BioGPT-Large. That number belongs to their experiment. The paper describes supervised PQA-L training alongside PQA-A and PQA-U. Treat any local comparison with a zero-shot result as descriptive across different training regimes. The 500 examples have been used for earlier project comparisons. No new independent holdout is implied.

## Why the prompt matters

The [paper's QA section](https://arxiv.org/pdf/2210.10341#page=6) specifies nine learned tokens. Microsoft's [data builder](https://github.com/microsoft/BioGPT/blob/main/examples/QA-PubMedQA/rebuild_data.py) defines the source and answer stem. Its [prompt builder](https://github.com/microsoft/BioGPT/blob/main/src/language_modeling_prompt.py) and [collator](https://github.com/microsoft/BioGPT/blob/main/src/language_model_prompt_dataset.py) explain the token order. Each row becomes

```text
</s> + BPE("question: {question} context: {space-joined passages}")
     + [57717, ..., 57725]
     + BPE("the answer to the question given the context is")
```

Those nine IDs correspond to the checkpoint's learned1 through learned9 entries, inserted directly after the source. Spelling them in a natural-language prompt can produce different token IDs. English Moses tokenization uses aggressive dash splitting and escaping, followed by the checkpoint's BPE vocabulary. Section headings are omitted. The locked inputs span **163,148 tokens** with a longest prompt of **602**. All 500 fit without truncation.

A causal forward pass scores only the last real position and the three answer rows of the output matrix. The label order is yes, no, maybe with IDs 22134, 126 and 28139. The softmax denominator contains only those three options. For answer i the probability is exp(logit_i) divided by their sum at temperature one. This gives the same three-way decision as restricting the next token to those labels. It differs from Microsoft's open-ended [generation and extraction](https://github.com/microsoft/BioGPT/blob/main/examples/QA-PubMedQA/infer_large.sh). High confidence here can coexist with little absolute probability mass for all three labels.

The reader groups similar lengths into batches of four, pads on the right, and restores original order. The implementation uses 48 pre-normalized decoder blocks, 25 heads of width 64, embedding scale 40, position offset two, PyTorch LayerNorm defaults and causal SDPA. It uses FP16 weights and activations with FP32 final projection. The code never forms a full sequence-by-vocabulary logit array. See the [Hugging Face reference model](https://raw.githubusercontent.com/huggingface/transformers/v4.37.2/src/transformers/models/biogpt/modeling_biogpt.py) and [reference tokenizer](https://raw.githubusercontent.com/huggingface/transformers/v4.37.2/src/transformers/models/biogpt/tokenization_biogpt.py) by the Hugging Face Team and Microsoft Research AI4Science under Apache 2.0. GPU kernels and reduced precision can change near-ties. No numerical equivalence to an official full-precision run is assumed.

## Reproduction on Windows

Run from the project root with the existing Python 3.10 environment, PyTorch 2.8.0+cu128 in `.gpu`, NVIDIA NVML, psutil and the project's blind `data/v9/inputs/test.json`. The model is [Microsoft BioGPT-Large-PubMedQA at revision 39c04fb](https://huggingface.co/microsoft/BioGPT-Large-PubMedQA/tree/39c04fb31dfc8094b0f04c7bb7973cf612606c0c), licensed MIT. Setup uses the network only to download public artifacts. On a fresh checkout prepare the file manifest and tokenizer first. Existing local artifacts can be reused.

```powershell
$d = Join-Path (Get-Location) '.runtime/b9'
New-Item -ItemType Directory -Force -Path $d,'.runtime/v9' | Out-Null
$env:TEMP = $d
$env:TMP = $d
$env:HF_HOME = Join-Path $d 'hf'
$env:PIP_CACHE_DIR = Join-Path $d 'pip'
$env:HF_HUB_DISABLE_IMPLICIT_TOKEN = '1'
$rev = '39c04fb31dfc8094b0f04c7bb7973cf612606c0c'
$repo = 'microsoft/BioGPT-Large-PubMedQA'
if (-not (Test-Path .runtime/v9/bio_ids.json)) {
    $metadata = Invoke-RestMethod "https://huggingface.co/api/models/$repo/revision/${rev}?blobs=true"
    if ($metadata.sha -ne $rev) { throw 'Revision mismatch' }
    $metadata.siblings | ConvertTo-Json -Depth 6 | Set-Content -Encoding ascii .runtime/v9/bio_ids.json
}
hf download $repo merges.txt vocab.json config.json special_tokens_map.json tokenizer_config.json --revision $rev --local-dir $d
python -B -m pip install --only-binary=:all: --target .runtime/b9/pkgs sacremoses==0.1.1
python -B scripts/v9_bio.py lock
python -B scripts/v9_bio_fetch.py
python -B scripts/v9_bio.py verify
```

The range downloader records completed byte intervals in `.runtime/b9/ranges.txt`. Restart the same fetch command to resume interrupted downloads. Each interval must match the HTTP Content-Range. The final file must contain 6,285,062,061 bytes and match SHA-256 `e4c7b87ba705e6102ac59bfae004a161fce5648893f8571ae4381e353842ad9e` before use. The loader requests `weights_only=True`, `mmap=True` and CPU mapping. Model code from the repository is never executed.

`lock` tokenizes without using the GPU and checks any existing `results/v9_bio_lock.json` against the exact input, scripts, assets and ordered token IDs. `verify` also hashes the checkpoint. To score, use AC power and reserve at least 4,100 MiB free GPU memory. The meter checks CPU load, GPU temperature and AC power. It can pause or abort. A failed run may require restarting inference. Reproduction should take place in a separate checkout with no pre-existing predictions.

```powershell
python -B scripts/v9_bio.py score
```

## Audit trail

The inference process limits access inside `data` and `results` to the blind input, protocol lock and output. This Python audit hook guards against accidental reads. The output `results/v9_bio_values.json` includes the original-order `logits`, three-class `p`, measured `cost` and a `seal` with SHA-256 digests. Dictionary keys are sorted, compact JSON uses commas and colons, and a final LF is included. File hashes normalize CRLF to LF. Scoring against the reference labels is a separate step.

NVML energy deltas cover the entire GPU board and can include other applications. Load and inference are timed separately. Neither window includes setup, downloading, input tokenization, checksum verification or full-system energy. Wall time includes any pauses within each measured interval. The meter records elapsed seconds, GPU temperature in Celsius, system CPU percent, AC status and battery percent, in that order. Peak allocator memory excludes driver and other processes. No claim about cloud energy or financial savings follows from these measurements alone.

