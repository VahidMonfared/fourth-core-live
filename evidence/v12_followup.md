# Why the retained PubMedQA score is still 404/500

[Interactive error audit](https://vahidmonfared.github.io/fourth-core-live/v12.html#limits) · [Study 12 results](v12_results.md) · [Annotated benchmark](v12_ambiguity.md)

The project goal of 85% needs 425 correct decisions. The retained rule needs **21 net additional successes**. Changing only the router for the five available budgeted answer lists cannot achieve this. Even an evaluator allowed to see the key could select at most 412 correct answers across these five lists. It would still be **13 short**. That is a diagnostic upper bound on fixed choices, not an achieved accuracy or a statement about all models.

## What broke

* Among 96 original errors, 44 missed a “maybe” label, 15 incorrectly issued “maybe” and 37 confused yes with no. The [original protocol, Appendix C](https://aclanthology.org/D19-1259.pdf#page=11) assigns “maybe” to mixed findings. A lack of confidence alone is a reason for review, not a sufficient reason to choose “maybe”.
* Of 220 questions with a new GPU reading, only eight previously missed correct labels appeared. They were four yes and four no. None added a missing “maybe”. Geometric fusion changed six correct “maybe” answers to “no”. Its net gain on the other classes was just one. This accounts for the entire decline to 399.
* The other 280 cases reused the earlier decision and contributed 60 of the 96 original errors. Of the 88 cases with no correct candidate among the five lists, 44 needed “maybe”, 23 “no” and 21 “yes”. These are assignment-specific counts. We cannot tell how the new model would have behaved on every remaining case.
* [Matched international comparison](v11_sources.md) uses ten published answer streams on the same IDs. The retained policy beat seven by point estimate, tied two and trailed one by four correct answers. External papers use different demonstrations, training and inference budgets. See the [protocol audit](v12_landscape.md) for broader comparisons.

[Class transitions and bounds](v12_causes.md) · [Aggregate counts](v12_causes.json)

## A new candidate with explicit protection

We asked one classifier whether findings were mixed and another which definite label was appropriate. The [locked policy](v12_challenger.md) preserves the incumbent's “maybe” labels, and a development-selected probability margin of .30 prevents most changes. Across 1,200 separate fold fits, the two simpler score-only models won the development log-loss comparison. Only development outcomes entered fitting or margin selection. Repeated exposure to earlier benchmark summaries still makes this exploratory.

| Rule | Yes correct | No correct | Maybe correct | Total | Macro F1 |
|---|---:|---:|---:|---:|---:|
| Incumbent | 251 | 142 | 11 | 404 | .659 |
| Two-stage head alone | 245 | 138 | 10 | 393 | .632 |
| Protect prior “maybe” only | 245 | 135 | 13 | 393 | .648 |
| Protect plus .30 margin | 251 | 141 | 11 | 403 | .657 |

The primary challenger improved from 434 to 436 correct in development with cross-fitted predictions after selection. On the 500 test items, there was one gain and two losses (paired p = 1). The release check retained the incumbent. [Fitted coefficients and grid](v12_challenger_fit.json) · [Scored decisions](v12_challenger.json)

## A better ranking did not pass every safeguard

A different [failure predictor](v12_risk.md) trained on the 66 mistakes among the 500 development cases. Four hundred fold fits selected a score-only model. We fixed all issued answers and changed just the order in which cases would reach a reviewer.

| Review slots | Confidence errors found | Learned ranking errors found |
|---|---:|---:|
| 25 | 10 | 12 |
| 50 | 19 | 22 |
| 100 | 37 | 40 |
| 158, primary | 59 | 61 |
| 200 | 67 | 74 |

Error AUROC rose from .7420 to .7687 and the error Brier score fell from .1427 to .1394. At 158 referrals the new queue found six mistakes missed by the old queue but overlooked four the old queue had found (paired p = .754). The number correct among the remaining 342 increased from 305 to 307. By reference class, the error counts captured changed from 19 to 18 for yes, 20 to 21 for no and 20 to 22 for maybe. The predeclared safeguard forbids a loss in any class. The original queue therefore remains in use. These are nested review budgets on one set of items, not five independent successes. [Ranking results](v12_risk.json)

## Reproduction

The publisher's pretrained readers and corresponding cached features are required for fitting and private regrading. See the [reproduction instructions](v12_run.md). No additional neural calls are needed for these follow-ups.

~~~powershell
python -B scripts/v12_causes.py verify
foreach ($study in "challenger","risk") {
    foreach ($phase in "fit","predict","score","verify") {
        python -B "scripts/v12_$study.py" $phase
        if ($LASTEXITCODE -ne 0) { throw "Study failed" }
    }
}
~~~

On a portable copy use the portable mode of each script. The original design and staged outputs remain separate. Reproduction of calculations cannot turn a reused evaluation set into a new independent trial.
