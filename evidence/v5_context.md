# What can Fourth Core be compared with?

**A correct spatial forecast, a successful tool call and a correct research answer are three different outcomes.** The international benchmarks below measure different parts of the workflow. A targeted search on 20 December 2026 found no public leaderboard that ranks eight predictions from 15 candidate cell pairs in a fourth field using three other fields from the same donor. This search cannot establish priority. Fourth Core has no official score on the listed boards.

## The closest scientific comparisons

| Published experiment | What it measures | Implication for a fair test |
|---|---|---|
| [Stage III colorectal cancer, *npj Precision Oncology*, Fig. 4](https://www.nature.com/articles/s41698-025-00853-5) | The authors studied 162 tumor regions from 52 cancers with one to eight images per sample. They counted neighbors within 6 µm of cell boundaries, tested attraction and avoidance by permutation and measured each pair's share of all neighboring pairs. | The [released cell centers and labels](https://zenodo.org/records/13901180) support a new centroid analysis. Reproducing the authors' boundary rule requires segmentation geometry. Only donors with at least four distinct measured tumor regions qualify for the primary forecast. |
| [Morpheus, *Nature Biomedical Engineering*, Fig. 2 and Supplementary Table 4](https://www.nature.com/articles/s41551-025-01357-0) | A U-Net predicted CD8 T-cell presence in patches from other image channels. Reported AUROCs were 0.87 for melanoma and 0.89 for colorectal liver metastases. Patients were split between development and testing. | The model sees channels from the tissue being predicted. Fourth Core sees no image or cell counts from the target field. Patch AUROC and correct calls per eight slots have different denominators. |
| [S²-omics, *Nature Cell Biology*, Fig. 2 and Extended Data Fig. 1c](https://www.nature.com/articles/s41556-025-01811-w) | Under a one-region budget, a 4 × 4 mm region selected from histology ranked in the top three for cell-type prediction accuracy against 500 random regions. | This optimizes where to measure. Fourth Core prioritizes which relationships to check. A joint experiment would need an identical area budget and untouched fields for scoring. |

**The strongest direct comparison is a rerun on the same inputs.** In the [previous Tietscher test](v4_results.md), XGBoost and two-step logistic regression each supplied 351 correct calls in 384 slots, versus 344 for the compact V4 model. The latter's 224 correct among 229 retained calls excluded 155 slots. A selective policy must report both yield and coverage. The [COZIpy](https://github.com/SchapiroLabor/COZIpy) comparison measures our forecasting adaptation of a spatial statistic.

## Which public tests should an agent take?

| Benchmark | Reference result | What must be run |
|---|---|---|
| [SpatialBench Verified V1](https://benchmarks.bio/spatial) and [SpatialBench-Long V1](https://benchmarks.bio/spatial-long), 18 December 2026 snapshot | GPT-6.3 Astra with Pi scored 80.3% on the 115 short evaluations. GPT-6.1 Terra with Pi scored 40.5% on the 21 long evaluations. | Use the specified datasets and official graders. Short tasks test analysis operations. [Long tasks](https://arxiv.org/abs/2605.28065) ask the agent to recover biological claims from data and experimental context. |
| [SPaRTA-Bench preprint](https://pmc.ncbi.nlm.nih.gov/articles/PMC13780556/) | Across a resource of 7,500 spatial question–SQL pairs, the authors report 10–40% zero-shot execution accuracy and 63–77% after fine-tuning for open-weight models. | Check the returned numerical result against the reference. A query can execute successfully while silently dropping zero-expression cells. |
| [MCP-Atlas paper](https://arxiv.org/abs/2602.00933) and [Scale leaderboard](https://labs.scale.com/leaderboard/mcp_atlas) | The board reports 83.6% top pass rate. The full suite has 1,000 tasks, 36 servers and 220 tools. Only 500 tasks are public. | Run a tool-using **client** with the prescribed servers, distractors and claim grader. [Local server throughput](v5_load.md) measures a different capability. |

The public template audit tested whether the interface recognized requests outside its scope. The [local MCP experiment](v5_agents.md) evaluates tool use on this project's tissue review tasks. Neither produced scores for the boards above. A future public-subset run should publish the exact manifest, model version, tool permissions, turn limit, grader, repetitions and failures. Report only the attempted split and its denominator.

## A matched challenge for this application

1. Freeze donor eligibility, field choice, cell mapping, graph, model versions and baselines before revealing outcomes. Keep an entire donor out of model development. Isolate each rotation so previous reveals cannot disclose a later target.
2. Supply identical visible inputs to every system. Require eight distinct pairs and signs before the evaluator opens the hidden field. Report correct, wrong and uncheckable counts, plus a separate analysis restricted to unlike cell types. Resample whole donors for paired intervals.
3. For the agent test, hold the forecaster fixed. Score the requested case, exact evidence, denominator, source and approval order independently. Record unsupported answers and premature reveals even when the final number happens to be right. Measure runtime and cost on the same cases, with local hardware specified.
