# Local reading on the official PubMedQA test split

**Qwen2.5 3B answered 337 of 500 questions correctly (67.4%).** Predicting the development majority, yes, gave 276 correct (55.2%). The primary prompt missed 52 of the 55 reference maybe answers. The practical implication for this research assistant is to check evidence availability outside the model and keep uncertain cases available for review.

## Complete test results

| Decision rule | Correct / 500 | Accuracy | Macro F1 | Predicted yes / no / maybe |
|---|---:|---:|---:|---:|
| Primary question first | 337 | 67.4% | 0.5031 | 268 / 212 / 20 |
| Development majority | 276 | 55.2% | 0.2371 | 500 / 0 / 0 |
| Secondary evidence first | 178 | 35.6% | 0.3473 | 67 / 190 / 243 |

All predictions were valid label strings. The two model prompts changed both the wording and the order of information, so this contrast cannot isolate which change drove the difference. Both sets of predictions were checked against all and only the authors' 500 test PMIDs using the same scikit-learn accuracy and macro-F1 formulas as their evaluator.

| Label | Reference count | Primary precision | Primary recall | Primary F1 | Secondary precision | Secondary recall | Secondary F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| yes | 276 | 76.87% | 74.64% | 0.7574 | 85.07% | 20.65% | 0.3324 |
| no | 169 | 60.38% | 75.74% | 0.6719 | 47.37% | 53.25% | 0.5014 |
| maybe | 55 | 15.00% | 5.45% | 0.0800 | 12.76% | 56.36% | 0.2081 |

## What happened without evidence?

On the first 100 cases in the fixed hash order, the primary prompt with excerpts got **78 correct**. With the excerpts omitted it returned **no on all 100**, giving 33 correct under the unchanged full-article key. The prediction changed on 61 items. Supplying the excerpts helped on 49 and hurt on four. This was a paired perturbation on those 100 questions. The full 500-item result is the better performance summary. A missing-source check should happen before a reading tool is called.

## Can two prompts identify uncertain questions?

The model produced identical labels on 193 questions and directly opposing yes/no answers on 76. The remaining cases involved a disagreement with maybe. Define coverage as accepted decisions per 500, and selective risk as the fraction wrong among accepted decisions.

| Rule for accepting a definite answer | Accepted | Correct among accepted | Risk | Coverage | Correct per 500 |
|---|---:|---:|---:|---:|---:|
| Primary yes or no | 480 | 334 / 480 (69.58%) | 30.42% | 96.0% | 66.8% |
| Secondary yes or no | 257 | 147 / 257 (57.20%) | 42.80% | 51.4% | 29.4% |
| Both agree on yes or no | 177 | 132 / 177 (74.58%) | 25.42% | 35.4% | 26.4% |

Consensus deferred 323 questions, including **205 that the primary prompt answered correctly**. It routed 39 of 55 human maybe labels to review (70.91%). Those 39 made up 12.07% of the queue, close to the 11.0% prevalence in the whole test. Agreement still accepted 45 errors. These figures show a substantial cost in coverage and only modest enrichment of ambiguous items in the deferred group.

## Local measurements

On an NVIDIA GeForce RTX 3060 Laptop GPU, Ollama 0.34.4 reported 2,159,374,499 loaded model bytes in VRAM. This is a model allocation observation, without a peak-memory claim. Initial launch and warmup took 87.61 seconds for the primary process and 14.68 seconds for the second process. Generation times below exclude those warmups and label scoring. Evaluated token counters are reported by Ollama and can reflect prompt-prefix reuse.

| Condition | Calls | Total generation time | Median | p95 | Evaluated input tokens | Generated tokens |
|---|---:|---:|---:|---:|---:|---:|
| Primary | 500 | 138.80 s | 251.6 ms | 341.6 ms | 223,641 | 2,000 |
| Question only | 100 | 13.00 s | 123.6 ms | 205.6 ms | 12,925 | 400 |
| Secondary | 500 | 129.93 s | 248.6 ms | 387.1 ms | 236,163 | 2,000 |

The first ten measured primary calls averaged 0.188 s, permitting the complete run. The inference processes made 1,100 measured local generations and two unscored warmups. No credential or external inference service was used.

## What this measures

[Jin et al., EMNLP-IJCNLP 2019](https://aclanthology.org/D19-1259/) introduced PubMedQA. We used the authors' [PQA-L release](https://github.com/pubmedqa/pubmedqa) and all 500 IDs from their [evaluation procedure](https://github.com/pubmedqa/pubmedqa/blob/master/evaluation.py). The task is to return one of three labels, yes, no or maybe, for an abstract-based question. This checks a local language model's reading under a constrained answer format. The model receives no spatial measurements or MCP tools.

The [design lock](v5_pqa_plan.md) specified the official split, salted ordering, timing cutoff and missing-context check before download and inference. No example was selected by its label, topic or difficulty. The first ten measured calls were below the runtime cutoff, so the full 500 stayed in the primary evaluation. All are included in the denominator. The comparison is the most frequent class in the other 500 PQA-L records. The model received no demonstration examples.

## How answers stayed separate

1. Acquisition fetched the authors' public source and test-key files. Only the keys of the latter determined membership. The export whitelisted `QUESTION` and `CONTEXTS`, placed the records in a hash-based order and removed the identifiers. The original files and index mapping stayed in ignored storage.
2. Inference ran separately, using only an ordered question/context file for benchmark inputs. It checked the file hash, record count and allowed fields. A Python audit hook blocks ordinary file opens in other project data directories from that process. Each request used one private loopback generation with the same instructions, constrained JSON, seed 173, temperature zero, 4,096 context tokens and up to 12 output tokens. The process preserved the complete ordinal prediction stream and produced its SHA-256 digest before grading.
3. After the first run began and before inspecting answers or grades, we added an [exploratory consensus check](v5_pqa_second_plan.md). A second reader put the evidence first and emphasized interpretation of statistical comparisons. It ran the same model independently over all 500 inputs with access to neither the earlier predictions nor the reference data. Both runs used the same weights, so shared errors are possible. Accept only when both texts prompt identical definite answers. Abstain on any disagreement, invalid output or maybe. The accepted subset includes any human maybe examples to which both runs incorrectly assigned the same definite label.
4. Scoring first verified both sealed prediction files, inference code, task input and per-call logs. Then it read the key, restored PMIDs, verified each question and context against the source and checked the 500 official answers against PQA-L's curated labels. Only public PMIDs and model choices appear in the prediction files. The aggregate report includes prompts, settings, checksums, timing counters and class metrics.

The separation is procedural. It limits accidental access during this experiment. It is not third-party proctoring, and a public benchmark may have appeared during pretraining. The forced output vocabulary excludes free-form claims and citation generation. This study cannot establish a hallucination rate, treatment safety, or accuracy on unseen clinical questions. The missing-context intervention checks dependence on text. The official answer still describes the complete article, so a change to maybe after removing evidence can be appropriate even if the official key says yes or no.

## Reproduction

Run from the repository root with Python, requests and an existing local Qwen2.5 3B installation and research license. No weights or article texts are redistributed. The pinned model is licensed for non-commercial research. Use a fresh ignored `data/v5/pqa/` location for a new run. The scripts protect existing inputs and inference files from silent replacement. The scoring step replaces the report and public prediction projections.

The combined consensus grader requires two complete 500-item runs. If another machine triggers the initial timing cutoff, its 100-item primary run cannot reproduce the full comparison. The offline verification command still works on the released reports.

```powershell
python -B scripts/v5_pqa_fetch.py
python -B scripts/v5_pqa_infer.py
python -B scripts/v5_pqa_second.py
python -B scripts/v5_pqa_score.py
python -B tests/v5_pqa_checks.py
```

The last command can be run independently against the public [report](v5_pqa.json), primary, second, consensus and question-only prediction lists. It checks arithmetic, ordering, projection hashes and process settings. Independent regrading against the official labels requires the authors' answer file.
