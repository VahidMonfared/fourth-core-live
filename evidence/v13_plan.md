# Fourth Core 13 | Do the clauses disagree about the outcome?

The incumbent is the fixed V9 cost rule evaluated on all 500 PubMedQA reasoning-required test items. That benchmark has been used repeatedly, including to identify a mixed-evidence bottleneck. This is exploratory. Keep the incumbent available, retain every run and require independent data before claiming superiority. Distinguish a correct-count lead over a paper (411 to beat GPT-4 Medprompt), the project target (425), and a new ranking on live model versions. Our archival leaderboard is restricted to [ten matched historical runs](v11_sources.md).

## Hypothesis and information boundary

A neutral abstract is different from an abstract where subgroups or endpoints go in opposite directions. [Appendix C of PubMedQA](https://aclanthology.org/D19-1259.pdf#page=11) gives examples of the latter. Score distinct, question-linked result clauses with a frozen entailment model and keep contradiction across clauses separate from neutrality. Derive 18 lexical [mixed evidence flags](v13_mixed.md) and 14 [clause signals](v13_cross.md) without labels. A result from two endpoints is not necessarily a contradiction about the target question. The fitted layer may disregard these signals.

Use the 500 other questions for development. No test key, title search, reference conclusion, PMID predictor, previously graded test rows or outside answers enter inference. Save and check predictions before grading. Define three information sets before scoring.

1. **Clauses.** Full and question-only readouts from Fiorillo and BioGPT, lexical indicators and sentence-level inference. This is the first CPU follow-up.
2. **Cues.** Add the paired cue experiment using BioGPT from V12.
3. **Rotations.** Also add the three orderings of BioDecision. The primary model for the complete experiment uses this information set. The first two are sequential ablations. Where multiple stages are examined, disclose them together.

## Training and overrides

For each information set, predict two conditional probabilities. Let u mean mixed evidence and v mean yes given a definite answer. For each binary task start with V9 log odds as an offset, estimate a ridge-regularized correction on standardized training features, clip standardized covariates to ±4 training SD and average equal-weight development-fold predictions across five fixed seeds. Compare six penalties and four feature sets (scores, scores plus language, scores plus clause inference, all). Select by development negative log likelihood for each task. Report dev-selected and all-feature versions separately. Fit on development and use probabilities ((1−u)v, (1−u)(1−v), u).

Compare the incumbent with direct argmax, preserving the incumbent's maybe answers, changing only to maybe, and a protected margin. The primary policy optimizes the number correct over thresholds 0 to 1 by .025 on repeated held-out development predictions, preserving development macro F1 and each class's correct count relative to V9. Prefer higher macro F1, fewer switches, then a higher threshold in ties. A protected prior maybe cannot be switched. Threshold 1 always produces the incumbent. Also report an explicitly balanced rule optimizing out-of-fold macro F1 under an accuracy tolerance of one percentage point on development. Its search multiplies the learned mixed class score by 1 to 5 in .25 steps. This is a different error cost. Its own accuracy, detection counts and losses must be shown. Model choice is development-only. Cross-validation after selection is not an independent accuracy estimate. Keep all denominators.

## Checks

Report complete accuracy, class-specific recall, macro F1, Wilson intervals, gained and lost labels, agreement with the incumbent, negative log likelihood for the underlying probability estimate and how often both positive and negative clauses occurred. Test the fixed primary rules against the incumbent with exact paired McNemar tests and a Bonferroni factor of three. Include the independent [V12 design](v12_plan.md) without editing its parameters. V13 must strictly improve correct count, retain each class count and macro F1, and clear the adjusted test to replace V9 in this exploratory comparison. These checks are guardrails, not proof of generalization. Compare the final primary to the ten published runs with Holm correction. No external model is an input.

A separate restricted-cost study may skip calls only when finite bounds on the learned correction certify that the class cannot change. Recheck every proposed skip against complete inference. Simulated and measured costs must remain separate. Benchmarks measure research-answer agreement, not the browser agent, clinical correctness or the absence of hallucinations.
