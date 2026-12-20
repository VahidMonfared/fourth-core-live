# Can a small reader identify which answers to defer?

This is a single exploratory extension of the [original PubMedQA reading experiment](v5_pqa.md). We knew its test performance before designing the extension. The [locked protocol](v5_cal_plan.md) predated the new model runs and fitting. The official 500 examples therefore remain a reused public benchmark. Independent confirmation requires fresh questions and labels.

## What the model could answer

**The rule answered 299 of 500 questions and got 241 of those 299 right.** That gives 80.60% conditional accuracy at 59.8% coverage. It left 201 items for review and accepted 58 wrong answers. The proportion answered correctly across all 500 was 48.2% under this selective rule.

| Application of the 0.68 cutoff | Accepted | Correct among accepted | Coverage | Deferred |
|---|---:|---:|---:|---:|
| Development, out of fold | 294 | 236 / 294 (80.27%) | 58.8% | 206 |
| Official test, frozen rule | 299 | 241 / 299 (80.60%) | 59.8% | 201 |

The previous grid point, 0.67, yielded 240/305 on development. The first qualifying cutoff was 0.68. In the test subset, affirmative answers were correct 168/206 times and negative answers 73/93 times. On those *same* 299 questions, the model's unadjusted answer was right 232 times (77.59%). This isolates nine additional correct answers on the selected subset. Much of the higher percentage comes from selecting cases. As a descriptive uncertainty check, the 95% Wilson interval for 241/299 is 75.74–84.68% under independent sampling. It crosses 80% and does not account for benchmark reuse.

## What happens when every item must be answered

| Complete test | Correct | Accuracy | Macro F1 | Reference maybe recovered |
|---|---:|---:|---:|---:|
| Original Qwen run | 337 / 500 | 67.4% | 0.5031 | 3 / 55 |
| Qwen rerun with token scores | 329 / 500 | 65.8% | 0.4935 | 3 / 55 |
| Fitted logistic head | 341 / 500 | 68.2% | 0.4740 | 0 / 55 |

Relative to the same rerun the head changed 105 answers, corrected 49 errors and introduced 37. Full accuracy rose 2.4 percentage points, or 0.8 points versus the original run. The rerun and original greedy labels agreed on 470 of 500. The same generation settings did not guarantee identical answers. The run with requested token scores is the paired control. We cannot attribute the disagreement to a particular runtime detail.

| Fitted head, complete test | Reference | Predicted | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|
| yes | 276 | 315 | 71.75% | 81.88% | 0.7648 |
| no | 169 | 181 | 63.54% | 68.05% | 0.6571 |
| maybe | 55 | 4 | 0.00% | 0.00% | 0.0000 |

**Detecting ambiguity remains a failure.** The head missed all 55 reference maybe answers. The confidence cutoff deferred 27 of these and accepted 28 as mistaken definite answers. It also deferred 100 answers the fitted head would have gotten right. The extra review workload and fall in macro F1 matter when judging this rule.

## Method

We used the [authors' PubMedQA release](https://github.com/pubmedqa/pubmedqa) and the split from the [original study](https://aclanthology.org/D19-1259/). A staging process removed the official 500 test IDs before exporting the other 500 development labels. The local Qwen2.5 3B reader received only questions and excerpts in both partitions. Each prompt and generation setting matched the original primary run. We requested eight token alternatives through the [Ollama generate endpoint](https://docs.ollama.com/api/generate). A toy input verified support for all three label alternatives. The fallback prompt was unused.

At the first emitted answer token, let Y, N and M be the summed masses of distinct available label prefixes. We used a lower floor of exp(−15). Two features summarize the model's preference, with both values clipped to ±10.

* **log(Y/N)** compares affirmative and negative answers.
* **log(M/√(YN))** compares ambiguity to the geometric mean of the two definite answers.

These scores describe a token branch under constrained decoding. They need empirical verification before use as confidence estimates. We added three indicators for the greedy answer, two log lengths and 11 fixed word-pattern indicators. The feature extractor specifies the regular expressions. Patterns can overlap, for example when an excerpt mentions significance in a negated sentence.

The only fitted predictor is a three-class L2 logistic regression over 18 inputs. In each of five shuffled stratified development folds, the scaler and classifier were fit on the other four folds. The threshold search uses the maximum predicted class probability only for yes/no argmax answers. Starting at 0.50, take the first 0.01 increment with at least 50 accepted development predictions and 80% accuracy among accepted answers. Reference maybe counts as an error for either definite answer. With no qualifying threshold, defer every item. Development accuracy at the chosen threshold has selection bias. The final classifier uses all 500 development labels and the threshold stays fixed.

The released coefficients already incorporate standardization. For class k, compute a score by adding its intercept and the dot product of its coefficient row with the 18 raw features. Apply a three-way softmax to those scores. The saved label order is yes, no, maybe. The fit process checked agreement with the scikit-learn probabilities to absolute tolerance 10⁻¹². Coefficients describe associations in this benchmark and have no causal interpretation.

## Audit and reproduction

Separate inference and fitting processes restrict ordinary reads of project data using Python audit hooks. These guard against accidental access. They do not provide third-party proctoring. The fit process had the non-test labels and sanitized inputs. It wrote all probabilities and the selected threshold, then sealed the file with SHA-256. A separate scorer verified that seal, the common input hashes and the development cutoff before opening the official answer key.

The first process stopped after 140 saved development responses when the next response failed JSON parsing. A restart encountered a model-loading error. We released three idle subprocesses belonging to the previous private benchmark sessions and resumed at item 141, preserving the first 140 entries. Both successful toy probes produced the same contrasts. The revised reader uses the original experiment’s invalid-response handling. All three answer indicators are zero on an invalid response. No development or test score was accessed during recovery. The retained call timings exclude unsuccessful startup attempts, the interrupted response and warmups. Setup time is from the successful restart.

All 1,000 retained calls returned valid labels. Five development items lacked one branch in the returned alternatives, four missing no and one missing yes. Two test items lacked no. The locked floor applied in all seven cases. Ollama 0.34.4 reported 2,159,374,499 loaded model bytes in GPU memory. On the RTX 3060 Laptop GPU the first 140 calls took 191.00 seconds under memory pressure. The following 360 development calls took 87.90 seconds. The 500 test calls took 110.57 seconds, median 212.7 ms and p95 318.3 ms. The test calls evaluated 223,641 input tokens and generated 2,000 tokens. These measurements describe one runtime, without a controlled speed comparison. The local processing step including feature extraction, cross-validation and final fitting took 0.53 seconds after imports with scikit-learn 1.7.1.

The [report](v5_cal.json) includes the full development grid and fitted coefficients. Public output rows are keyed by split and PMID. Each contains the greedy label, a three-probability array, the calibrated label and the selective decision. Development outputs are out-of-fold. Only the official test rows use the final fitted coefficients. Neither file includes abstract text.

For a fresh run, use the existing PQA-L cache or run the original fetcher once. Use a fresh ignored `data/v5/cal/` directory, NumPy, scikit-learn and the same local model and research license. These commands regenerate only the calibration experiment and its report. Execute the check alone to verify public artifacts offline. If the authors' local cache is present it also regrades the predictions.

```powershell
python -B scripts/v5_cal_stage.py
python -B scripts/v5_cal_infer.py
python -B scripts/v5_cal_fit.py
python -B scripts/v5_cal_score.py
python -B tests/v5_cal_checks.py
```

This is constrained three-label reading. The language model may have encountered public benchmark items during pretraining. No clinical decision, generated citation, free-text hallucination rate or spatial-analysis workflow was evaluated here.
