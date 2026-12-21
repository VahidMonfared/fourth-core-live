# Can visitors ask about the newer results?

[Try questions about V13](https://vahidmonfared.github.io/fourth-core-live/v13.html#ask-results) · [Original V9 evaluation](v13_analyst.md)

The browser scores no new papers here. It reads verified aggregate files and selects a reply from supported actions. For this study a question explicitly names V13. The registered intents cover accuracy, method, ambiguous cases, pairwise comparisons, published bounds, byte storage, deletion sensitivity, model calls, calibration and rounding guarantees. Each panel includes four unsupported tasks per language. Unsupported requests should be declined.

## First use of each new panel

| Panel | Exact route | English | Persian | Correct refusal |
|---|---:|---:|---:|---:|
| [A](v13_probes_initial.json) | 38/48 | 22/24 | 16/24 | 6/8 |
| [B](v13_probes_holdout.json) | 37/48 | 17/24 | 20/24 | 6/8 |
| [C](v13_probes_visitors.json) | 44/48 | 22/24 | 22/24 | 7/8 |

Separate AI authors received the target intents without the implementation or numerical results. Panel B used the revised router following panel A. Panel C used the revision following B. Each query entered the router as a string. The test then checked the requested action, comparator if applicable, source filename and a nonempty response longer than 20 characters. It evaluates dispatch and source selection. It does not check every word, establish a free-form hallucination rate or replace human review.

The final first-use panel had four failures. A recall question and a Persian spelling of log loss went unrecognized. An unrelated quiz and a Persian question about world ranking were both incorrectly routed to the aggregate score. The revised tool handles those phrases. After repair the [first](v13_probes_final_a.json), [second](v13_probes_final_b.json) and [third](v13_probes_final_c.json) panels each returned 48/48. All 144 are now regression questions. The 44/48 observation belongs to the preceding revision. No first-use estimate is available for the final revision. Independent visitors have not rated this release.

## Check the receipts

From the code archive run the three Node commands below. They check the frozen router versions and current implementation against the saved digests. The public site does not load the probes or expected actions.

~~~powershell
node tests/v13-probes.js
node tests/v13-probes.js --new
node tests/v13-probes.js --visitors
~~~
