# Preserving a decision after rounding

**Moving two quantizer boundaries to the frozen student's thresholds preserved all 500 test decisions with four bits per row.** Equal-width cells with the same bit budget changed 39 decisions before refinement. The same comparison on 500 development rows was zero versus 34 changes. These are measurements of the V12 student on cached scores. No answer key was opened.

## Which target was preserved?

The [V12 student](v12_student_tree.json) uses one reader's three probabilities, Y, N and M for yes, no and maybe. Its target during distillation was the V9 teacher. The replay reconstructs that teacher from the fixed full reader F, BioGPT B and question-only reader Q. For each class, multiply F by the square root of B and divide by the fourth root of Q floored at 10⁻¹². Triple the maybe score and normalize. The test probabilities agree with the sealed V9 `cost_only` stream within 10⁻¹², and every top label matches. The original test student label on every row also matches the previously sealed prediction.

| Split | Original student agrees with teacher | Refined decoder agrees with original student | Refined decoder agrees with teacher |
| --- | ---: | ---: | ---: |
| Development, used to fit the student | 459/500 (91.8%) | 500/500 | 459/500 (91.8%) |
| Test, previously evaluated | 442/500 (88.4%) | 500/500 | 442/500 (88.4%) |

The teacher disagrees with the student on 58 test rows. Preserving the student's label also preserves those disagreements. This experiment measures neither factual accuracy nor clinical performance.

## Why two coordinates suffice

Collapse subtrees in which every leaf has the same label. The stored depth-three tree then returns yes when N ≤ 0.3567118275. Otherwise it returns no if M ≤ 0.1910660529 or M − max(Y, N) ≤ −0.5629343432, and maybe in the remaining case.

On the only branch where the difference matters, N and M both exceed their cuts. Input probabilities are checked to sum to one within 10⁻⁶. Consequently

    M − Y ≥ 2M + N − 1.000001 > −0.261158 > −0.5629343432.

The Y term cannot trigger the final comparison. The following rule returns the same label using two coordinates.

```python
if N <= 0.3567118275:
    return "yes"
if M <= 0.1910660529 or M - N <= -0.5629343432:
    return "no"
return "maybe"
```

This simplification depends on this specific frozen tree and its normalized inputs. The replay checks the equivalence for every row in both splits.

## When is a compressed decision certain?

Each coordinate uses 2ᵇ right-closed cells on [0, 1]. In the aligned version, move just the internal boundary nearest the N cut to that cut, and do the same for M. The grid uses the stored V12 thresholds with no score-dependent or split-dependent fitting. Two bits per coordinate was the smallest width examined. For a diagnostic baseline, replace each coordinate by its cell midpoint.

The decoder also computes an interval of possible original values for each cell. It advances an open lower edge by one binary64 value using `nextafter`. Write the resulting closed bounds as Nₗ, Nₕ, Mₗ and Mₕ. Monotonicity bounds every possible M − N between Mₗ − Nₕ and Mₕ − Nₗ. The decoder certifies a label only when the whole rectangle yields it.

* Certify yes when Nₕ is at most the N cut.
* If Nₗ exceeds the N cut, certify no when Mₕ is at most the M cut or Mₕ − Nₗ is at most the difference cut.
* On that same branch, certify maybe when Mₗ exceeds the M cut and Mₗ − Nₕ exceeds the difference cut.
* Otherwise request refinement at the encoder. The uniform format sends the exact student label in two extra bits. With aligned cells, both scalar comparisons are already settled. Only the diagonal comparison can remain uncertain, requiring a single extra bit.

The receiver can tell from the two cell codes whether it needs further bits. The replay packs actual byte strings in memory, then decodes each stream using only its bytes, row count, bit width and shared rule. No row-level outputs are written. A fallback means consulting an exact score while encoding. It does **not** measure an avoided model call. New inputs may still need the diagonal comparison.

## Measured tradeoff

Each table entry gives **midpoint label changes / rows needing refinement** out of 500. A certificate can be inconclusive even when the midpoint happened to give the correct student decision.

| Bits per coordinate | Development, uniform | Development, aligned | Test, uniform | Test, aligned | Test bytes, uniform / aligned after refinement |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 34 / 212 | 0 / 0 | 39 / 218 | 0 / 0 | 305 / 250 |
| 4 | 6 / 33 | 0 / 0 | 3 / 32 | 0 / 0 | 508 / 500 |
| 6 | 2 / 8 | 0 / 0 | 1 / 12 | 0 / 0 | 753 / 750 |
| 8 | 0 / 2 | 0 / 0 | 1 / 2 | 0 / 0 | 1,001 / 1,000 |
| 12 | 0 / 0 | 0 / 0 | 1 / 1 | 0 / 0 | 1,501 / 1,500 |
| 16 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 2,000 / 2,000 |

For comparison, Python rounding of all three original scores to one, two, three or four decimal places, without renormalization, changed 25, 5, 1 and 0 test decisions. Rounding to two places happened to raise teacher agreement from 442 to 445. That change was not selected as an improvement. No factual reference was available for this replay.

The byte counts include final byte padding and exclude framing and the shared model. If only the decision matters, transmitting the three possible student labels directly would take 125 bytes at two bits each. The four-bit format also carries coarse intervals for N and M. It loses score precision and cannot recover confidence or calibration. The reader still runs at its original precision. No GPU time, latency, energy savings or model-weight compression are inferred.

## Reproduction

Run from the repository root with Python 3.10 or later. No network, GPU or third-party packages are required.

```powershell
python -B scripts/v12_precision.py portable
python -B scripts/v12_precision.py verify
```

The portable check needs only the script, the public student tree and [aggregate report](v12_precision.json). It checks file identities, the report's internal checksum, cut arithmetic, boundary handling and count consistency. It cannot independently reconstruct the observations. The full check uses the original local prediction streams listed under `result.sources`, including the development streams inherited from the V12 student and its private test seal. It repeats the round trip and compares the entire report byte for byte after normalizing line endings. The script limits project file reads to an explicit allowlist. Use `build` to create the report when absent. Existing files are never replaced.

The canonical report SHA-256 is `7afef0e00794c8b78987427bc0b00b852ba643b1e4bfc1e3353e1b04ac4564c1`.
