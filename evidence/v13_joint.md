# Can we recover mixed answers without changing the yes/no ranking?

The [memory reader](v13_memory.md) estimates a direction from nearby examples. A separate [condition-dependence probe](v13_conditional.md) asks whether relevant results disagree across conditions or whether information is simply missing. These are separate questions. Mixed evidence is a hypothesis for a missed “maybe” answer. Its presence does not define the reference label.

**Primary comparison.** Evaluate the top answer from `primary` against the frozen development-log-loss winner `loss` on all 500 official PubMedQA test questions. Report correct answers, paired wins and losses, and how often a newly predicted “maybe” recovers a missed answer or displaces a correct yes/no. No questions are removed or sent for review before scoring. Ties follow yes, no, maybe order.

This design follows earlier benchmark summaries, including the selection of a 64-neighbor family for further study. It is exploratory. The code never reads earlier test reports or competitors' answers. Isolating the development folds does not turn this reused benchmark into an independent validation cohort.

## A four-coefficient adjustment

Apply the [fixed half-count](v13_smooth.md) to each class of the memory estimate p. The smoothed distribution q has the same winner and avoids extreme probabilities.

~~~text
q(c) = (64 × p(c) + 0.5) / 65.5
h(r) = log r(maybe) − log [r(yes) + r(no)]
T(z) = clip(z, −6, 6) / 3
x    = [1, T(log(mixed / consistent)),
           T(log(insufficient / consistent)), T(h(V9) − h(q))]
d    = clip(x · beta, −log 4, log 4)
P    = normalize([q(yes), q(no), q(maybe) × exp(d)])
~~~

Each logged input has a numerical floor of 1e−15. The three probe scores come directly from the verified local reader. There is no intermediate classifier fitted on their labels. The V9 gap allows the adjustment to detect when the neighborhood estimate sharply suppresses or inflates uncertainty relative to V9.

The model can multiply the smoothed odds of “maybe” by at most four, or divide them by at most four. It preserves the **smoothed** yes/no odds exactly. Thus every label change either enters or leaves “maybe”. A direct yes-to-no mistake cannot be fixed by this adjustment.

Fit the binary logistic model for “maybe” with fixed offset h(q) and a ridge penalty on all coefficients, including the intercept. Its training criterion is the summed binary negative log likelihood plus `lambda × ||beta||² / 2`. Holding the conditional yes/no probabilities fixed makes the remaining multiclass loss constant in beta. The mixed-evidence slope is constrained to be nonnegative. The insufficient-evidence slope may differ in either direction. A damped Newton solver fits the unconstrained convex model and, when necessary, refits on the boundary with the mixed slope set to zero. Apply the fourfold cap for prediction and development selection.

## How the folds stay separate

For each seed from 184287 through 184291, shuffle the 500 development rows into five equal blocks independent of labels. Each outer block supplies 100 validation forecasts.

1. To predict outer block A, select a memory recipe with only the other 400 rows. For each calibration-training block B, select another memory recipe using only the 300 rows outside both A and B, then predict B. One model can serve both directions of each excluded pair. Neither the memory residuals nor their recipe selector sees labels from its prediction block or from A.
2. Each memory selection uses the 80 existing recipes at k = 64, combining four starting distributions, four similarity spaces and five residual weights. Within the allowed rows, use V13 memory's five repeated stratified five-fold splits. Pool each row's out-of-fold probabilities before computing mean log loss. Select the first minimum in the original grid order.
3. Fit the offset for A using the 400 calibration-training predictions and labels. Evaluate candidate penalties in the order off, 64, 16, 4, 1. Off sets every coefficient to zero. Average the three-class negative log loss over 500 validation predictions and five repetitions. Take the first minimum. The no-probe control uses the same procedure with only the intercept and V9 gap. These development losses serve selection and are not independent performance estimates.
4. For final coefficients, average each development row's five outer memory distributions and refit using the selected penalty. Independently reproduce the full-development 64-neighbor winner and check that its recipe and loss match the existing V13 memory development receipt. Only this frozen winner supplies test memory estimates. The memory neighborhood has 300 rows during inner calibration, 400 during outer validation and 500 at test time. This change in support can affect transfer.

The synthetic test independently checks the 80-recipe selector against the original prediction rule. It also changes every label in one outer validation block and requires bit-identical predictions for every fixed candidate on that block. Choosing the penalty across blocks is a later operation.

## Reading the controls

| Arm | Question |
|---|---|
| incumbent | How did V9 answer? |
| loss | What did the frozen memory rule predict? |
| smooth | How much does the fixed half-count change probability quality while preserving every answer? |
| primary | Can the bounded adjustment improve the full-panel result? |
| no_probe | What happens if the model has only the intercept and V9 gap, with its own development-selected penalty? |
| guarded | What if a switch into “maybe” requires mixed to lead strictly and a switch out requires consistent to lead strictly? Otherwise restore q. |
| protect | What if every attempted demotion of a previous “maybe” restores q? |

These controls cannot replace the declared primary after scoring. `models.primary.switches` separates recovered and lost “maybe” answers from recovered and lost yes/no answers. A switch may also exchange one wrong answer for another. `vs_loss` is the main paired comparison. `vs_no_probe` and `paired` compare with the no-probe control and V9. Exact two-sided McNemar p-values are descriptive and unadjusted for the broader series of experiments. The 0.8 confidence gate is diagnostic only.

## Reproduction

Use the V13 memory development fit, masked inputs, cached V11 and V12 features, and completed conditional reader checkpoints. Fit needs only the development probe. Predict also needs the test probe. Run each command separately from the project root.

~~~powershell
python -B scripts/v13_joint.py selftest
python -B scripts/v13_joint.py fit
python -B scripts/v13_joint.py predict
python -B scripts/v13_joint.py score
python -B scripts/v13_joint.py verify
python -B scripts/v13_joint.py portable
~~~

The analysis uses one CPU thread for numerical libraries and makes no new model calls. The report includes the test probe's separate 500-call receipt. Its GPU-board energy applies to the additional probe and excludes the base readers, CPU, display and other system costs.

Public artifacts are `results/v13_joint_fit.json`, `results/v13_joint_seal.json`, and `results/v13_joint.json`. Existing files must match byte for byte. Per-question forecasts stay in `.runtime/v13/joint_out.json`. An offline audit hook restricts data access. Score and verify recompute the development fit and predictions and check the seal before allowing the reference key. Portable mode checks public receipts, selection arithmetic, class matrices, paired counts, switches and gate arithmetic. Full replay is required to verify the private rows, probability metrics and the underlying reference answers.
