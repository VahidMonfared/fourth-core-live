# PubMedQA | design lock before acquisition and inference

Use the [authors' PQA-L](https://github.com/pubmedqa/pubmedqa) with all 500 PMIDs in their [official key](https://github.com/pubmedqa/pubmedqa/blob/master/evaluation.py) ordered by ascending SHA-256 of UTF-8 FourthCore-PQAL-184287/ plus PMID. If average wall time for the first ten full-input generations after warmup exceeds 2.2 seconds, retain only the first 100 in this order. Otherwise run all 500. No early stop based on outputs. Separately repeat the first 100 with the context omitted.

1. Fetch in an acquisition process, retain original sources in ignored storage and export question and contexts only, without article identifiers or other metadata.
2. Run a distinct inference process on that sanitized input. Qwen2.5 3B, zero-shot, local cloud-disabled Ollama, temperature zero, seed 173, 4096 tokens context, constrained yes/no/maybe. Prefer local GPU, allow CPU fallback on failed warmup. Never use labels or tool calls. Freeze predictions with SHA-256.
3. Score in a third process after validating the prediction lock. Report accuracy, unweighted three-class macro F1, precision, recall, F1, actual timings and token counts. Count invalid outputs as errors. Compare with majority from the other 500 records. Question-only sensitivity uses the unchanged official key.

The public nature of this benchmark prevents ruling out model pretraining exposure. Process separation is procedural. The study measures classification agreement, with no inference about clinical efficacy or free-text truthfulness.
