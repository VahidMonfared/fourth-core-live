# Check one claim against an abstract on your computer

The local verifier asks whether a supplied English abstract supports a claim, contradicts it, or leaves the question unresolved. It uses the [V12 three-view model](v12_nli.md) on CPU. It cannot establish whether a claim is true outside that abstract. Use public, non-identifying material for research only.

## Try it

Run from the project root with the V12 Python environment. The synthetic check exercises input validation, the two logistic heads and the final decision using made-up numbers. It needs the project's Python dependencies but loads no ONNX model or fitted weights.

```powershell
python -B scripts/v12_claim.py --selftest
```

For actual inference, prepare these local files first.

- Put the [pinned reader](https://huggingface.co/Xenova/DeBERTa-v3-base-mnli-fever-anli/tree/72a1ce83a0144efaf828b3c3844320a61197a53d) files `config.json`, `tokenizer.json` and `onnx/model_quantized.onnx` under `.runtime/v12/nli/`. Use ONNX Runtime 1.22.1 and tokenizers 0.21.4. The script looks in `.runtime/v12/lib/` first.
- Keep the matching `results/v12_nli_lock.json` and `results/v12_nli_head.json` from the [training procedure](v12_nli.md). The script checks reader and code hashes and the head's lock reference. If a V12 prediction seal is present, it also checks the head against that seal.

This fictional example streams one pair through PowerShell. Try changing the claim to “The lamps were blue.” or “The lamps lasted two years.” Check how the verdict and scores change.

```powershell
'{"claim":"The lamps were red.","abstract":"Researchers inspected twelve lamps. All twelve lamps were red."}' | python -B scripts/v12_claim.py -
```

Alternatively, place one object in a local UTF-8 file such as `pair.json`.

```json
{
  "claim": "The study measured battery life.",
  "abstract": "Investigators recorded lamp brightness at noon. They did not measure battery life."
}
```

```powershell
python -B scripts/v12_claim.py .\pair.json
```

Use exactly these two string fields. The size limits are 32 KiB total, 400 characters for the claim and 20,000 for the abstract. Both fields must contain an English letter. The parser rejects duplicate fields, hidden control characters and reserved tokenizer markers. Use a regular file on a local disk or standard input. The command disables ONNX Runtime telemetry, fetches nothing and writes only the draft to standard output. Shell history and output redirection can retain copies.

## Read the draft

- `label` is the highest of three model scores. **yes** means support, **no** means contradiction, and **maybe** indicates insufficient evidence. These scores express model confidence in this pairing. They do not measure clinical risk.
- `heads.missing.probability` gives *u*, the estimated chance that evidence is missing. `heads.support.probability` gives *v*, the estimated chance of support given sufficient evidence. The three scores are (1−*u*)*v*, (1−*u*)(1−*v*) and *u*. The command checks them against the study's prediction function.
- For either head, add `bias` to all `feature_log_odds` and apply the logistic function to recover the head probability. Positive contributions favor missing evidence in the first head and support in the second. These are exact contributions to the fitted decision layers. They do not explain the internal workings of the neural reader.
- `whole`, `pair` and `one` denote the abstract, two highest-ranked sentences and best sentence. In the missing head these features compare the stronger definite score with neutral. The `gap_` features measure absolute support versus contradiction differences. Word and trigram features measure lexical overlap. In the support head each feature is a signed support minus contradiction score. Check `truncated` to see which views exceeded the reader's 512-token budget.

**A human must review every draft before release.** Compare the full source with the claim, check omissions, negations and any truncated text, then record approval or rejection separately. The command always returns `released: false` and offers no automatic approval or publishing action.
