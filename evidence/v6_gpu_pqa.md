# Reading 500 PubMedQA questions on one laptop

**Qwen 3B had the highest full accuracy in this run. Qwen 7B had the highest macro F1.** The smaller model used 3.851 GPU Wh to answer 500 questions, compared with 6.943 Wh for Qwen 7B and 8.529 Wh for Llama 8B. All three struggled with the 55 human “maybe” answers. A seven-question difference between the two Qwen models does not establish general superiority.

| Reader | Correct / 500 | Accuracy | Macro F1 | Predicted yes / no / maybe | Human maybe recovered / 55 |
|---|---:|---:|---:|---:|---:|
| Qwen2.5 3B | 337 | 67.4% | 0.5031 | 268 / 212 / 20 | 3 |
| Qwen2.5 7B | 330 | 66.0% | 0.5407 | 263 / 153 / 84 | 11 |
| Llama 3.1 8B | 294 | 58.8% | 0.3120 | 476 / 24 / 0 | 0 |
| Development majority, always yes | 276 | 55.2% | 0.2371 | 500 / 0 / 0 | 0 |

All 1,500 retained responses were valid. The 3B model reproduced every label of the prior primary run. The 7B model made 84 “maybe” predictions with only 11 correct. Llama chose “yes” on 95.2% of the test. These measurements concern one locked template and decoding contract per model. Other prompts, decoding strategies and model versions may behave differently.

| Reader | Label | Precision | Recall | F1 |
|---|---|---:|---:|---:|
| Qwen 3B | yes | 76.87% | 74.64% | 0.7574 |
| | no | 60.38% | 75.74% | 0.6719 |
| | maybe | 15.00% | 5.45% | 0.0800 |
| Qwen 7B | yes | 78.71% | 75.00% | 0.7681 |
| | no | 73.20% | 66.27% | 0.6957 |
| | maybe | 13.10% | 20.00% | 0.1583 |
| Llama 8B | yes | 57.56% | 99.28% | 0.7287 |
| | no | 83.33% | 11.83% | 0.2073 |
| | maybe | Undefined | 0.00% | 0.0000 |

The scorer uses zero for precision with no predictions. Macro F1 averages the three class F1 scores equally. The reference supports were 276 yes, 169 no and 55 maybe.

## How often did a second reader help?

| Pair, first versus second | Both correct | First alone correct | Second alone correct | Neither correct | Same answer |
|---|---:|---:|---:|---:|---:|
| Qwen 3B vs Qwen 7B | 281 | 56 | 49 | 114 | 358 |
| Qwen 3B vs Llama 8B | 224 | 113 | 70 | 93 | 289 |
| Qwen 7B vs Llama 8B | 224 | 106 | 70 | 100 | 282 |

At least one reader chose the correct answer on 427 questions. This count uses the answer key and gives an upper bound for a selector restricted to the three responses. In practice the selector must decide which reader to trust without seeing the key. **All three were wrong on 73 questions.**

## Time, energy and heat

| Reader | Warm wall s | Cooling s¹ | Median / p95 ms | Evaluated / generated tokens | GPU Wh | Reported VRAM bytes | Peak sampled MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Qwen 3B | 325.33 | 219.05 | 181 / 6,428 | 223,641 / 2,000 | 3.851 | 2,159,374,499 | 2,347 |
| Qwen 7B | 634.32 | 460.61 | 311 / 7,612 | 223,641 / 2,000 | 6.943 | 4,748,056,984 | 4,815 |
| Llama 8B | 878.29 | 643.53 | 411 / 9,860 | 216,424 / 2,000 | 8.529 | 5,271,715,839 | 5,337 |

¹ Measured waits on retained requests. No launch reported model bytes outside VRAM. Maximum monitor temperature was 79°C on each run. Request-boundary samples reached 80°C, 79°C and 80°C respectively. The high p95 reflects forced cooling during continuous workloads. The environment and model order were fixed. These were single complete reading passes with no cross-device replication.

Launch and warmup took 8.96 s for Qwen 3B, 11.54 s for Qwen 7B and 8.46 s for Llama 8B. The local Llama runner returned HTTP 500 on the request after 221 saved responses. We retained those 221, shut down the server, verified GPU memory release, then restarted with the same settings and read the remaining 279. The second launch took 9.68 s. Llama time and energy sum the two completed segments, excluding the failed request, associated waiting, setup and downtime. The underlying JSON contains both process summaries. This recovery limits a direct throughput comparison.

## Scope

This is a separate task from the [MCP review workflow](v6_gpu.md). It checks whether a constrained local reader can reproduce one of three human reference labels from an abstract-based question. The question and evidence are provided. There is no search, citation generation, tool access, calibration, abstention policy or medical decision. A model can make an incorrect choice even when its output is syntactically valid.

The [PubMedQA authors](https://github.com/pubmedqa/pubmedqa) published the curated PQA-L data and [evaluation key](https://github.com/pubmedqa/pubmedqa/blob/master/data/test_ground_truth.json). The [paper](https://aclanthology.org/D19-1259/) describes the benchmark. We used all 500 official test PMIDs in the same pre-existing hash order. The original small reader had already been tested on this public set. Results are descriptive. Model pretraining may have included benchmark items, and multiple items can address related topics.

## Isolation and matching

The lock captures the [plan](v6_gpu_plan.md), prompts, inference scripts, model manifests and thermal monitor. One private GPU runner at a time received the same question-first instruction, constrained JSON strings, seed 173, temperature zero, 4,096-token context, a 12-token output ceiling and four CPU threads. Each model used its own native template and tokenizer. Equal settings do not imply equal token counts. No score-based reruns or prompt variations were allowed. This is the original V5 question-first prompt.

The reader verified one SHA-256-pinned file with exactly two fields per record, question and contexts. It received no article identifiers, long answers, MeSH entries or answer labels. A Python audit hook disallowed ordinary file reads elsewhere in project data and blocked prior result files other than the experiment lock. Separate directories retained the response order and numeric measurements. Each stream was sealed before grading. This is a procedural safeguard against accidental leakage, with no independent proctor. The scorer verifies all three streams before opening the answer key. A separate [development addendum](v6_gpu_dev_plan.md) addresses the other 500 articles for downstream work. It does not modify the locked forecasts.

## Separate 500-question development split

After sealing all official predictions, the same readers ran on the other 500 articles. The addendum lock, timing record and ordinal predictions preserve this separate run. The exported vectors follow the staged development order. No author labels, PMIDs or abstract text are included in them. These additional 1,500 calls are excluded from all official test costs above.

| Reader in execution order | Calls | Elapsed s | Cooling s | GPU Wh | Maximum sampled °C |
|---|---:|---:|---:|---:|---:|
| Qwen 7B | 500 | 496.70 | 316.75 | 5.796 | 79 |
| Llama 8B | 500 | 636.62 | 365.28 | 7.257 | 80 |
| Qwen 3B | 500 | 278.97 | 173.34 | 3.264 | 79 |

Each model released its GPU allocation before the next launch. The monitor logged no AC or sensor failures. The measurements depend on cooling history and other system activity. Subtracting cooling waits can describe time spent on active work but does not reconstruct a thermally unconstrained experiment.

## Measurement and reproduction

See the [controller report](v6_gpu.md) for model sources, terms, thermal settings, device measurements and limitations. The warm pass includes forced cooling and local progress writes between successive questions. Request p95 includes forced waits. The NVML counter measures cumulative GPU energy and excludes CPU and other components. Startup and one warmup are recorded separately. This public benchmark provides no basis for comparing reliability on private clinical data or estimating free-text hallucination rates.

The [results](v6_gpu_pqa.json) include full class metrics and cross-reader agreement. Predictions contain public PMIDs and output labels. No questions, abstract text or model weights are redistributed. The report and its checks can be used offline. If the authors' original answer file is already present, the verification command also recomputes the accuracy directly.

For a fresh run prepare the [V5 label-free cache](v5_pqa.md) and [V6 local weights](v6_gpu.md). Preserve existing artifacts and use a clean working copy without generated output files. Retain both protocol locks. Readers resume only from their own matching checkpoints. Use the same interpreter throughout. The optional development commands produce the non-test readings after the official streams have been sealed, using the staged development file.

~~~powershell
python -B tests/v6_gpu_checks.py LockTests ReadingTests
python -B scripts/v6_gpu_pqa.py --model q3
python -B scripts/v6_gpu_pqa.py --model q7
python -B scripts/v6_gpu_pqa.py --model l8
python -B scripts/v6_gpu_score.py pqa
python -B scripts/v6_gpu_dev.py --model q7
python -B scripts/v6_gpu_dev.py --model l8
python -B scripts/v6_gpu_dev.py --model q3
python -B scripts/v6_gpu_dev_export.py --model all
python -B tests/v6_gpu_checks.py
~~~
