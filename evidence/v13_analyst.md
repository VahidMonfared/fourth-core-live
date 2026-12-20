# Can the evidence tool understand a question about performance?

[Ask in English or Persian](https://vahidmonfared.github.io/fourth-core-live/v13.html#ask-results) · [Third panel](v13_analyst_holdout.json) · [Earlier panel](v13_analyst_blind.json) · [Rank study](v13_ranks.md)

Enter one question at a time. A deterministic router selects a supported operation and, where relevant, a model and a metric. The browser reads a fixed set of public result files. The rank tool reorders the table. The comparison tool also changes the chart. Each response links to the supporting evidence. A query with no matching operation should result in a clarification. The implementation does not use a generative model or a remote question service. Questions are neither appended to URLs nor saved by the tool. This page does not run the biomedical readers on new papers.

* Compare V9 and Qwen 3.7 Plus on maybe recall.
* How often did V9 come first for macro F1?
* How many questions did all 11 readers miss?
* کدام مدل بالاترین دقت متوازن را داشت؟
* How many second reader calls did the BioASQ gate save?

## What we evaluated

Three separate AI assistants each authored a panel from a task specification. The implementation received only the questions at inference. Each assistant provided its own expected operation, metric and peer. These are constructed interface tests, without human annotation or a guarantee of independent model training. All first-pass tests use the classifier version in place before inspecting that panel. Subsequent fixes use the previous panel as development data.

An exact match requires the correct action, metric and reader plus the numerical payload associated with the action. The scorer compares those numbers to counts or computes expected values separately from the published aggregates. A refusal must be labeled as a refusal. There is no semantic grading of every sentence, user satisfaction measurement or complete safety assessment. Wrong routing can return correct numbers about a different question. The numerical consistency check cannot detect that error on its own.

| First use | Exact | English | Persian | Correct refusals | Extra refusals | Other wrong routes |
|---|---:|---:|---:|---:|---:|---:|
| [A](v13_analyst.json) | 43/48 | 29/32 | 14/16 | 8/10 | 3 | 2 |
| [B](v13_analyst_blind.json) | 58/60 | 38/40 | 20/20 | 9/9 | 1 | 1 |
| [C](v13_analyst_holdout.json) | 69/72 | 46/48 | 23/24 | 12/13 | 1 | 2 |

The observed score on C is 95.83%, with a descriptive Wilson 95% interval of 88.45% to 98.57%. These panels differ, so comparing their percentages does not isolate the effect of a code change. On C, the tool declined a valid request-count question, silently picked one of two metrics, and missed a quoted Persian class label. We added request terminology, a two-metric check and punctuation normalization.

The release then passed [48/48](v13_analyst_final_a.json), [60/60](v13_analyst_final_b.json) and [72/72](v13_analyst_final_c.json) on replays after inspection. Those are regression tests. The revised release has no independent estimate on truly new traffic. The test does not measure PubMedQA accuracy, hallucinations in unrestricted conversation, end-to-end performance of the spatial agent or clinical validity.

Run `node tests/v13-analyst.js` in the full source archive. The three preserved rule versions, three question sets, answer fields, numerical checks and nine result receipts are included. The online app receives aggregate records. The held-out test files stay outside the public site.
