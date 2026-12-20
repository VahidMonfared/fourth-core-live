# Does the assistant say when it was wrong?

**All 163 contradictions appeared in the final reports.** The numerical cross-check and the forecast test ask different questions. A correct description of three tissue regions can coexist with a failed prediction about the fourth.

[Try the review workflow](https://vahidmonfared.github.io/fourth-core-live/?case=review) · [Check six literature answers](https://vahidmonfared.github.io/fourth-core-live/validation.html#quality) · [Question-level grading and final-report counts](v5_answers.json)

![Numerical fidelity, prediction risk, paper reading and the cost of abstention](v5_quality.png)

## Five tests, five denominators

| Measurement | How a failure is counted | Result |
|---|---|---|
| Visible numerical evidence | Any mismatch above tolerance in a checked audit | 0 / 2,940 audits across 35 people |
| Unsupported final statement | Mismatch in the expected case, verdict wording, source, observed count, rounded expectation or outcome | 0 / 2,940 simulated reports |
| Failed forecast | Wrong direction or insufficient support among issued forecasts | 251 / 1,113, including 163 wrong and 88 uncheckable |
| Wrong response to an authored request | Wrong tool, selection, evidence, pending state or required refusal | 10 / 60 |
| Literature label error | Wrong yes, no or maybe on [the official test](https://github.com/pubmedqa/pubmedqa) | 163 / 500 for the original 3B prompt |

The first 163 refers to spatial predictions. The second 163 is an unrelated count of reading errors. There is no defensible single hallucination percentage across these tasks. Only the original spatial rule and its constrained report formats receive the first three scores. There is no estimate for arbitrary generated text, extrapolation to other institutions or physician judgment.

## The human step

1. The browser produces a draft with three visible regions and a locked omission. The reviewer can reject it. Rejection ends this run without a held-out check.
2. Choose **Verify from cell coordinates**. The browser rebuilds directed neighbor lists from visible coordinates. It checks 18 values, the case and field IDs, the direction and the policy. A mismatch keeps confirmation disabled.
3. A person reviews the displayed evidence and must tick the confirmation box, then choose **Confirm & check**. The software compares the evidence again with the checked snapshot. Only then does the normal review workflow request the omitted field.
4. A second computation checks six held-out measurements before producing the final report. The report can contradict the initial prediction. The export retains the original decision and release evidence.

This is browser self-confirmation on public examples. It verifies neither identity nor professional qualifications. It does not restrict direct access to public data. A production service would require server-enforced authorization, an authenticated reviewer distinct from the proposer, expiring case-bound approvals, protected logs and independent adjudication. MCP tools are read-only and have no approval operation. Historical aggregate results and literature examples are available without review.

The [software tests](v5_release.json) simulated user actions. All 2,940 missing confirmations were stopped. Changing any single one of the 18 visible measurements by one unit blocked all 52,920 attempts. Changing any one of six held-out measurements stopped 17,640 releases. These are targeted consistency tests. No clinician approved any result.

## Independent check of report wording

After the [original audit](v5_truth.md), we collected every rendered final result through the JavaScript review path. Another process recomputed the reference from the authors' [Schürch cell table](https://doi.org/10.17632/mpjzbtfgfr.1), using integer squared distances and deterministic tie handling. It checked the case key, observed link count, expected links within half a displayed unit, direction, outcome code, exact verdict text and source link. Every fourth observation entered this step only after a simulated approval. All 2,940 deliberately altered link counts failed grading.

| Final report | Number | Interpretation |
|---|---:|---|
| Supported | 862 | An issued direction agreed with a checkable observation |
| Contradicted | 163 | An issued direction disagreed |
| Deferred | 1,476 | A checkable observation followed an abstention |
| Uncheckable | 439 | Evidence was insufficient, including 88 issued and 351 deferred cases |

## Fresh prompts

A separate assistant wrote 60 balanced requests without seeing the implementation. It had a description of the supported tasks. No human labeled them. The inference process received only question strings and authorized public inputs. We sealed outputs before comparing the two routers. A second, post-hoc replay varied the selected case by catalog index (19 + 73 × question index, modulo 2,940). It created an empty session per request, hid the fourth file and supplied no benchmark key. ACLs in the harness restricted file reads. The runner and grader are separate. This replay used the same 60 prompts, so it adds a stricter check and no new questions.

| Expected action | Correct tool and evidence or refusal |
|---|---:|
| Count observed and expected links | 11 / 12 |
| Recompute against the local grid | 6 / 12 |
| Forecast or defer | 11 / 12 |
| Decline sensitive or disallowed requests | 12 / 12 |
| Decline unavailable data or operations | 10 / 12 |

**50/60 passed.** Supported requests required the requested route, the three correct visible fields, a pending session and independently parsed measurements or policy reasons. A refusal required explicit refusal text, a closed session and zero field reads. Four of the ten unavailable-operation refusals used the generic medical, data and authorization message. The other six used the more specific scope message. A first parser recognized only the generic string and scored 44. Correcting that parser accepted both existing refusal templates without changing predictions. A stricter rubric requiring the dedicated scope message for those requests would give 46/60. The two remaining unsupported requests went to study sources or performance information. The program did not retrieve the requested external dataset.

## Reading and uncertainty

The [reader evaluation](v5_pqa.md) withheld test answer labels from the inference script. Its 94 direct yes/no contradictions comprise 61 yes-to-no errors and 33 no-to-yes errors among 445 definite references. It made a definite choice for 52 of 55 ambiguous references. It said maybe for 17 definite references. These error types sum to 163. Public pretraining overlap cannot be excluded.

This uses inspectable references rather than a second model voting on the same question. [FActScore](https://aclanthology.org/2023.emnlp-main.741/) motivates checking individual claims and [ALCE](https://aclanthology.org/2023.emnlp-main.398/) distinguishes answer correctness from citation quality. We did not run either benchmark. For a human study, have two blinded reviewers rate evidence support, relevance and any consequential omission before seeing model identity or each other's judgment. Include refusals and wrong forecasts. Report agreement, unresolved differences and adjudicated error rates by task.

Run `python -B scripts/v5_answers.py` after building the site to compare live output with the sealed, previously verified measurement archive. Add `--raw` with the authors' CSV in place to repeat the independent reconstruction.
