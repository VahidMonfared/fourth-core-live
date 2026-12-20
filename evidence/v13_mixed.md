# Mixed evidence in a single abstract

Can a reader distinguish a finding confined to one subgroup from a broad result? The extractor adds 18 signals about how English abstracts describe findings. The signals have no fitted parameters. They can be compared with a score-only model using the same development folds and downstream decision rule.

## A synthetic example

> Did the intervention improve scores?
>
> Scores improved in adults (p=.01), but not in children (P = .50).

The first clause has an improvement and a small p value. The second has an explicit exception and a larger p value. The clauses share a contrast marker and name different age groups. Of three retained question terms, only “scores” matches after light plural normalization. Removing the exception and reporting improvement in both groups eliminates this contrast.

Neither the p values nor the contrast alone establish a difference between the groups. [Altman and Bland](https://www.bmj.com/content/326/7382/219) explain how to test a difference in effects directly. Here, the comparison serves as a cue for another reading of the evidence. It never overrides a model answer by itself.

## What gets counted

Only `question` and `contexts` are accepted. Each context contains `section` and `text`. The parser uses results or findings sections, falling back to the last eligible block when no such section exists. It skips headings indicating an answer, conclusion or interpretation. Upstream inputs must already be masked. A heading filter cannot remove undisclosed material embedded in a results section.

The parser separates sentences, semicolons and explicit contrast markers. It suppresses some negated expressions before collecting direction and significance cues. A pair of clauses is eligible if both contain a signal or null cue and at most one intervening clause separates them. Divergence means a signal paired with a null cue, or opposing direction words. These are lexical patterns. A change in an unrelated endpoint can satisfy the rule.

The six compact inputs were defined before checking trigger counts. The table shows the number of masked development rows with a nonzero value, with 500 rows in total.

| Feature | Meaning | Nonzero |
|---|---|---:|
| `linked_divergence` | A divergent pair with a contrast marker | 84 |
| `restricted_result` | Explicit exception or restriction, such as “only in” | 43 |
| `opposite_directions` | Both upward and downward cues in the results | 80 |
| `scoped_divergence` | A divergent pair mentions a subgroup, time, adjustment or outcome cue | 125 |
| `scope_language` | Conditional wording, interaction or restriction | 61 |
| `question_divergence` | Largest fraction of question terms covered by a divergent pair | 178 |

The remaining twelve features include p values on opposite sides of .05, coexistence of signal and null cues, conditional wording, interaction terms, adjustment language, contrast inside one clause, multiple outcome wording, a compound question, the fraction of four scope cue families present, the share of eligible pairs that diverge, the weaker of the two topic overlaps with signal and null clauses, and a shared question term in a divergent pair. The .05 threshold is a lexical convention only. For example, “p ≤ .05” does not force “p < .05”.

## Reproduce the checks

Run `python -B scripts/v13_mixed.py` with Python 3.10 or later. The checks cover synthetic examples, scope changes, negation, statistical boundaries, irrelevant background and rejection of unexpected input keys. The extractor requires only the standard library.

~~~python
from scripts.v13_mixed import COMPACT, FEATURES, features

item = dict(question="Did the intervention improve scores?",
            contexts=[dict(section="RESULTS", text=(
                "Scores improved in adults (p=.01), but not in children (P = .50)."
            ))])
values = features(item)
compact = [values[name] for name in COMPACT]
full = [values[name] for name in FEATURES]
assert compact == [1., 1., 0., 1., 1., 1/3]
~~~

The trigger counts measure how often wording appears. They provide no evidence about accuracy. The extractor was checked on synthetic examples and masked development inputs without labels. It has no data-loading code, network access or persistent state.
