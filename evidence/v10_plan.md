# A fixed follow-up to the 404-answer result

## Scope

The complete PubMedQA study uses the same official 500 PQA-L items as [V9](v9_pair.md). The reference answers have been used for earlier evaluations. This follow-up can quantify changes on that benchmark, not provide an independent validation. No patient decisions are made. The new full-coverage target is **450/500**. With 55 inconclusive items, answering only yes or no cannot reach it. Keep all 500 questions, regardless of confidence. The reference to beat locally is the previously reported 404-answer question-discount rule. The equally accurate cost-sensitive version also has to be compared on inconclusive recall, precision and macro F1.

## Unchanged comparisons

Run the five remaining passes in [the original locked design](v9_plan.md). The heading-free pass keeps section text in order. The focused pass keeps sections whose uppercase headings contain RESULT or FINDING. If none match, it uses the original text. Quantify the actual scope of this manipulation. Preserve the primary endpoint, all secondary inputs, the development-fitted 12-feature model and the agreement-plus-confidence gate regardless of their results.

## Two more complementary readers

Use the original frozen checkpoints and the same input ordering for a BioGPT pass and a question-only Fiorillo pass on the 500 non-test items. Repeat the canonical, question-only and BioGPT inference on the official items while connected to AC power to audit numerical reproducibility and measure the board under comparable power conditions. Never use a repeat to replace a less favorable answer. Compare logits or probabilities and all top labels to the original cold archive. No other GPU worker should be active. Wall-clock measurements cover the defined inference loops. BioGPT loading is measured separately. GPU board energy omits the CPU and the display. Different tokenizers, text representations, precision and model sizes limit comparisons. Do not extrapolate to GPT-4 energy or commercial pricing.

## Combining evidence

Freeze this experiment before reading the new grades. The five views are F (canonical Fiorillo), H (section headings removed), R (results focus), B (BioGPT) and Q (question alone). The **main follow-up** uses the original presentation weighting and the prior discount from the previous release.

~~~
W = 0.50 F + 0.25 H + 0.25 R
score(c) = ln W(c) + 0.50 ln B(c) - 0.25 ln Q(c)
~~~

Normalize by softmax. Fixed ablations omit the BioGPT term, omit the question term, or replace W with F. Report a predeclared alternative tripling the maybe component. Compare with an anchoring penalty fitted on the development set. Use class-centered log scores for F,H,R,B,Q and two free biases for no and maybe. Constrain the first four weights to [0,2], the last to [−1,0], and the biases to [−3,3]. Minimize mean negative log-likelihood plus half a fixed ridge strength times squared distance to [0.5, 0.25, 0.25, 0.5, −0.25, 0, 0]. Select ridge strength from 0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10 by repeated five-fold development log loss with ten seeds starting at 184287. Break ties in favor of stronger regularization. Refit on all 500 development items. Also show the same fixed threefold maybe multiplier and the geometric anchor without fitting. No tuning on test references. Upstream supervised checkpoints may already have seen development data, so their apparent development performance and calibration are not estimates of transfer performance.

## Report

Pin the code, data and prior results. Fit separately from prediction. Seal all test outputs before loading the reference key in a separate process. Show paired corrections, regressions and nominal two-sided exact tests against V9. These comparisons are exploratory and dependent. Show macro F1, class counts, confidence calibration and accuracy with its denominator. Coverage in selective experiments is a separate endpoint. For input perturbations count answer changes and error flips on the manipulated subset as well as on the full set. The separate [risk protocol](v10_risk.md) records how a confidence threshold is selected. The highest observed score among many experiments is descriptive.
