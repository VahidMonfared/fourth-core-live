# External transfer check | TONIC MIBI

Design record written after checking the author catalogue, sample counts, matching keys and cell ontology, before inspecting external graph or prediction results. The CRC analysis had already been evaluated. This is a local analysis plan.

**Question.** Does the frozen three-region consensus gate still increase directional agreement over voting on every scorable question when disease, sample selection, imaging platform and annotation pipeline all change?

Use Greenwald, Nederlof and colleagues' [TONIC public archive](https://zenodo.org/records/14112853). Select only the `primary` timepoint, MIBI data generated, within exactly one tissue per person. Require at least four separate author-supplied fields of view with a usable cell table. Select the first four in ascending field-name order. Rotate the held-out field. A prespecified sensitivity reverses the order for donors with more than four fields. There is no artificial image splitting or pooling of timepoints.

Use whole-cell centroid coordinates and the authors' cell clusters. Map B, CD4T and CD8T separately. Pool CD68_Mac, CD163_Mac and Mac_Other into Mac. Pool the three numbered Cancer groups into Tumor. Pool Fibroblast and CAF as an approximate Stroma counterpart. Retain all remaining cells as Other in the graph. Report an analysis excluding Stroma pairs because its definition differs by study. Also report unlike pairs alone.

Use the original graph, expected-count definition, pseudocount, gate and eligibility checks unchanged. The primary summaries are sign accuracy among scorable selected tasks, the change relative to voting among all scorable tasks, and scorable coverage. Also count unscorable requests in all-issued yield. Keep the CRC engineering goals of 85% accuracy among scorable selections, 35% scorable coverage and five percentage points of gain. Use paired percentile intervals from 5,000 whole-person resamples with seed 184287. Do not resample individual pairs.

Secondary transfer checks train a smoothed per-pair sign prior and the original logistic fusion configuration on all eligible CRC rotations. Fit the quality model only on CRC and compare eight requests per hidden core using joint confidence, the corresponding pair-prior joint score, fusion confidence and vote magnitude. These are stress tests for the CRC sources, without fitting or choosing thresholds in TONIC. There is no model of clinical outcomes, therapy response or survival.
