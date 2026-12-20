# When can the reader stop without changing its decision?

A model can be confident and wrong. Here the decision to stop depends on a narrower question. Could the views we have yet to read change the **winning label of this particular scoring rule**? If the answer is no, the reader can skip those views. The final medical evidence could still be inconclusive, or the prediction could be wrong. This is a computational guarantee only.

## The three inputs that always run

Fiorillo reads the complete question and context (F) and the question alone (Q). BioGPT reads the question and context (B). We test two optional readings of the same evidence with Fiorillo. R focuses on results or findings. H removes headings. The base rule and weights are documented in the [study protocol](v10_plan.md).

For class c, let K(c) = √B(c) × Q(c)⁻¹ᐟ⁴. In the secondary cost rule, multiply K(maybe) by 3. Since logarithm is increasing, the winner is the largest component of

~~~text
K(c) × [2F(c) + R(c) + H(c)].
~~~

The factor of four shared by all classes cancels. First read F, then R if necessary, then H if still necessary. A call here means one item evaluated in one representation. Batching many calls into one GPU operation is possible.

## A conservative stopping test

Let S be the weighted sum of the views already seen and u the remaining total weight. Every missing probability lies in [0,1], so the eventual unnormalized class score lies in the interval

~~~text
L(c) = K(c) × S(c)
U(c) = K(c) × [S(c) + u].
~~~

Stop only if the largest lower bound strictly exceeds every rival upper bound. Otherwise continue, including on a tie. To check without rounding a fourth root, raise both nonnegative bounds to the fourth power and compare exact rational numbers built from the stored floating-point values. K(c)⁴ is B(c)² / Q(c) for the main rule. All B and Q values used here are positive and at least 10⁻¹². The order of classes breaks any tie after the last view.

For example, with equal K, suppose F is (0.80, 0.15, 0.05). After F alone, the leading lower bound is 1.60 and the second class could reach 2.30. Read R. If R is (0.75, 0.15, 0.10), the leading lower bound becomes 2.35 and the highest competing upper bound is 1.45. The last view can be skipped. These numbers illustrate the formula only.

## Two separate checks

1. **Replay.** The [replay table](v10_skip.json) covers all six orders of F, H and R under each of two cost choices. It records item counts and unpadded view tokens. Tokens from different tokenizers have different costs. Each output is checked against the original sealed floating-point prediction. The six orders and the two variants are dependent checks on the same questions.
2. **New GPU execution.** The [conditional runs](v10_active.json) use F, B and Q from the AC repeat. The reader requests R for unresolved cases only, then H for the remainder. It cannot load the reference key, full R or H predictions or prior answer files during these calls. All resulting labels are saved before comparison. A separate process checks every routing decision and compares to the full path. Changes to padding and kernel shapes can affect floating-point values. This is why both the exact replay and a separate execution matter.

Use the shortcut for the winning label only. Full probabilities, calibration, SHAP of the final score, entropy and ranking for review still require every input. The shortcut does not remove a need for human review.

The conditional GPU run preserved 500/500 final labels while evaluating R on 146 questions and H on 64. One intermediate top label changed on R. These changes are a reason to check a real run even when the stopping rule has a proof for fixed numbers.

## Measurement boundary

Both totals share the same AC measurement of F, B and Q. The R and H runs with all questions and the runs on selected questions were recorded separately on the same laptop, at different times. Each total sums measured inference windows. GPU board readings include background activity and cooling in those windows. Tokenization, CPU routing, model file verification and loading BioGPT are outside. Fiorillo streams its layer weights during inference. Elapsed times exclude time between runs. The comparison does not estimate an electricity bill, a full-device measurement or production response time. Repeat with randomized order and wall power instrumentation before making a deployment claim.

[Download the measured efficiency figure](v10_efficiency.pdf)
