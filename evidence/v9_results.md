# Fourth Core · Does the evidence justify a definite answer?

**A local reader reproduced 398 of 500 official PubMedQA answers. It correctly identified only one of the 55 inconclusive ones.** We measured how the answer changed when evidence disappeared, how often a review gate helped, and what happened after moving to three outside collections. The [interactive study](https://vahidmonfared.github.io/fourth-core-live/v9.html) uses saved aggregate data. The [spatial agent](https://vahidmonfared.github.io/fourth-core-live/#question) has separate tests.

**A later [two-model study](v9_pair.md) reached 404/500.** This is 46 short of 90%. An exact shortcut for a separate bounded rule reproduced its own 401 correct labels using 614 item evaluations. The same 500 questions were used in every comparison.

In a [follow-up focused on inconclusive answers](v9_uncertain.md), multiplying the combined maybe score by three held accuracy at 404/500, raised macro F1 to 0.659 and recovered 11/55 uncertain cases. Precision on that class was 11/26. A separate development-trained correction did not improve full coverage accuracy.

## How the local reader works

1. Use [Jin et al.'s 500 official PQA-L test questions](https://aclanthology.org/D19-1259/) in a fixed anonymous order. Reserve the other 500 for development. Provide each question and abstract sections with the conclusion withheld. Keep answer keys, reference decisions, article IDs and earlier votes outside the inference input. Publish the protocols and checksums. Save the complete ordered predictions before grading.
2. Load the frozen [Fiorillo v0.5 specialist](https://huggingface.co/johanneli/fiorillo-v0.5) and [Qwen3-4B-Base](https://huggingface.co/Qwen/Qwen3-4B-Base). The authors trained the adapters and decision head. We implemented the local inference path and tests. Their published method already reports 79.6% on this test. Prior use of this benchmark informed model choice. Training overlap with source articles cannot be excluded.
3. Sort by length, right-pad groups of six, load a single decoder block and apply it to all groups before loading the next. The base checkpoint occupies about 8.05 GB on disk. The local RTX 3060 Laptop GPU has 6 GiB of VRAM. We keep the hidden activations, stream 36 decoder layers with BF16 weights, apply rank-16 LoRA updates directly, and skip autoregressive generation and the vocabulary projection. A 2560-to-1024 projection and two masked bidirectional layers score the three answer markers. The released temperature and intercepts calibrate those scores. The top class is the prediction. All 215,396 tokens fit without clipping in the 768-token window per question.
4. For each linear adapter the update is **Wx + 2B(Ax)**. With candidate scores z, compute softmax of **z / exp(0.68532) + [0, −0.39206, −1.13449]** in yes, no, maybe order. The equation explains the decision step. The transformer producing z remains a learned model. This explains why a calibrated “maybe” must overcome a penalty. For a review gate, compare the largest normalized score with a threshold. Keep a separate count of withheld answers.

**One measured full pass** took 269.98 seconds, 2.894 GPU-board Wh, with 1,932 MiB peak PyTorch allocation and 66 °C maximum observed GPU temperature. The end-of-group board sample was 2,777 MiB. This is batch throughput of 1.85 questions per second. It includes weight streaming within the batch. It excludes setup, downloads, input tokenization and initial model preparation. Board counters include background GPU activity and exclude other laptop components. No matched GPT-4 energy, memory, price or latency measurement exists. [Earlier measured agent costs](v6_gpu.md) concern a different task.

## Same 500 questions with six locked decisions

| Decision | Correct | Accuracy | Macro F1 | Correct / predicted maybe |
|---|---:|---:|---:|---:|
| Question alone | 293 | 58.6% | 0.369 | 0 / 0 |
| Abstract, no calibration | 392 | 78.4% | 0.621 | 8 / 21 |
| **Published calibration** | **398** | **79.6%** | **0.570** | **1 / 3** |
| Multiply maybe by 1.5 | 396 | 79.2% | 0.578 | 2 / 7 |
| Multiply maybe by 2 | 395 | 79.0% | 0.595 | 4 / 13 |
| Multiply maybe by 3 | 389 | 77.8% | 0.640 | 13 / 41 |

Adding the excerpts fixed 126 wrong answers and lost 21 previously correct ones. Against the [earlier 364/500 classifier](v7_reading.md), the calibrated specialist recovered 57 and lost 23, a gain of 6.8 percentage points. The paired two-sided exact p-value is 0.000183 for this descriptive comparison on a previously used benchmark. The 95% Wilson interval on 398/500 is 75.85–82.90%. The three class recalls were 249/276 yes, 148/169 no, and 1/55 maybe. Of the 102 errors, **54 came from the 55 inconclusive items**. The ten-bin expected calibration error was 0.047 and the three-class Brier score was 0.315. Good aggregate calibration can hide very poor recall for a rare answer.

At a fixed confidence threshold of 0.80 there were 265 correct answers, 27 mistakes, and 208 deferrals. Accuracy among the 292 kept answers was 90.8% at 58.4% coverage. Achieving 85% over all 500 would require 425 correct. A reviewer would need at least 160 correct decisions across the remaining 208 to reach that target if all issued answers stayed fixed. **No human judgments were collected.** That arithmetic is a workload scenario. The [additional Qwen vote experiment](v9_fusion.md) recovered some uncertain answers while increasing confident errors.

The [published GPT-4 zero-shot result](https://arxiv.org/pdf/2303.13375#page=10) is 75.2%. [GPT-4 with Medprompt](https://arxiv.org/pdf/2311.16452#page=12) reports 82.0%. These protocols use different training, demonstrations and compute. We have no paired GPT-4 output stream. The descriptive gap of +4.4 points to the first rate cannot establish superiority. See [comparison definitions and further reports](v9_sources.md) and the [complete aggregate table](v9_fixed.json).

## How much transfers to new sources?

| Supplied evidence | Always yes | Frozen specialist | Cluster 95% interval | Missing evidence identified |
|---|---:|---:|---:|---:|
| BioASQ 11b, selected snippets | 138/180 | 161/180 · 89.4% | 84.8–93.9% | Binary task |
| SciFact, one cited abstract | 108/276 | 123/276 · 44.6% | 38.5–50.9% | 0/110 |
| HealthVer, one assigned abstract | 78/180 | 85/180 · 47.2% | 38.6–55.5% | 0/60 |

BioASQ used a deterministic sample of historical training questions held out from our local development, with expert snippets supplied. The reference task is binary. SciFact uses single-citation development claims and HealthVer uses the processed test split. For the latter two tasks maybe means insufficient evidence in the assigned document. The three sampling designs and labels differ. Avoid averages or leaderboard comparisons. No exact normalized question or consecutive 12-word evidence match appeared across the audited collections. This does not rule out training contamination. The three protocols include all selected rows, including seven clipped HealthVer prompts.

**A control with practical consequences.** On 22 pairs of opposed verdicts for the same SciFact abstract, the reader got both sides right six times. After seeing the failures we added a separate [13-feature sufficiency classifier](v9_suff.md) trained on disjoint SciFact training documents. It changed the score from 123 to 185 on SciFact and from 85 to 86 on HealthVer. A simple lexical rule scored 186 and 83 respectively. The classifier's false referral rate rose from 18.7% to 55.8% on the second source. These are exploratory follow-ups on reused panels. A new target-domain holdout is required.

[Transfer figure](v9_external.pdf) · [SciFact methods](v9_external_plan.md) · [Paired claims](v9_external_contrast.md) · [Other sources](v9_more_plan.md) · [Reader figure](v9_reader.pdf)

## Which part runs in the demo?

The public workspace routes bounded study questions to local tools. A human must choose how to proceed. An optional small local SmolLM2 proposes an extra check. The GPU paper readers are separate. [Hybrid retrieval](v9_search.md) uses a learned INT8 bilingual encoder alongside BM25 and returns passages with attribution. No LLM writes a free-form summary of the retrieved passages. The [guarded version](v9_route.md) screens mixed instructions before the first tissue read. Neither local retrieval nor policy adherence measures clinical accuracy. The [standalone version](v9_private.md) disables network requests and model downloads after loading. Demonstrate only public study examples.
