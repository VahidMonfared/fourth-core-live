# Development-only model selection on PubMedQA

This exploratory extension follows the paper-reading arm of the [hardware protocol](v6_gpu_plan.md) and [development addendum](v6_gpu_dev_plan.md). Baseline V5 results have been seen. No access to the new scored report or keyed test labels is permitted for selection. Prioritize full-coverage accuracy while preserving "maybe". Use the other 500 PQA-L questions for fitting and select once. Report the complete test, including every negative result. No generative fine-tuning or hidden reference prompts.

## Policies

Use the predeclared sequence Qwen 3B, Qwen 7B and Llama 8B. Compare all three readers, majority vote breaking a three-way tie in favor of Qwen 7B, and a small supervised policy. For every nonempty reader subset, train a multinomial logistic head with 3-class one-hot reader outputs. Include the following feature options and no test-derived features.

1. Reader votes alone.
2. Add the pre-existing V5 linguistic cues, question and excerpt lengths.
3. Add reader agreement, per-class unanimity, evidence for null differences, inconclusive results and numeric comparisons near the end of the excerpt, and question type. Fit scaling only within training folds.

Use 5 stratified folds repeated for three deterministic seeds. Search C in 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10. Include unweighted and square-root inverse frequency class weights. All choices are fixed before seeing new test summaries. Use mean held-out accuracy as the primary criterion, macro F1 then fewer calls for ties. Include raw singletons and vote in the pool. For each model subset report its best candidate separately. Cross-validation is optimization, not the final estimate. Fit chosen heads on the complete non-test split.

## Escalation

As a secondary experiment simulate a triage cascade. Use the best 3B-only head or raw reader. If it is raw use the best fitted 3B-only head for confidence. Defer uncertain questions to the best two-reader head involving 3B, or the full three-reader panel, or the strongest single larger reader. Search thresholds 0.50 to 0.95 in 0.025 increments. Maximize mean accuracy within a 1.5 call average on development folds. Include never escalating as a candidate. Report actual mean calls on the test even if it exceeds this target. Use only recorded labels, no replay of network requests. Cumulative active inference times can be estimated by summing the recorded calls. Memory switching, cold starts and the timing of thermal pauses for a mixed sequence are unmeasured. Do not infer GPU Wh from such sums.

## Verification

Retain SHA-256 of every input and sealed prediction stream, model coefficients, out-of-fold metrics and all class counts. Grade after sealing using the official test order. Compare with V5 3B and the three matched readers. Report Wilson uncertainty, class-specific precision, recall and F1, paired discordances, and a descriptive uncertainty analysis for confident-only answers. Use the fixed 80% maximum-probability gate and report actual coverage. Definitive claims require independent data. Published references use different prompts and hardware.
