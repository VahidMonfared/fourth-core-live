# When should a spatial agent ask for review?

[Open the reliability lab](https://vahidmonfared.github.io/fourth-core-live/?case=reliability) · [Try a live explanation](https://vahidmonfared.github.io/fourth-core-live/?case=shap) · [Study plan](v4_plan.md) · [Method table](v4_table.csv) · [All paired comparisons](v4.json) · [Pair breakdown](v4_pairs.csv)

**In a new breast imaging study, the system retained 229 of 384 calls. Of these, 224 were verifiably correct.** It deferred 155, including 120 correct calls. The retained set came from five of 15 cell pair types. A high selected success rate can conceal how little of the biology was covered.

![Three studies, a compact model, and what it relies on](v4_summary.png)

## What was held out?

We trained only on 37 previously studied TONIC primary breast donors. The 35 colorectal and 18 melanoma participants had already been evaluated in earlier work. They provide examples and stress tests. In total the archive now covers **140 people, 525 fields and 1,687,659 cells**, including development and prior studies. These totals do not describe the sample size of the independent comparison.

- [Tietscher et al.](https://doi.org/10.1038/s41467-022-35238-w) supplied a distinct breast IMC study. We used the protein panel, 12 people, 48 fields and 270,526 cells. Selection was enriched for particular immune environments. The [source audit](fourth_source.md) explains why this is a small transport test.
- In [TONIC](https://doi.org/10.5281/zenodo.14112853), the metadata initially suggested another 28 qualifying participants. A check of actual coordinates rejected 100 of 112 initially selected fields. The released table contained only 678 of 949 fields flagged as generated. One measured field was below 22 cells. After requiring four measured fields in a single tissue and excluding the 37 known patients, only three people remained, one baseline and two on treatment. Their 12 real fields had 50,303 cells. The planned primary_other subgroup was unavailable. No missing field was synthesized. Intervals and tests with three donors are highly unstable.
- A separate [three-field stress test](v4_sparse_source.md) retained 35 more TONIC participants, 105 regions and 352,331 cells. These are different participants from both four-field TONIC subsets. Predicting a third field from two observations differs from the primary task.
- New results use a five-class, 15-pair panel. The [V3 analysis](world_results.md) and original 21-pair experiments remain available. CRC, PUCH, TONIC and the [new IMC source](https://doi.org/10.5281/zenodo.4911135) have different sampling designs. Cross-study replication is conditional on the authors' cell annotations. No clinical endpoint was predicted.

## What changed?

The input is a directed 10-neighbor graph within each separate 2D field. We ask whether a pair is enriched or depleted relative to random reassignment of labels. The hidden sign must be nonzero with at least five expected links. An incorrect sign or an uncheckable claim spends one of eight slots. Human review remains explicit. [Background and published alternatives](v4_landscape.md).

The [493-byte JSON](v4_model.json) stores 45 counts, six parameters, class-pair labels and a model name. This size excludes code, spatial measurements, graphs, SHAP tables and the optional language model. A GPU grid search compared 27,962 support and 61,732 directional parameter sets separately using log loss with each development donor excluded from their own priors. The two grids total 89,694 configurations, not independent experiments. The chosen training loss is not a test estimate.

Let D, E and U count training fields with depletion, enrichment and insufficient evidence for the pair. Among n visible fields, m have usable support and c of those are enriched. Define q₀ = (D + E + 1)/(D + E + U + 2) and p₀ = (E + 1)/(D + E + 2). With σ the logistic function and logit its inverse, the learned rule is

- **Checkability** q = σ(logit((4q₀ + m)/(4 + n)) − 0.05 + 0.20s).
- **Conditional enrichment** p = σ(logit((12p₀ + c)/(12 + m)) + 0.15ℓ + 0.55g).
- **Priority** q × max(p, 1 − p). Predict enrichment if p ≥ 0.5.

Here s is the median of log((expected + 0.5)/5.5) clipped to [−2, 2] per field. ℓ and g are medians of tanh-transformed log₂ observed-to-expected ratios with 0.5 pseudocounts, using whole-field and tile-conditioned backgrounds respectively. Only visible measurements enter. The score estimates a correct and verifiable outcome. The observed yield may differ.

## What actually won?

| Panel | V4 | Original CRC counts | Matched breast counts | Important comparison |
|---|---:|---:|---:|---|
| Tietscher | 344/384 | 346 | 343 | Two-step logistic and XGBoost each reached 351 |
| TONIC additional | 85/96 | 83 | 84 | No-logit-correction variant reached 86, n = 3 |
| TONIC two to three | 735/840 | 717 | 725 | Separate exploratory task with 35 other people |
| PUCH, previously known | 456/576 | 452 | 451 | Two retrained logistic controls reached 462 |

In Tietscher, the primary difference versus CRC counts was −0.52 percentage points (95% interval −2.60 to +1.30). Compared with our forecasting adapter for the published [COZIpy implementation](https://github.com/SchapiroLabor/COZIpy), V4 provided 46 more correct (11.98 points, 8.07 to 16.15, Holm-adjusted p = 0.0098). COZI estimates a different spatial quantity. This comparison concerns the forecasting adaptation only. We have no evidence of overall superiority to the strongest models.

In the three-field exploratory task, V4 improved over matched breast counts by ten correct slots (1.19 points, 0.36 to 2.14). Seven people improved, 28 tied, none worsened. There were 29 wrong and 76 unverifiable calls versus 31 and 84. The exact two-sided sign-flip p was 0.015625, adjusted to 0.046875 across three comparisons. Against original CRC counts the adjusted p was 0.05028. The improvement came with nine extra directional errors versus those original counts. Correction is within panel, not across every question explored. No study was enlarged by counting correlated regions as independent people.

## What did selectivity buy?

The prespecified secondary rule retains a shortlisted call when the score is at least 0.90 and its direction survives each one-field omission. In Tietscher, 224/229 (97.82%, 95% donor interval 94.52–100%) were correct, four wrong and one uncheckable. This is 59.64% of slots. The deferred set contained 120 correct, 16 wrong and 19 uncheckable. Across different cell types alone, 132 of 136 retained calls were correct. No B-cell pair survived the threshold. If B cells are the scientific priority, the reviewer must revisit the omitted categories.

[Matched-volume audit](v4_audit.json). The omission test removed zero additional calls at the 0.90 cut in these panels. Several competing policies, including the matched count method, also got 224 correct when given the same number of slots per field. The observed high yield largely reflects concentrating review on easier questions. On the older PUCH data, the same criterion reached 261/285. Thresholds are not guarantees.

In an exploratory pooled queue, each Tietscher field could use six to ten slots with eight on average. V4 rose from 344 to 352 correct across the same 384 slots. Six people improved, five lost correct calls, one tied. This changes the allocation rule and cannot establish a win under the fixed-eight design.

## Can an expert trust a simplified explanation?

- **Exact SHAP for V4.** For every candidate we enumerated 32 coalitions of five groups using all 2,220 training rows as the empirical background. The groups are pair priors, coupled visible counts, expected support, whole-field effect and local effect. Marginalize the absent groups together over reference rows. Shapley weights are 1 / (5 × choose(4, coalition size)). The direction output is q(2p − 1). Positive SHAP values push toward enrichment and negative ones toward depletion. Other outputs are q and the priority score. The signs describe movement from the background, not observed biology. [Full table](v4_shap.csv) · [Deletion outputs](v4_shap.json).
- **Sensitivity.** In 720 Tietscher forecasts, replacing the largest absolute directional SHAP group per case with background values changed 76 signs, versus three for the smallest active group. After reranking, the former left 320 correct calls and the latter 344. Top-group deletion depends on the same explanation being tested. Correlated features can create implausible combinations. These are perturbations in the model, not biological experiments.
- **Student tree.** The [depth-three surrogate](v4_tree.md) agreed on 693/720 directions, shared only 277/384 slots and dropped to 312 correct calls. The teacher chose 96 correct unique slots and the tree 64. A high rate of sign agreement does not ensure faithful prioritization.
- **TreeSHAP interactions.** The [XGBoost comparator](v4_interactions.md) uses a different explanation scale. It identifies same-type membership, expected support and dependencies between features in its own raw model margins. Interactions do not prove cell signaling.

## How to try the agent

In the [case view](https://vahidmonfared.github.io/fourth-core-live/?case=shap), P01 CD8 × Stroma starts at eighth. Omitting 1_B changes direction and moves the pair to tenth. Inspect the live SHAP balance, switch the explained output, then review each omission. The V4 check is supplemental to the original colorectal policy. It cannot authorize a reveal.

Three bounded policy agents work under a supervisor. The analyst ranks the pairs, the reviewer requests three new analyses, and the explainer checks archived SHAP contributions against all three outputs recomputed on the device. The browser can optionally use one SmolLM2 instance to choose a follow-up. Local FastAPI routes and a [separately tested MCP server](mcp_check.json) provide research interfaces outside this static demo. The public site has no MCP connection to a visitor's computer. Results are research demonstrations. No institutional endorsement, 3D anatomy, clinical use or global leaderboard rank is claimed.
