# Why the extra 220 reads fell short on PubMedQA

**The new reader supplied only eight additional correct answers. None was “maybe.”** On the 220 questions it read, the reader corrected eight V9 mistakes and lost 13 previously correct answers. All five [sealed budget policies](v12_budget.md) used V9 unchanged on the remaining 280 questions. Those 280 alone contained 60 mistakes. This audit identifies where the score changed. It cannot determine why the underlying model misread an article.

## What changed

The denominators below are reference counts. “Maybe” is an evaluated answer class. Fixes and losses compare each policy with V9 on the same rows. A wrong answer that changed to another wrong answer is counted separately. All changes occurred on the first 220 questions in the pre-existing hash order.

| Policy | Yes / 276 | No / 169 | Maybe / 55 | Correct / 500 | Correct on first 220 | Fixed | Lost | Wrong → other wrong |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| V9 cost rule | 251 | 142 | 11 | 404 | 184 | 0 | 0 | 0 |
| Replace with new reader | 253 | 142 | 4 | 399 | 179 | 8 | 13 | 5 |
| Geometric fusion | 252 | 142 | 5 | 399 | 179 | 5 | 10 | 1 |
| Fuse yes/no direction only | 250 | 140 | 11 | 401 | 181 | 1 | 4 | 1 |
| Fuse below 0.80 confidence | 252 | 142 | 5 | 399 | 179 | 5 | 10 | 1 |

V9 missed 44 of the 55 “maybe” answers. It also predicted “maybe” on 15 definite questions and swapped yes and no on 37. These three categories account for all 96 errors. “Maybe” makes up 11% of the questions and 45.8% of V9 errors.

On the first 220, fusion turned **six correct “maybe” answers into “no.”** It gained one net correct answer on the definite classes, leaving a net loss of five. The paired comparison of V9 and fusion was inconclusive (exact two-sided McNemar p = 0.302). Keeping V9’s original probability on “maybe” restored all six relative to fusion, but gave up four correct definite answers. The two components of this tradeoff are visible because the direction-only variant preserves precisely the original mass on “maybe.”

The simulated confidence gate concentrated all eight newly available correct answers into 67 questions. The 153 skipped questions contained 14 V9 mistakes. Twelve of the 14 had a “maybe” reference. The reader supplied no correct replacement for any of those 14. The gated and ungated fusion policies issued identical top labels on all 500 questions. Their probability vectors can still differ.

## How many answers were available?

An answer is available if at least one specified policy emitted the reference label as its top choice. An oracle with the answer key could pick that choice every time. This is a retrospective upper bound on choosing among those outputs. No deployed policy receives the key.

| Questions | Correct V9 | Correct label available to V9 or reader | Available to any of five | Same wrong label across five | Different wrong labels only |
|---|---:|---:|---:|---:|---:|
| Reread, 220 | 184 | 192 | 192 | 23 | 5 |
| Fallback, 280 | 220 | 220 | 220 | 60 | 0 |
| Full, 500 | 404 | 412 | 412 | 83 | 5 |

Of the 88 questions with no correct choice available, 44 required maybe, 23 required no and 21 required yes. The eight additional correct choices were split evenly between yes and no. Even perfect selection among all five issued labels would yield **412/500 (82.4%)**. That count is not a measured model accuracy.

With the same 280 fallback decisions, an entirely new method answering all 220 reread questions correctly would reach **440/500 (88%)**. The budget and candidate constraints imply the following minimum changes.

| Target | Correct required on first 220 if fallback stays fixed | Correct choices missing across all 500 even with perfect selection |
|---|---:|---:|
| 82% | 190 | 0 |
| 85% | 205 | 13 |
| 90% | 230, impossible | 38 |

Reaching 90% would require at least ten repairs among the fallback answers even with a perfect first 220. A new reader, changed allocation, new predictions from probability vectors or improved evidence could alter these bounds. The counts say nothing about the ceiling for PubMedQA in general.

## Verification

The [aggregate audit](v12_causes.json) records counts by reference class and joint forecast pattern. The field order is explicit. In each class transition table, rows are original V9 calls and columns are the alternative calls. There are no article identifiers, row order or question texts.

~~~sh
python -B scripts/v12_causes.py compute
python -B scripts/v12_causes.py verify
python -B scripts/v12_causes.py portable
~~~

The first two commands require the earlier budget forecasts and official key. The script verifies the original seal, source hashes, forecast hash, fallback identity and gate assignments before reading the key in the original hash order. It reconciles all ten class tables and paired change counts with the previously published report. The portable check recomputes the analysis from aggregate counts alone. No new reader runs, fitting or routing search occurred. The previously examined 500 questions remain an exploratory benchmark.
