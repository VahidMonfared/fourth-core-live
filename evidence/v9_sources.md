# What would 80% on PubMedQA mean?

**400 correct answers out of 500 would be 24 more than the published GPT-4 zero-shot figure and ten fewer than GPT-4 with Medprompt.** One question is 0.2 percentage points. It takes 377 correct to exceed 75.2%, 400 to reach 80% and 411 to exceed 82%. These are thresholds, independent of any local result.

## Same target, different experiments

[Jin et al., 2019, §§3–5](https://aclanthology.org/D19-1259.pdf) reserved 500 of the 1,000 expert-labeled PQA-L questions for the test. In the reasoning-required task the reader receives a question and the abstract context with the concluding answer withheld. The [authors' evaluator](https://github.com/pubmedqa/pubmedqa/blob/master/evaluation.py) checks that the prediction IDs match the test set and reports accuracy and macro F1. Use all 500 questions, including the inconclusive ones. Report the coverage of a review policy separately.

The rates below are external reports. The 500-question equivalents help interpret their scale. For averages across seeds, an equivalent count need not correspond to any single run. Different prompts, training data, retrieval, numbers of calls and test exposure limit the comparison.

| Reference | Accuracy | Equivalent / 500 | Source and protocol |
|---|---:|---:|---|
| GPT-4 | 75.2% | 376 | [Nori et al., Table 5](https://arxiv.org/pdf/2303.13375#page=10) · zero examples, released model |
| MediSwift-XL dense | 76.8% | 384 | [Thangarasa et al., Table 3 and Appendix A.2](https://aclanthology.org/2024.findings-acl.14.pdf#page=8) · 1.21B, multi-stage supervised training, official splits and evaluator, mean over three seeds |
| One annotator | 78.0% | 390 | [Jin et al., Table 4](https://aclanthology.org/D19-1259.pdf#page=7) · macro F1 0.7219, with the conclusion withheld |
| GPT-6 Sol, medium reasoning | 78.2% | 391 | [Jev in Medicine preprint, Table 2 and Supplement S1](https://arxiv.org/pdf/2609.34024#page=5) · authors verified the official IDs and retained the section headings |
| Jev 1.13 | 78.4% | 392 | [Same preprint, Tables 2–3](https://arxiv.org/pdf/2609.34024#page=5) · constrained response on the same items |
| GPT-4o | 78.4% | 392 | [MedGemma journal paper, Tables 1–2](https://pmc.ncbi.nlm.nih.gov/articles/PMC13668717/) · 500 questions in the text benchmark |
| Fiorillo s7_b3 | 79.6% | 398 | [Fiorillo v0.5 model card, PubMedQA section](https://huggingface.co/johanneli/fiorillo-v0.5) · calibrated Qwen3-4B specialist, developer-reported, previous test use disclosed |
| GPT-4-base | 80.4% | 402 | [Nori et al., Table 5](https://arxiv.org/pdf/2303.13375#page=10) · distinct base model, zero examples |
| OpenAI o3 | 80.8% | 404 | [MedGemma journal paper, Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC13668717/) · same evaluation as the GPT-4o row |
| Med-PaLM 2 | 81.8% | 409 | [Singhal et al., Table 4 and §3.1](https://arxiv.org/pdf/2305.09617#page=8) · development-selected strategy with eleven-way self-consistency |
| GPT-4 with Medprompt | 82.0% | 410 | [Nori et al., §4 and Table 1](https://arxiv.org/pdf/2311.16452#page=12) · five demonstration examples, five-member ensemble, shuffled answer choices |

The April GPT-4 paper gives 74.4% with five examples and 75.2% with zero. The November Medprompt table labels its reference column with five examples and lists 75.2%. We use the original table for the zero-shot comparison. A supervised decision rule, learned calibration or a PubMedQA-tuned checkpoint makes the **overall system supervised**, even when each inference prompt contains zero demonstrations.

## An additional target for uncertainty

The official test contains 276 yes, 169 no and 55 maybe labels. A model that never chooses maybe can still reach 89% if all other answers are correct. A system could therefore exceed 80% while missing every inconclusive result. The [Jev preprint, §3.2 and Supplement S1](https://arxiv.org/pdf/2609.34024#page=6) reports recall of 15/55 for Jev and 25.5% for GPT-6 Sol with medium reasoning. Jev's macro F1 was 0.654. Its 87.8% accuracy at a 0.90 confidence cutoff covered only 76.8% of questions. Use 78.4% for the full comparison.

For each reader, report correct maybe answers out of 55, precision among the answers called maybe, macro F1 and overall accuracy. Deferring a case sends it to a reviewer. Deferral does not predict the reference label maybe. A count of excluded or deferred questions belongs alongside any estimate of accuracy on selected answers. This task measures label agreement on articles. It cannot establish a free-text hallucination rate or clinical safety.

## Why the original leaderboard cannot establish a world record

The [dataset authors' leaderboard](https://pubmedqa.github.io/) lists Medprompt first at 82.0% and dates its last update to 28 April 2024. Newer reports use other experimental designs.

* The [EMR multi-agent preprint, §4.1, Table 1 and Appendix A](https://arxiv.org/pdf/2609.15161#page=7) reports mean scores of **83.5% with Qwen3-8B and 93.4% with GPT-4o** over three runs. The authors describe mining experience from 500 examples and evaluating on the 500 official test items. The report does not clearly specify which abstract fields the agents saw. The numbers describe a multi-agent pipeline with an experience store. They are useful context, but the input contract could not be verified here.
* The [oncology consensus system, Tables I–II](https://arxiv.org/html/2512.14321v1) reports 83.6% for a 1,000-question PubMedQA evaluation. The larger denominator includes items outside the official test.
* [AutoMedPrompt, §3.3 and Table 1](https://arxiv.org/pdf/2502.15944#page=6) reports 82.6% and describes a random sample of 500 test items. [AccurateRAG, Table 2](https://arxiv.org/pdf/2510.02243#page=6) reports 82.4% with retrieval. The inspected reports did not establish identical test IDs and the same context-only inputs for these comparisons.

## Which compact checkpoints could be audited?

The [Fiorillo model card](https://huggingface.co/johanneli/fiorillo-v0.5) describes a Qwen3-4B-Base reader with adapters and a decision head. It used PQA-A, pseudo-labeled PQA-U and PQA-L training data, then calibrated on 150 validation examples. The author reused the official test for several releases. The [public files](https://huggingface.co/johanneli/fiorillo-v0.5/tree/main) contain the specialist separately from its base model. Any different precision or input serialization needs its own measurement.

[Microsoft's BioGPT-Large-PubMedQA checkpoint](https://huggingface.co/microsoft/BioGPT-Large-PubMedQA) has a documented [fold-zero preparation workflow](https://github.com/microsoft/BioGPT/blob/main/examples/QA-PubMedQA/README.md). Treat the original training and development examples as potentially seen by this model. An evaluation on those examples cannot validate a new calibrator independently. Neither checkpoint's upstream training corpus can be certified free of the original articles based on these materials alone.

## What a defensible claim requires

Report the observed difference from an external published percentage as a descriptive gap. A paired test requires both systems' predictions on the same IDs. Use local paired corrections and regressions to quantify a local improvement. Keep the earlier protocol and all failed policies available. The official split has been used in earlier experiments here, so a new evaluation on independently curated articles is needed for a fresh generalization claim. Energy or latency claims require measurements over the same workload. A published accuracy alone says nothing about another system's electricity use.

Reviewed on 20 December 2026. The [previous comparison notes](v6_global.md) retain the earlier references and hardware caveats.
