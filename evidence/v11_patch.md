# Where does BioGPT's final decision depend on the evidence?

A fixed intervention asks whether a small subset of BioGPT's final hidden coordinates carries more information about the evidence than random coordinates of the same size. The experiment uses the three-option BioGPT readout only. Scores for the pooled agent, a competing model or an earlier layer are outside its scope.

## Ranking on development inputs

For each of the 500 development questions, take the last token after layer 48 and final LayerNorm. Let h denote the full-context state and e the matching state with the evidence text removed. Both contain the question, learned prompt and answer stem. Let W be the frozen three-row output projection for yes, no and maybe. Use the recorded full-context logits to identify the winner a and runner-up b for each item.

For coordinate j, rank by the development mean of

```text
abs((h[j] − e[j]) × (W[a,j] − W[b,j]))
```

The expression is the magnitude of that coordinate's direct contribution to the full-versus-empty difference in the logit margin between a and b. Stable descending sort resolves ties in the recorded class order and then by increasing coordinate number. There are no answer labels in this fit. The ranking and its provenance stay private. Development examples can overlap upstream checkpoint training, so the ranking is conditional on this reader.

## Fixed intervention and controls

Freeze the top 16, 64 and 256 of 1,600 coordinates. These sets contain 1%, 4% and 16% of the final representation. On each evaluation item, substitute its own empty-context values for the chosen coordinates. Apply the same output head with no further normalization. In exact arithmetic this gives

```text
logits(S) = h Wᵀ + (e[S] − h[S]) W[:,S]ᵀ
```

The computation runs on CPU in float64. It checks that both reconstructed unmodified endpoints agree with the recorded top labels and differ by at most 0.0001 in each logit. Substituting all 1,600 coordinates must match the empty-context winner for every item, with maximum absolute reconstruction error at most 1e−9. The full and empty inputs share the same source hash and head. The script verifies the original activation files against their run metadata.

For each of 200 control repetitions, generate a uniform permutation using NumPy PCG64 with seed 184287. Use its first 16, 64 and 256 coordinates for nested, size-matched random controls. Sample without replacement within a repetition, with no exclusion of the top-ranked set. Each selected subset applies to the whole panel, and the same controls apply across both panels.

## Interpretation

Each panel has 500 items. Score the original three-way answer on PQA-L and preserve all three output options on the binary BioASQ transfer panel, where a maybe counts as incorrect. Predictions that change class are flips. A flip may fix an error, lose a correct answer or change one error into another. Report absolute counts correct, changes from the full-context baseline, fixes, losses and flips. For controls, report the mean and the empirical 2.5th and 97.5th percentiles of the counts across 200 subsets, using linear interpolation.

These percentiles describe the spread over channel selections on the same items. They cannot establish a confidence interval for performance on new questions. Concentration of flips indicates sensitivity of this fixed linear readout. A fall in correct answers would separately support the usefulness of these coordinates for this task. Replacing post-normalization coordinates can create states the model never naturally produces. Changes also reflect sequence length and positional differences between full and empty inputs. This test does not identify biological mechanisms, individual attention heads, earlier neurons, or a causal role for a particular piece of text.

## Reproduction

Run from the project root after the corresponding V11 activation files are complete.

```powershell
python -B scripts/v11_patch.py selftest
python -B scripts/v11_patch.py fit
python -B scripts/v11_patch.py predict
python -B scripts/v11_patch.py score
python -B scripts/v11_patch.py portable
```

The self-test runs on synthetic arrays only. The fit reads just the two development activation files and their metadata. Predict rechecks the frozen ranking and produces private blind interventions for both evaluation panels. Fit and prediction artifacts remain under `.runtime/v11` and cannot be silently overwritten.

Score checks both main prediction seals and the corresponding private file hashes. It then recomputes and verifies the blind patch predictions before enabling reference access. Reference ordering follows the existing PQA-L order and the [locked transfer procedure](v11_external.md). The only public output is `results/v11_patch.json`. It contains aggregate counts and provenance digests without coordinate indices or per-example values. Portable verification checks the aggregate digest, protocol, randomization, count arithmetic and percentile ordering without access to private activations, predictions or labels. Full reproduction of the control distributions requires the private run.

