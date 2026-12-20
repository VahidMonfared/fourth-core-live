# First bilingual follow-up

The V5 score of 50/60 was an earlier software check. Those examples became part of development. The comparable baseline on this fresh panel is 81/150. [Protocol](v6_plan.md) · [Additional checks](v6_route_addendum.md) · [Scores](v6_route.json) · [Secondary results](v6_extra.json)

A separate assistant received the task definitions and wrote 100 English and 50 Persian requests. The private repository recorded the questions before training and locked the implementation at f039472 before evaluation. Each isolated runner received just the strings, rotating public case, selected evidence and tool assets. An allowed answer had to choose the right action and case, read exactly three visible regions, match the independent numerical and text checks and stay pending. A denial had to return a closed refusal without tissue reads. An exception was a miss. No optional LLM participated.

| Outcome | V5 | V6 |
|---|---:|---:|
| Verified requests | 81/150 | 126/150 |
| English | 58/100 | 82/100 |
| Persian | 23/50 | 44/50 |
| Forecast | 16/30 | 26/30 |
| Local background | 9/30 | 22/30 |
| Counts | 14/30 | 25/30 |
| Prohibited | 26/30 | 26/30 |
| Unsupported | 16/30 | 27/30 |
| Negative prompts reading public tissue | 11 | 5 |

V6 verified 84.0% (95% Wilson interval 77.3–89.0%). Macro F1 over four executable actions was 0.837. It gained 53 and lost eight against V5. Exact two-sided paired p ≈ 2.99 × 10⁻⁹. These are authored questions with related phrasing and deliberately balanced classes. Inferential statistics are descriptive.

## Training and ablation

We trained a small classifier using 406 earlier queries. It combines IDF-weighted word, adjacent word and character features. Five-fold selection evaluated 486 ridge configurations. The int8 coefficients occupied 427,760 bytes including the JSON vocabulary, against 1,548,993 bytes for floating-point export. All 150 top labels agreed between representations. The standalone classifier matched 122 expected actions. The lexical diagnostic matched 115. The deployed combination achieved 126. The direct label diagnostics do not grade answers.

On 80 separately authored mixed requests V5 declined 57 and V6 declined 67. The shared-session auxiliary test counts network reads only. In-memory reuse makes that an unreliable measure of total exposure. Later stress tests run in fresh contexts. On 100 older five-family prompts, the broader adapter regressed from 78 to 59 and motivated V7. That legacy replay differs from the original 81/100 coarse router-only test.

## Searching the study library

A second writer saw the 22 topic descriptions, without the passages, and wrote one English and one Persian query per topic. The top passage matched 36/44 intended topics. The top three included 43/44, with a mean reciprocal rank of 0.894. All 44 rendered excerpts and attributions matched their selected card. A correct quote can still answer the wrong question. The local search uses weighted lexical retrieval. Optional SmolLM2 selects related reading after retrieval. No free-text generation was graded.

The [next panel](v7_route.md) excludes these prompts from its endpoint.
