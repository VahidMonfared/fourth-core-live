# BioGPT-Large audit of the 26-answer gap

## What we can conclude

The local V9 reader got **379/500 (75.8%)**. [Luo et al., Table 11](https://arxiv.org/pdf/2210.10341#page=10) report **81.0%** for fine-tuned BioGPT-Large on PubMedQA. On a 500-question test this is equivalent to 405 correct, a gap of 26. The difference is 5.2 percentage points. We have no per-question reference predictions from the authors for a paired comparison.

The CPU audit found **one tokenization discrepancy across 500 reconstructed prompts**. Its maximum direct effect on hard accuracy is 0.2 percentage points if all other inputs and numerical execution remain fixed. No change to V9 predictions or weights is justified by that observation. The audit knows the V9 aggregate and its sealed predictions. It never loads a gold answer, fits a parameter or selects a rule using correctness.

## Audit findings

| Check | Evidence and outcome |
| --- | --- |
| Source text | The [Microsoft data builder](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/examples/QA-PubMedQA/rebuild_data.py) constructs a question followed by the joined abstract passages. The active path omits the long answer. V9 follows this route and omits section headers. |
| Source length | V9 uses all passages. The maximum source is 583 tokens, 602 with EOS start, soft prompt and stem. Microsoft's [dataset class](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/src/language_model_prompt_dataset.py) can truncate at a configurable maximum and insert an ellipsis. The task class defaults to 384. This default alone does not establish the Large training or inference configuration. [Issue 93](https://github.com/microsoft/BioGPT/issues/93) shows 900 for a 24-layer model. The Large checkpoint has 48 layers. We have no basis for applying either cut to the Large run. |
| Vocab and merges | The audit reconstructed all 57,717 initial IDs from [Microsoft's dictionary](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/data/biogpt_large_dict.txt), including four Fairseq special entries. All IDs matched. All 50,000 [ordered merge pairs](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/data/biogpt_large_bpecodes) matched. V9 had zero unknown IDs. |
| English tokenization | Microsoft uses [Moses Perl with aggressive hyphen splitting and fastBPE](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/examples/QA-PubMedQA/preprocess_large.sh). V9 uses sacremoses 0.1.1 with the same flags. The 105 English nonbreaking prefix entries match. An independent Python reconstruction of the [English punctuation rules](https://github.com/moses-smt/mosesdecoder/blob/08e782040189e0abb3b43a4ec9245e6179e39eca/scripts/tokenizer/tokenizer.perl#L334-L357) and leftmost BPE merging matched 499 prompts. In the remaining prompt V9 keeps the final abbreviation L. as token 1647. The reconstructed rule separates 259 and 4. This is a comparison to a reconstruction. The exact historical Perl and fastBPE binaries were unavailable. |
| Prompt placement | The [QA section of the paper](https://arxiv.org/pdf/2210.10341#page=6) specifies nine virtual tokens. The [task](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/src/language_modeling_prompt.py) creates them in order. The [collator](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/src/language_model_prompt_dataset.py#L16-L45) removes the source EOS and uses the learned prompt between source and target in the default configuration. V9 starts with 2, then source tokens, 57717 through 57725, then the nine-token answer stem. |
| Architecture | V9 matches the [pinned checkpoint](https://huggingface.co/microsoft/BioGPT-Large-PubMedQA/tree/39c04fb31dfc8094b0f04c7bb7973cf612606c0c) and the [reference forward implementation](https://raw.githubusercontent.com/huggingface/transformers/v4.37.2/src/transformers/models/biogpt/modeling_biogpt.py) on embedding scale 40, position offset 2, 25 heads, 48 pre-norm layers, GELU, final norm and tied projection. The reference uses PyTorch LayerNorm defaults despite an epsilon entry in the config. V9 uses causal SDPA and right padding. No numerical equivalence between published Fairseq and local GPU kernels has been established. |
| Decision rule | The original [inference entry point](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/inference.py) requests beam size one. The [Large run script](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/examples/QA-PubMedQA/infer_large.sh) then detokenizes and [extracts the answer](https://github.com/microsoft/BioGPT/blob/648f7d6503c038b44e70b7510bf431c7be94e891/examples/QA-PubMedQA/postprocess.py). V9 supplies the answer stem and restricts the next token to yes, no, maybe. Each is a single token followed by a separate period. The restricted argmax agrees with full greedy generation whenever the latter follows the entire expected path under the same logits. |

The original Microsoft archive linked by the project could not be reached for metadata inspection. The Hugging Face snapshot and public code alone cannot resolve every training or conversion difference. The published number remains an external reference.

## Measured diagnostic on AC power

[The full audit](v10_timing.json) found all 500 paths stable. Every required greedy step matched the local constrained answer with a top-two gap above 0.001. Under this audit, allowing one extra change for tokenization raises the most favorable result to 380/500. The 26-answer gap cannot be explained by these two differences alone.

The first two commands use CPU only. The first downloads three small pinned public text tables into memory for verification. Omit `--sources` to run the local reconstruction offline. Requirements are the [V9 environment](v9_bio.md), the Python regex package, the original V9 lock and sealed V9 scores.

```powershell
python -B scripts/v10_bio_audit.py --sources
python -B scripts/v10_bio_path.py lock
```

The next command uses the GPU. It requires AC power, at least 4,400 MiB free VRAM, the existing V9 checkpoint, and v9_meter telemetry. It checks the checkpoint digest and loads it locally with CPU mapping, restricted weights-only deserialization and memory mapping. The final verification command uses CPU only.

```powershell
python -B scripts/v10_bio_path.py run
python -B scripts/v10_bio_path.py verify
```

The lock fixes V9 probabilities, tokenized inputs, candidate continuations, code, and a 0.001 logit-gap caution threshold before the GPU audit. The runner never opens the reference file. A Python access hook limits project data and results paths to the blind input, V9 lock and predictions, and V10 diagnostic files. Output is written once to `results/v10_bio_values.json`. Its payload contains per-row path checks, measured cost, aggregate bounds and a seal. It supplies no replacement predictions. Missing output means the GPU diagnostic has no measured result.

### Why one pass suffices

For each row, the candidate is the nine-token answer stem, the saved V9 prediction, a period and EOS. A single teacher-forced causal pass projects all twelve predecessor positions over the full vocabulary, excluding PAD. Each score can attend only to earlier tokens and its own input token. If the greedy token at the first position matches the candidate, it supplies exactly the assumed input to the next position. Induction gives the same continuation while each next token matches. At the **first mismatch** the continuation becomes unknown. The diagnostic discards subsequent positions for that row. It never counts a forced continuation as a new answer.

Each row requires twelve finite matches with top-two gaps above 0.001. Near ties, nonfinite values, missing audit slots, or an off-path token are unresolved. This threshold is a conservative flag for this run. It provides no numerical stability guarantee across kernels. The full projection uses FP32 with weights rounded through FP16. Right-padded batches can differ numerically from token-by-token decoding. The diagnostic concerns this implementation and the fixed V9 inputs.

### How to read the bound

If U rows are unresolved, at most U predictions could change from restoring unconstrained greedy decoding under this audit. The conditional range for correct answers is

```text
max(0, 379 − U)  …  min(500, 379 + U)
```

With at most 25 unresolved rows, decoder choice alone cannot reach 405. With at most 24, even allowing one additional punctuation change cannot reach 405. At 26 or above the bound alone is inconclusive. It does not mean those rows are wrong, fixable or likely to improve. These are logical sensitivity bounds, independent of sample uncertainty and separate from any estimate of generalization.

The historical V9 aggregate anchors this arithmetic. The optional diagnostic uses a fixed public input set already examined before the audit. External replication still requires a verified original checkpoint configuration and an independent comparison on the same inference protocol.

