# Where ten readers agree and still miss the evidence

Fourth Core V9 answered **404 of 500** PubMedQA questions correctly. It had the highest observed macro F1 (0.6590) and balanced accuracy (64.99%) in this set of comparisons. Qwen 3.7 Plus scored four more correct answers. On the 55 questions labeled “maybe”, V9 got 11 right and Qwen 3.7 Plus got one right. V9 still missed 44 of those 55.

The largest practical concern is what passes review. **Of 37 V9 errors above the confidence cutoff, 26 were missed by every archived reader too.** V9 confidence is a weak safeguard against shared errors. Whether a different review rule catches them needs a prospective test.

[Full aggregate](v13_international.json) · [Paired uncertainty](v13_international_f1.json) · [Prior comparison](v11_sources.md) · [Review policy](v12_risk.md)

## The same 500 questions for every system

The comparison uses all ten available multiple-choice runs from [Nananukul and Kejriwal’s archive](https://doi.org/10.5281/zenodo.21736710). The [paper](https://arxiv.org/abs/2611.00460) discusses a broader set of models. Model names below follow the archive. The local run used frozen specialist readers. Training exposure, prompting, inference budget and hardware differ. All comparisons here are exploratory on a repeatedly evaluated benchmark. They do not establish a world ranking, cloud cost savings, clinical performance or the accuracy of the entire spatial agent.

| Reader | Correct | Accuracy | Macro F1 | Balanced accuracy | Yes / 276 | No / 169 | Maybe / 55 |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Fourth Core V9** | 404 | 80.8% | 0.6590 | 64.99% | 251 | 142 | 11 |
| Qwen 3.7 Plus | 408 | 81.6% | 0.5849 | 61.46% | 254 | 153 | 1 |
| Qwen 3.5 9B | 404 | 80.8% | 0.5991 | 61.49% | 254 | 147 | 3 |
| Llama 4 Maverick | 404 | 80.8% | 0.5895 | 61.23% | 252 | 150 | 2 |
| GPT-5.6 Luna | 390 | 78.0% | 0.5982 | 60.62% | 240 | 145 | 5 |
| DeepSeek V4 Flash | 389 | 77.8% | 0.6306 | 63.25% | 235 | 143 | 11 |
| Llama 3.1 8B | 389 | 77.8% | 0.5590 | 59.17% | 235 | 153 | 1 |
| Mistral Large 3 | 387 | 77.4% | 0.6386 | 64.44% | 225 | 149 | 13 |
| Ministral 8B | 385 | 77.0% | 0.6201 | 62.36% | 231 | 144 | 10 |
| DeepSeek V4 Pro | 380 | 76.0% | 0.6032 | 60.71% | 229 | 143 | 8 |
| GPT-OSS 20B | 375 | 75.0% | 0.6265 | 63.04% | 223 | 137 | 15 |
| Peer plurality | 409 | 81.8% | 0.6168 | 63.04% | 252 | 153 | 4 |

The last three columns give correct answers by reference class. Divide by the column denominator for recall. Balanced accuracy averages those three recalls. Macro F1 averages the three class F1 scores, taking both precision and recall into account. Mistral Large 3 was the closest single reader by both class-balanced measures. Its differences from V9 were inconclusive. The score ordering is descriptive.

Peer plurality pools the archived answers solely for context. Each reader contributes one valid vote. The first label in the order yes, no, maybe breaks ties. There were 11 ties and no invalid answers. Plurality reached 409/500, with only 4/55 “maybe” correct. No archived answer entered local training, inference or review selection.

## Which mistakes survive consensus?

| Reference | All ten peers missed | V9 alone correct | All eleven missed | All eleven chose the same wrong label |
|---|---:|---:|---:|---:|
| Yes | 7 | 1 | 6 | 5 |
| No | 6 | 0 | 6 | 4 |
| Maybe | 29 | 3 | 26 | 22 |
| **Total** | **42** | **4** | **38** | **31** |

The ten peers all got 296 questions right. V9 missed eight of these. Among the 38 questions every system missed, 26 carried a “maybe” reference, even though only 55/500 questions had that label. For 31 of the 38 misses, all eleven readers gave the same incorrect answer. Agreement alone cannot settle the reference label. The [annotation guide, appendix C](https://aclanthology.org/D19-1259.pdf#page=11) allows “maybe” for results that depend on conditions. The counts alone cannot distinguish difficult evidence from annotation disputes or other causes.

## What a reviewer would see

Before opening the reference answers or the archive, the grader sorts the sealed V9 predictions by increasing maximum probability. Input position resolves ties. The first 158 questions exactly match the cases below 0.80. The other 342 remain in the retained group. Every archived run is evaluated on these same two groups, regardless of its own confidence. This assesses the composition of V9’s queue. It does not evaluate a different system’s routing policy. No human corrections are assumed.

| Reader | Errors in 158 referred | Errors in 342 retained | All errors |
|---|---:|---:|---:|
| V9 | 59 | 37 | 96 |
| Qwen 3.7 Plus | 55 | 37 | 92 |
| Qwen 3.5 9B | 55 | 41 | 96 |
| Llama 4 Maverick | 61 | 35 | 96 |
| GPT-5.6 Luna | 66 | 44 | 110 |
| DeepSeek V4 Flash | 60 | 51 | 111 |
| Llama 3.1 8B | 62 | 49 | 111 |
| Mistral Large 3 | 61 | 52 | 113 |
| Ministral 8B | 71 | 44 | 115 |
| DeepSeek V4 Pro | 66 | 54 | 120 |
| GPT-OSS 20B | 74 | 51 | 125 |
| Peer plurality | 54 | 37 | 91 |

V9 referred 59/96 of its errors, including 12/38 shared failures and 47/58 errors where at least one peer was right. **The queue caught 31.6% of shared failures versus 81.0% of other V9 errors.** The retained group still contains 26 common failures, 21 of which had unanimous wrong answers. These are retrospective counts on selected subsets. All 500 cases remain in the benchmark denominator.

## Paired accuracy

A win means V9 alone was correct in that pair. A loss means the peer alone was correct. The two-sided exact McNemar test uses these discordant counts. The last column adjusts across the ten incumbent comparisons. The earlier [V11 analysis](v11_peers.json) adjusted across 20 tests involving two local policies. Its adjusted p for GPT-OSS 20B was 0.05571. The smaller family below yields 0.02785 on the same data. It supplies no new independent evidence.

| Peer | Wins | Losses | Net correct | Raw p | Holm 10 |
|---|---:|---:|---:|---:|---:|
| Qwen 3.7 Plus | 27 | 31 | -4 | 0.69400 | 1.00000 |
| Qwen 3.5 9B | 26 | 26 | 0 | 1.00000 | 1.00000 |
| Llama 4 Maverick | 27 | 27 | 0 | 1.00000 | 1.00000 |
| GPT-5.6 Luna | 39 | 25 | +14 | 0.10342 | 0.62525 |
| DeepSeek V4 Flash | 47 | 32 | +15 | 0.11466 | 0.62525 |
| Llama 3.1 8B | 45 | 30 | +15 | 0.10534 | 0.62525 |
| Mistral Large 3 | 53 | 36 | +17 | 0.08932 | 0.62525 |
| Ministral 8B | 50 | 31 | +19 | 0.04483 | 0.35863 |
| DeepSeek V4 Pro | 53 | 29 | +24 | 0.01064 | 0.09574 |
| GPT-OSS 20B | 59 | 30 | +29 | 0.00279 | 0.02785 |

The aggregate also contains paired recall tests with a separate Holm adjustment across three classes and ten peers. The “maybe” recall comparison with Qwen 3.7 Plus had adjusted p = 0.05273. Its observed count difference is uncertain.

## Post hoc paired uncertainty

After seeing the class-balanced results, we compared V9 to the ten readers and their plurality using two additional metrics. The following differences are V9 minus comparator. Each interval uses 100,000 paired bootstrap replicates stratified by the three reference labels. This keeps the class counts fixed. The intervals are nominal 95% percentile intervals. They do not account for multiple comparisons, repeated use of this test or model retraining.

Two-sided randomization tests exchange the two predictions within each question independently with probability 0.5. For each comparison, we sample 100,000 exchanges, count ties as extreme and add one to the numerator and denominator. The tests assume prediction exchangeability under the null. Holm 11 adjusts within each metric. Holm 22 adjusts across both metrics and all comparators. Only the macro F1 comparison against Llama 3.1 8B cleared 0.05 under Holm 22. No balanced accuracy comparison did.

### Macro F1 differences

| Comparator | Difference | 95% interval | Raw p | Holm 11 | Holm 22 |
|---|---:|---:|---:|---:|---:|
| Qwen 3.7 Plus | 0.0740 | 0.0251 to 0.1243 | 0.01770 | 0.17530 | 0.35060 |
| Qwen 3.5 9B | 0.0599 | 0.0140 to 0.1082 | 0.02922 | 0.20454 | 0.49674 |
| Llama 4 Maverick | 0.0694 | 0.0219 to 0.1192 | 0.01753 | 0.17530 | 0.35060 |
| GPT-5.6 Luna | 0.0607 | 0.0093 to 0.1122 | 0.02379 | 0.19032 | 0.42822 |
| DeepSeek V4 Flash | 0.0284 | −0.0311 to 0.0872 | 0.34625 | 0.90589 | 1.00000 |
| Llama 3.1 8B | 0.1000 | 0.0498 to 0.1507 | 0.00090 | 0.00990 | 0.01980 |
| Mistral Large 3 | 0.0203 | −0.0415 to 0.0812 | 0.52019 | 0.90589 | 1.00000 |
| Ministral 8B | 0.0388 | −0.0223 to 0.0989 | 0.20968 | 0.90589 | 1.00000 |
| DeepSeek V4 Pro | 0.0557 | 0.0011 to 0.1100 | 0.04599 | 0.27594 | 0.73583 |
| GPT-OSS 20B | 0.0325 | −0.0226 to 0.0870 | 0.24112 | 0.90589 | 1.00000 |
| Peer plurality | 0.0421 | −0.0153 to 0.0992 | 0.18118 | 0.90589 | 1.00000 |

### Balanced accuracy differences in percentage points

| Comparator | Difference | 95% interval | Raw p | Holm 11 | Holm 22 |
|---|---:|---:|---:|---:|---:|
| Qwen 3.7 Plus | 3.529 | −0.317 to 7.637 | 0.10973 | 0.65924 | 1.00000 |
| Qwen 3.5 9B | 3.500 | −0.063 to 7.331 | 0.08099 | 0.65924 | 1.00000 |
| Llama 4 Maverick | 3.756 | 0.001 to 7.803 | 0.07626 | 0.65924 | 1.00000 |
| GPT-5.6 Luna | 4.373 | 0.197 to 8.675 | 0.04896 | 0.48960 | 0.73583 |
| DeepSeek V4 Flash | 1.735 | −3.355 to 6.819 | 0.50880 | 1.00000 | 1.00000 |
| Llama 3.1 8B | 5.823 | 1.734 to 10.129 | 0.01041 | 0.11451 | 0.21861 |
| Mistral Large 3 | 0.547 | −4.830 to 5.909 | 0.84285 | 1.00000 | 1.00000 |
| Ministral 8B | 2.627 | −2.596 to 7.870 | 0.32805 | 1.00000 | 1.00000 |
| DeepSeek V4 Pro | 4.278 | −0.314 to 8.947 | 0.07325 | 0.65924 | 1.00000 |
| GPT-OSS 20B | 1.944 | −3.116 to 7.014 | 0.46325 | 1.00000 | 1.00000 |
| Peer plurality | 1.952 | −2.324 to 6.388 | 0.40459 | 1.00000 | 1.00000 |

## Reproduction

Both scripts check the V9 cost-only prediction digest before accessing any private grading records. They match 500 official IDs per archived reader, check the answer-letter mapping against the key and reproduce [the archive’s retry precedence](https://github.com/navapatn/medical-qa-llm-evaluation/blob/e135bcbf12f1ee1caeef72aff52649bf440976e4/code/analysis12/build_12model.py). All ten correct counts must match the archive’s summary CSV and the earlier paired report. The student and more recent experimental challengers play no role here.

For the portable checks, use the project environment, including NumPy 1.26.4. Neither portable command opens an answer key or item-level prediction stream. The supplemental script recomputes the paired resampling statistics from aggregate three-way counts indexed by reference, V9 and comparator. It uses PCG64, seed 184287 and chunks of 1,000.

~~~powershell
python -B scripts/v13_international.py portable
python -B scripts/v13_international_f1.py selftest
python -B scripts/v13_international_f1.py portable
~~~

For private regrading, supply the V9 prediction stream, official key and order in the prepared workspace and place the original [CC BY 4.0 archive](https://doi.org/10.5281/zenodo.21736710) at `.runtime/v11/peers/zenodo-deposit.zip`. Run the commands below. Existing results are checked for equality and remain intact. The score mode writes a missing aggregate file, while verify requires one to exist.

~~~powershell
python -B scripts/v13_international.py score
python -B scripts/v13_international.py verify
python -B scripts/v13_international_f1.py score
python -B scripts/v13_international_f1.py verify
~~~
