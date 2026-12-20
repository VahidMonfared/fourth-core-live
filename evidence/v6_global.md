# How does Fourth Core compare with GPT-4?

**Fourth Core's [V5 Qwen2.5 3B reader](v5_pqa.md) answered 337/500 questions correctly (67.4%). The published GPT-4 result was 376/500 (75.2%), a gap of 39 answers.** GPT-4 with Medprompt reached 410/500 (82.0%) using five calls per question. The direct GPT-4 prompt is closer to the [V6 local protocol](v6_gpu_plan.md), which gives each reader one call, zero examples, a constrained label and no tools. This project did not rerun GPT-4.

## Reading the same benchmark

[Jin et al.](https://aclanthology.org/D19-1259.pdf) set aside 500 of 1,000 expert-labeled PQA-L items for testing. Given a question and abstract without its conclusion, choose yes, no or maybe. The [official evaluator](https://raw.githubusercontent.com/pubmedqa/pubmedqa/master/evaluation.py) requires the exact test IDs. Each correct answer changes accuracy by 0.2 percentage points. Counts below are conversions of published percentages. The [reference data](v6_references.json) contain no item-level predictions, so paired significance tests against these systems are unavailable.

| Reference | Correct / 500 | Accuracy | Protocol and source |
|---|---:|---:|---|
| Majority | 276 | 55.2% | Always yes. [Jin et al., Nov 2019, Table 5](https://aclanthology.org/D19-1259.pdf) |
| MedGemma 4B | 367 | 73.4% | Medical training included PubMedQA examples. [Sellergren et al., 6 Oct 2026, Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC13668717/) |
| GPT-4 | 376 | 75.2% | Released model, zero-shot column. [Nori et al., 12 Apr 2023, Table 5](https://arxiv.org/pdf/2303.13375) |
| Human | 390 | 78.0% | One annotator against agreed labels. [Jin et al., Nov 2019, Table 4](https://aclanthology.org/D19-1259.pdf) |
| GPT-4o | 392 | 78.4% | MedGemma team's text evaluation. [Sellergren et al., 6 Oct 2026, Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC13668717/) |
| GPT-4-base | 402 | 80.4% | Separate base model, zero-shot column. [Nori et al., 12 Apr 2023, Table 5](https://arxiv.org/pdf/2303.13375) |
| OpenAI o3 | 404 | 80.8% | Journal version of the MedGemma evaluation. [Sellergren et al., 6 Oct 2026, Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC13668717/) |
| Med-PaLM 2 | 409 | 81.8% | Three sampled examples, 11-way self-consistency. [Singhal et al., 16 May 2023, Table 4 and §A.3.2](https://arxiv.org/pdf/2305.09617) |
| GPT-4 + Medprompt | 410 | 82.0% | Five similar training examples with model-generated explanations, five calls with shuffled choices and a vote. [Nori et al., 28 Nov 2023, Algorithm 1 and Table 1](https://arxiv.org/pdf/2311.16452) |

**Source checks, 20 December 2026.** The April GPT-4 paper puts 74.4% under five-shot and 75.2% under zero-shot. The November paper labels its 75.2% comparison five-shot. We use the original table for the prompt assignment. For o3 we use the journal result, which differs from the [earlier technical report, Table 3](https://arxiv.org/pdf/2507.05201). Sections 2.1.1 and 3.2 of that report describe MedGemma training and use of the official test split.

The [dataset authors' leaderboard](https://pubmedqa.github.io/) lists Medprompt first and dates its last update to 28 April 2024. It cannot establish a current world record. [Wu et al., 21 Feb 2025, §3.3 and Table 1](https://arxiv.org/pdf/2502.15944) report 82.6% for AutoMedPrompt on 500 randomly selected test questions. We could not confirm that these were the official 500 IDs, so that result stays outside the table.

## What the platform adds

**For an oncology researcher**, count how many of eight nominated cell pairs in an unseen field were correct, wrong or impossible to check. In [2,940 colorectal audits](v5_results.md), the browser reproduced all checked visible measurements within tolerance, yet 163 issued forecasts disagreed with the hidden observation. [SpatialBench, Jan 2026, Table 10](https://arxiv.org/pdf/2512.21907) includes neighborhood analysis. [SpatialBench-Long, May 2026, Table 1](https://arxiv.org/pdf/2605.28065) asks agents to recover biological claims from study data. No matching public comparison for the same-donor forecast surfaced in this search.

**For a platform engineer**, inspect the [local tool traces and results](v5_agents.md). The 3B controller reproduced 60/60 supported numbers but completed only 26/64 permitted reviews. The guard blocked 24/24 negative requests. [MCP-Atlas, May 2026, Table 1](https://arxiv.org/pdf/2602.00933) scores claims across 36 servers and accepts different tool paths. [τ-bench, Jun 2024, §3](https://arxiv.org/pdf/2406.12045) measures repeated success in retail and airline conversations. Here, branch order and permission checks matter, and repeated timing passes reuse the same cases.

**For latency and energy**, compare controllers on the same laptop and workload. A [March 2026 medical QA study, §3.4](https://www.mdpi.com/2504-4990/8/3/64) used INT8 inference on an RTX 4070 SUPER. [MediLITE-QA, 4 Nov 2026, Tables 4 and 8](https://www.mdpi.com/2071-1050/18/21/11245) measured CPU package energy on 25 clinical prompts separately from PubMedQA accuracy. The local NVML counter measures GPU device energy only. These studies give no basis for a speedup or energy-saving percentage against GPT-4.
