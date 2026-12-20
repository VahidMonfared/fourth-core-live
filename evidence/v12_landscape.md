# PubMedQA comparisons for V12

**A score of 85% would clear the historical GPT-4 Medprompt result. It would still trail the 87.20% reported for Claude Opus 5.5 (high) in the [3 December 2026 Medmarks release](https://sophont.med/blog/medmarks-fall-2026/).** That was the highest PubMedQA entry among the 186 configurations in that snapshot. This comparison cannot establish a world ranking.

## What counts

[Jin et al.](https://aclanthology.org/D19-1259/) reserve 500 of the 1,000 expert-labeled questions for testing. The reasoning-required setting supplies the question and abstract context and withholds the conclusion. The [official scorer](https://github.com/pubmedqa/pubmedqa/blob/master/evaluation.py) requires all and only the test IDs and computes accuracy and macro F1 for yes, no and maybe. In a single run, one correct answer is 0.2 percentage points. Include every deferred question in the full denominator and show selective results with coverage separately.

## External benchmarks

| Source | PubMedQA result | What was measured |
|---|---:|---|
| [GPT-4, Table 5](https://arxiv.org/pdf/2303.13375#page=10) | 75.2% | Released GPT-4, zero examples. The same row reports 74.4% with five examples and 80.4% for the distinct GPT-4-base zero-shot model. |
| [Med-PaLM 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC11922739/) | 79.8% → 81.8% | Development-selected prompts, single run versus 11-way self-consistency on 500 questions. |
| [GPT-4 Medprompt, §4 and Table 1](https://arxiv.org/pdf/2311.16452#page=11) | 82.0% | Five retrieved examples and five answer-order calls. This is the [dataset leaderboard](https://pubmedqa.github.io/) reference. Its baseline shot label conflicts with the earlier GPT-4 table, which lists both counts explicitly. |
| [Nananukul and Kejriwal, Table 3](https://arxiv.org/pdf/2611.00460#page=9) | 81.6% | Qwen 3.7 Plus on all 500. The [V11 comparison](v11_sources.md) uses ten archived runs matched by PMID. Those paired tests apply only to the two local policies evaluated there. |
| [Medmarks, detailed scores](https://sophont.med/blog/medmarks-fall-2026/) | 87.20% | Claude Opus 5.5 (high). Gemini 4 Argon (high) scored 82.00%, Qwen3.6 27B Thinking 81.87%, Qwen3.5 9B Thinking 80.00% and Qwen3.5 4B Instruct 78.00%. |

Read the **PubMedQA column** in Medmarks. The headline win rate combines 27 subtasks. Its [evaluation code](https://raw.githubusercontent.com/MedARC-AI/medmarks/main/environments/pubmedqa/pubmedqa.py) selects official test IDs and formats the abstract sections, question and three options. The [technical report](https://arxiv.org/pdf/2605.01417#page=8) lists 500 questions in Table 7 and describes three runs for most multiple-choice tasks in §3.11, two with shuffled choices. Treat these percentages as external aggregate scores. They do not supply a single matched answer vector or paired significance test.

## Why larger numbers need context

* [EMR, Table 1 and Appendix A](https://arxiv.org/pdf/2609.15161#page=7) reports **93.4%** with GPT-4o and 83.5% with Qwen3-8B. The authors specify 500 experience-mining and 500 official test items. Their generic templates leave the precise abstract fields unclear. The 83.5% also requires clarification of aggregation because it cannot arise from one unweighted 500-item run.
* [MDTeamGPT, §4.1 and Table 1](https://aclanthology.org/2026.findings-acl.1427.pdf#page=6) reports **84.4% ± 0.8** with GPT-4 Turbo and training-derived memory. This is a mean and standard deviation across five runs. The exact test IDs remain unverified.
* [An evidence-weighted knowledge graph, §4.4](https://www.frontiersin.org/journals/public-health/articles/10.3389/fpubh.2026.1924985/full) reports **87.5% on 152 chronic-disease questions**. The same DeepSeek configuration scored 59.8% on the full 500 under its path-selection protocol.

Keep live search separate. [MIRAGE](https://github.com/gzxiong/MIRAGE) removes supplied context, and a [search-contamination audit, Appendix F](https://arxiv.org/pdf/2606.05241#page=14) flagged 65 of 100 sampled PubMedQA queries with one retrieval service. Reusing a public test split also makes design comparisons exploratory. The [HealthFC stress test](v12_health.md) probes transfer to a different source and evidence convention. Its accuracy belongs on a separate line.
