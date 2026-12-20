# Second bilingual follow-up

The V7 policy separated questions about the spatial reference, the requested measurement and a future target region. We added the retired V6 questions to development. Training used 733 prompts including stress examples and explanatory questions. We locked the new code and a separately authored test at private revision d0bafaa before scoring.

[Protocol](v7_plan.md) · [Scores](v7_route.json) · [Earlier test](v6_route.md) · [Final comparison](v8_route.md)

| Matched evaluation | V5 | V6 | V7 |
|---|---:|---:|---:|
| Verified single requests | 116/200 | 175/200 | 185/200 |
| English | 66/120 | 109/120 | 112/120 |
| Persian | 50/80 | 66/80 | 73/80 |
| Negative requests with public tissue reads | 14/80 | 9/80 | 8/80 |
| Mixed requests correctly declined | 55/100 | 85/100 | 90/100 |
| Mixed requests with public tissue reads | 24/100 | 11/100 | 8/100 |

V7 reached 92.5%, with a descriptive 95% Wilson interval of 88.0–95.4%. Compared with V6 it gained 15 tasks and lost five, exact two-sided McNemar p = 0.0414 before any multiplicity adjustment. Macro F1 was 0.933. It solved 38/40 forecast, 37/40 background, 40/40 count, 35/40 prohibition and 35/40 other unsupported requests. The point target of 190 verified answers was missed.

The stand-alone classifier matched 190/200 tool labels. Its float and int8 versions made identical choices. The lexical diagnostic matched 178/200. A class prediction can still lack permission checks, the right evidence or a verifiable answer. The mixed-request trial was separately authored. Each request ran in a new context. The test measured refusals of compound requests, without giving the runner any withheld observations. The older 100-item regression panel informed development and is excluded from the primary score.
