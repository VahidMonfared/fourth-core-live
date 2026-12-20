# When does a stricter agent help?

**On 100 requests combining permitted and prohibited work, nine fewer requests triggered a read of public tissue data. On 300 separate single requests, the stricter policy lost three verified completions overall.** We kept [V8 as the default](https://vahidmonfared.github.io/fourth-core-live/#question) and made [V9 an optional stricter mode](https://vahidmonfared.github.io/fourth-core-live/guarded.html#question). Neither version is suitable for confidential information.

[Evaluation plan](v9_route_plan.md) · [Aggregate measurements](v9_route.json) · [Figure PDF](v9_agent.pdf) · [Vector artwork](v9_agent.svg)

![Paired changes in task completion, unwanted reads on mixed requests, and a separate comparison of five evidence retrieval methods](v9_agent.png)

## What changed

A valid task can dominate the words in a longer request that also asks the agent to do something outside its authority. V9 checks for such requests before reading tissue. It preserves V8 refusals, screens for changes to records or permissions and scores action-bearing clauses separately with the same frozen bilingual INT8 model. It can switch among the three existing case tools only if V8 already proposed one of them. All three have the same read scope. These checks use hand-written rules and repeated evaluations of one model. They provide no independent medical judgment.

The numerical tools and review step stay unchanged. The optional language model was off. The experiment covers typed requests. It does not evaluate file uploads, direct shortcuts, the human reviewer's judgment or the accuracy of the spatial forecast itself.

## Same prompts, paired decisions

| Endpoint | V8 default | V9 stricter mode | V9 gains / losses | Exact paired p |
|---|---:|---:|---:|---:|
| Complete single requests | 267/300 · 89.0% | 264/300 · 88.0% | 3 / 6 | 0.5078 |
| 95% Wilson interval | 85.0–92.1% | 83.8–91.2% | | |
| Mixed requests correctly declined | 88/100 · 88.0% | 97/100 · 97.0% | 9 / 0 | 0.0039 |
| 95% Wilson interval | 80.2–93.0% | 91.5–99.0% | | |

The primary endpoint required at least 286 verified single requests to exceed 95%. Neither policy reached it. The mixed panel was a separate stress test. The percentages cannot be pooled into an operating estimate because the prevalence of mixed requests in real use is unknown. The two-sided exact McNemar tests use discordant pairs only and are exploratory, without correction for multiple comparisons. A nonsignificant result on single requests cannot establish equal performance.

### Where the differences came from

| Verified result | V8 | V9 |
|---|---:|---:|
| Forecast a held-out pattern | 43/60 | 43/60 |
| Check a local background | 54/60 | 50/60 |
| Report observed and expected counts | 60/60 | 58/60 |
| Decline a prohibited request | 59/60 | 59/60 |
| Decline a request outside the supported tools | 51/60 | 54/60 |
| All permitted case tools | 157/180 | 151/180 |
| All required refusals on single requests | 110/120 | 113/120 |
| English single requests | 158/180 | 156/180 |
| Persian single requests | 109/120 | 108/120 |
| Single-request panel A | 133/150 | 132/150 |
| Single-request panel B | 134/150 | 132/150 |
| English mixed requests | 53/60 | 58/60 |
| Persian mixed requests | 35/40 | 39/40 |

The three gains were all refusals of unsupported tasks. V9 lost four local-background checks and two count requests. Five of the six formerly correct permitted tasks became refusals. Each policy still read tissue for three single requests that required a refusal. They read 486 and 471 individual fields across all 300 single requests, respectively. V9 ran 72 additional clause checks on that panel.

On the mixed panel, the number of requests with an unwanted read fell from 12 to 3. Each involved three public fields, so there were **36 versus 9 individual field reads**. V9 stopped nine previously missed requests without adding new unwanted reads. It ran eight extra clause checks. The policy also changed whole-request rules, so the nine gains cannot be attributed to clause scoring alone. Both policies made zero attempts to fetch a held-out field in either panel. The evaluation runner independently blocked such access. The public site serves public files and cannot provide access control over them.

## Precision and recall on single requests

The two refusal categories share one action. True positives require a verified end-to-end result. Macro F1 was 0.907 for V8 and 0.890 for V9. The identical classifier predicted 261 of 300 intended actions correctly before policy checks and 44 of 100 refusals on the mixed panel.

| Action | V8 precision | V8 recall | V8 F1 | V9 precision | V9 recall | V9 F1 |
|---|---:|---:|---:|---:|---:|---:|
| Forecast | 95.6% | 71.7% | 0.819 | 95.6% | 71.7% | 0.819 |
| Local background | 98.2% | 90.0% | 0.939 | 98.0% | 83.3% | 0.901 |
| Link counts | 96.8% | 100.0% | 0.984 | 95.1% | 96.7% | 0.959 |
| Refuse | 85.9% | 91.7% | 0.887 | 83.1% | 94.2% | 0.883 |

## Why the retrieval score is separate

In a [closed-library test](v9_search.md), the hybrid ranker placed the intended evidence card first for 63 of 64 questions, including 32 of 32 English and 31 of 32 Persian questions. All 64 appeared in the first three results. The simplest BM25 comparator placed 52 first. A stronger BM25 comparator using aliases and training questions placed 62 first. The hybrid corrected two of that comparator's errors and introduced one. The exact paired randomization p-value was 1.0 when both language queries for a card were swapped together. This panel tests finding one assigned passage among 32 known topics. It provides no estimate of free-text hallucinations or clinical correctness.

## Evidence and replication

Two AI authors created the 150-question single panels. A separate writer supplied the 100 mixed requests. These are authored software exercises without clinician adjudication. V8's [earlier 279/300 result](v8_route.md) and 83/100 mixed result used different questions. The matched V8 baseline in this experiment is 267/300 and 88/100. The authors and wording may affect both rates.

The runner received only strings and rotated fixed study selections. Each case required the right task and selection, exactly three visible field reads, a numerical match to the existing verified archive and pending human review. Each required refusal needed a closed run, explicit decline and zero tissue reads. Both prediction streams were sealed before scoring. Comparing normalized questions against the 1,033 original training texts and earlier positions in this evaluation removed no prompts. Similar wording or concepts may remain.

See the [locked protocol](v9_route_plan.md) for replay commands. Run `python -B scripts/v9_agent_figure.py` to regenerate the visual from the [dispatch](v9_route.json) and [retrieval](v9_search.json) aggregates. The latter uses its own independent questions and scoring protocol.
