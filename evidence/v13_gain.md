# Should the agent change its first answer?

## Protocol before grading

This experiment learns the **net number of answers a proposed switch would gain or lose**. It targets full-coverage accuracy on the same 500 PubMedQA questions as [Study 12](v12_plan.md). Each question contributes one final answer and remains in the denominator. There is no abstention, retrieval from the original paper, human correction or use of archived competitor responses.

The unchanged V9 cost rule is the incumbent. Earlier experiments have exposed benchmark-level outcomes and inspired this hypothesis. A preliminary development audit identified 66 incumbent mistakes among 500 development questions, 38 with “maybe” references. Reader pretraining or fine-tuning may also have used the development examples. This is an exploratory intervention on a familiar test. The test-label oracle in the [bound analysis](v13_bound.md) is excluded from all design inputs.

## What the agent learns

For each development question, c is the incumbent label and j is one of its two rivals. Define a reward for replacing c with j.

| Reference | Reward for the proposed switch |
|---|---:|
| Rival j is correct | +1 |
| Incumbent c is correct | −1 |
| Both are wrong | 0 |

Each source question supplies exactly two training rows. The 1,000 rows contain 66 opportunities to correct an answer, 868 proposals to break a correct answer and 66 changes from one error to another. These are **500 grouped questions**. Count the alternatives together in every split. For a wrong “yes” answer, switching to “no” can still be harmful to the usefulness of a review if the true label is “maybe”. The zero reward indicates equal exact-match accuracy for the two errors.

The expected gain equals the difference between the rival’s and incumbent’s probabilities of being correct. Start with the difference in normalized V9 scores, p(j) − p(c). Fit one shared ridge regression per training fold to the residual between observed reward and this starting value. The fitted gain adds an intercept and weighted features to the starting difference, then clips to [−1, 1]. A proposed “maybe” remains eligible even if no reader selected it.

## Fixed features

The V9 and V12 score readers supply full-context Fiorillo logits F, full-context BioGPT logits B, question-only Fiorillo logits Q and the V9 combination L = F + B/2 − Q/4 + (0, 0, log 3). H is the mean of the three aligned BioDecision log-probability arrays, using the same probability floor as V12. For each score vector use the bounded margin tanh((score[j] − score[c])/4). For label t let d(t) equal one if j is t, minus one if c is t, and zero otherwise.

| Columns | Inputs |
|---|---|
| 1 | Initial V9 probability difference |
| 2–6 | Bounded margins of L, F, B, Q and H |
| 7 | Population standard deviation of the three bounded order-specific margins |
| 8–9 | d(no) and d(maybe) |
| 10–11 | d(maybe) times each conditional signal, mixed and insufficient |
| 12 | d(maybe) times the square root of relevance-weighted conflict between different result clauses |
| 13 | Column 10 times the square root of the same conflict score |

For each [conditional signal](v13_conditional.md), take the log probability ratio to the consistent class, divide by four and apply tanh. Use only the raw frozen-reader scores. The [opposing-clause feature](v13_cross.md) uses distinct premise clauses from the supplied abstract. These inputs share evidence. Their product tests an interaction without assuming independence. It does not prove a biological effect or validate a patient decision.

## Training and a decision to keep the incumbent

Use five stratified folds on the **other 500 development questions** and repeat with seeds 184287 through 184291. Shuffle indices within each reference class and assign them to folds by round robin. Keep the two alternatives together. Standardize training features within each fold, flooring the population standard deviation at 0.000001. Minimize mean squared reward-residual error plus a ridge penalty on the standardized coefficients, with a free intercept.

Select the penalty separately for each feature set from 0.001, 0.01, 0.1, 1 and 10. Use the lowest mean squared gain error on held-out proposals over all five repetitions. Favor stronger shrinkage on ties. This requires 375 small fits across three feature sets. Each development question has five out-of-fold predictions per penalty. Development summaries after selecting a penalty are optimistic. No fold sees a held-out row during its own fit.

**Primary rule.** For each rival, take its mean clipped gain minus one population standard deviation across the retained fold models. Replace the incumbent only when a unique rival has the largest adjusted gain and that gain is strictly positive. Zero, ties and negative gains preserve the incumbent. Use five out-of-fold models per development example and all 25 selected models at test time. Fold models overlap. The dispersion penalty measures sensitivity to training variation and supplies no confidence guarantee.

| Arm | Decision |
|---|---|
| baseline | Unchanged V9 cost rule |
| primary | All 13 features with the dispersion penalty |
| no_interaction | Columns 1–12 with the same penalty rule |
| margins | Columns 1–9, without the conditional and clause inputs |
| mean_only | Primary fits without the dispersion penalty |

Do not select a winner from test performance. The primary comparison is the primary arm against V9. Report every arm on all 500 questions, including the class-specific precision and recall, macro F1, balanced accuracy, Wilson 95% accuracy interval, fixes, regressions and changed errors. Use two-sided exact McNemar tests for correctness against V9 with a Holm adjustment over all four contrasts. These tests do not adjust for earlier project iterations or establish independent generalization. V9 remains available regardless of the outcome.

## Reproduce the stages

Use the prepared workspace with both [conditional receipts](v13_conditional.md), both [clause matrices](v13_cross.md), the V11 score archives and V12 rotation receipts. The fit stage may run once development inputs are complete. Prediction needs the test inputs as well. The script reads the frozen local probabilities, makes no model calls, and limits numerical libraries to one thread.

~~~powershell
python -B scripts/v13_gain.py selftest
python -B scripts/v13_gain.py fit
python -B scripts/v13_gain.py predict
python -B scripts/v13_gain.py score
python -B scripts/v13_gain.py verify
python -B scripts/v13_gain.py portable
~~~

Selftest uses synthetic arrays only. Fit reads development labels and checks the development hashes. The private forecast file remains in the local runtime directory. Prediction cannot read a reference key. Scoring reconstructs the features and votes, checks the saved decision digest and confirms that the incumbent matches the original V9 prediction seal before opening the official key. Verify reruns this grading. Portable checks receipt identities, confusion counts, paired-test arithmetic and the stored model specification without private data. Existing outputs must match exactly. The exported files are results/v13_gain_fit.json, results/v13_gain_seal.json and results/v13_gain.json.
