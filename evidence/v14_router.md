# Checking a study answer before showing it

[Ask about the results](https://vahidmonfared.github.io/fourth-core-live/v13.html#ask-results) · Router source · Regression checks · [Earlier evaluation](v13_probes.md)

A study visitor can ask a question in English or Persian about the published V13 experiments. The local router chooses an operation, verifies its inputs, computes the numerical answer and links to the underlying aggregate. It handles one result at a time. Unsupported requests should receive guidance about scope. Other study questions continue through the earlier [V9 analyst](v13_analyst.md).

The page works with archived study results. It cannot read a new article, diagnose a patient or measure a live cloud model. V14 adds no new language model, fine-tuning step or clinical validation. The underlying [V13 reader experiment](v13_matched.md) and this question interface have separate outcomes.

## A worked example

Ask **Compare V13 with Qwen 3.7 Plus.** The router chooses a paired comparison and checks the two models on the same 500 questions. Secondary V13 got 412 right and Qwen got 408. The difference was 0.8 percentage points. A reviewer can inspect the [paired counts](v13_matched.json) and [individual model totals](v13_international.json).

The two models got 388 items right together. Secondary V13 alone got 24 right, Qwen alone got 20 right, and both missed 68. Adding the four cells must reproduce 500. Adding each model's exclusive successes to 388 must give its independently stored total. The router then recomputes the two-sided exact McNemar probability from the 44 discordant pairs. Here p is approximately 0.652. These results leave the difference inconclusive.

For GPT-4 Medprompt, only a published aggregate was available. The router selects a different tool that can describe the two-answer gap under different protocols. That tool cannot run a paired significance test or establish a world ranking.

## How the router selects evidence

1. Normalize Persian and Arabic digits, decimal separators, common letter variants, punctuation and bit-width notation. Identify the study version and any named comparator.
2. Check the requested measurement and comparison against supported operations. Reject conflicting peers, restricted requests and unsupported measurements when recognized. A 12-bit stability question concerns rounding bounds. A deletion question concerns the effect of one missing development row.
3. Match explicit concepts first. For unresolved requests, compare words with local bilingual tool descriptors. Each descriptor word is represented by a set of boundary-padded character trigrams. A trigram occurring in fewer tool vocabularies receives more weight. Only words sharing an initial character and differing in length by at most two are compared.
4. For each tool take the maximum weighted Dice similarity over query-word and descriptor-word pairs. A fallback match requires at least 0.68 similarity and a margin of 0.14 over the next tool. The historical comparator and packed certificate require an explicit match. These thresholds are engineering choices. The similarity is a lexical score without a calibrated probability interpretation.
5. Run the selected evidence checks. The three reference confusion matrices must agree with their class counts, totals, recall and precision. The chosen operation adds its own checks. An inconsistency or unavailable input returns a clarification with no numeric payload or citation. A verified result has a typed payload and links to a static source.

The browser loads seven same-origin aggregate files independently of question text. The question stays in the page. The router creates text nodes, uses fixed evidence paths and does not call an external inference service, write browser storage or upload inputs. Loading the hosted page itself requires network access. The offline build embeds the same aggregates. Earlier modules may request the same assets separately.

## Output contract

In Node, load the assets and request an answer as follows.

~~~js
const router = require("./web/v14-router.js");
const data = router.assets.map(k => require("./results/v13_" + k + ".json"));
const answer = router.answer("Compare V13 with Qwen 3.7 Plus.", data);
console.log(answer.kind, answer.value, answer.trace);
~~~

Each supported result contains `kind`, `src`, `location`, `text`, `value` and `trace`. Paired comparisons add `peer`. The trace records the routing reason, source filenames and check names. Unresolved V13 questions return `kind="help"` with a null value. A request outside V13 returns null so the original listener can handle it.

| Tool | Numerical payload in order | Primary reference |
|---|---|---|
| scores | Test count, V9 correct, primary correct, secondary correct | [Memory arms](v13_memory.json) |
| method | Probability distributions, secondary neighbor count | [Plan](v13_memory.md) and [selected rule](v13_matched.md) |
| maybe | True maybe count, then recovered by V9, primary, secondary | [Class counts](v13_memory.json) |
| pair | Count, secondary correct, peer correct, wins, losses, exact p | [Matched study](v13_matched.json) |
| published | Count, secondary correct, published equivalent, 85% target count, shortfall | [Historical reference](v13_matched.md) |
| size | Float bytes, int8 bytes, bytes with header, decisions retained, correct | [Array sizes](v13_stability.json) and [file sizes](v13_pack.json) |
| stability | Deletion decisions, changed decisions, distinct affected questions | [Deletion study](v13_stability.json) |
| calls | Three-pass calls, routed calls, calls saved, deferred questions, decisions retained | [Live call counts](v13_guard_live.json) |
| confidence | Initial log loss, final log loss, final calibration error as fraction, final Brier | [Calibration](v13_confidence.json) |
| packed | Alternating byte count and certified count for 12/8, 12/12, 16/12 key/error bits | [Rounding bounds](v13_pack.json) |

The 82.0% historical reference and the selected 64-neighbor rule come from the accompanying study reports. The code includes those fixed study settings. It checks the available neighbor grid and arithmetic, without reading a live leaderboard. Consistency checks cannot detect every jointly corrupted input, and agreement with a reference file alone cannot guarantee the correct interpretation of a question.

## Reproducing the development checks

Run `node tests/v14-router.js` from the source archive. The initial frozen copy of `web/v14-router.js` has LF-normalized SHA-256 `1c66d62c61c52d9187cd107730a7a1dcb25f5eeac0ce1c7be5d360b8efb2bfa3`.

* All 144 previously inspected V13 questions returned the expected action, comparator, primary citation and structured numerical payload where applicable. All 180 earlier V9 questions passed through to the original listener. These are regression checks.
* The test perturbs 15 pieces of evidence individually. Every corruption elicited a refusal, including a modified paired probability and a changed confidence-bin total. This exercise covers specific faults only.
* A simulated DOM checks capture order, response freshness when two questions arrive quickly, Persian direction, peer selection and failure on unavailable files.
* Two additional developer challenges exposed limitations after the initial freeze. A generic reference to a foreign benchmark caused a fallback to the PubMedQA score. A Persian comparison phrase was rejected because a substring matched the cloud filter. The regression suite reproduces both errors against the archived copy and verifies the corrected outputs against the revised router. These failures illustrate why route selection and numerical consistency need independent scoring.

## Revision after the first V14 panel

The first frozen router answered 109 of the 120 panel items according to the exact tool contract. Of 100 supported questions, it resolved 90. Of 20 unsupported requests, it declined 19. The panel became development material immediately after inspection. The second frozen version has LF-normalized SHA-256 `72caeeaf4cc93f5f737d88e9ddd03cafdb1c106aad498ede1001a557627577a9`. It resolves all 120 on replay. Use `node tests/v14-evaluate.js --final --dry --detail` for that development replay.

The revision recognizes more ways to ask how examples are chosen, how predictions change when an entry goes missing, and how certain the reader sounds. It separates requests for individual records from references to a class in the answer key. New guards address unrelated datasets, unmeasured interventions, medical requests and commercial metrics. Word boundaries prevent the English word “closest” from accidentally matching “lose” and a Persian comparison from triggering the cloud filter.

Three explanations now answer common follow-up questions directly. The 8-bit file uses 0.007508 decimal MB with the header. Of 250,000 single-deletion decisions, 99.9648% were unchanged. The final confidence bins imply mean confidence of 85.3% versus 82.4% accuracy on this benchmark, so some average overconfidence remained despite improved log loss. These quantities come from the existing [packing](v13_pack.json), [stability](v13_stability.json) and [calibration](v13_confidence.json) aggregates.

## Revision after the second V14 panel

The second frozen version scored 107/120 on the next panel at first use. It declined all 20 unsupported requests and correctly handled 87 of 100 supported ones. The thirteen errors included both overcautious refusals and misrouted requests. The unfamiliar phrases covered multiple tools, especially reading volume, sensitivity to a single example and confidence.

The third version combines object and operation cues even when they are far apart or appear in reverse order. A single memory row combined with sensitivity or perturbation suggests the deletion experiment. Past examples combined with a question about choosing an answer suggest the retrieval method. Mentions of reads combined with quantity or savings select the call accounting tool in either language. A storage cost measured in bytes can be answered. A monetary charge still requires a refusal. These decisions use local lexical cues. A sentence with the right terms in an unexpected context can still select the wrong operation.

The third version has LF-normalized SHA-256 `1cd1e13277ededfb54be06e972d961973329a68bffcf261633f21ddae7f14b83`. It passed both inspected panels on replay. Run `node tests/v14-evaluate.js --final --panel -new --dry --detail` to reproduce the second development replay.

Call-count answers also report the average of 526 BioDecision calls over 500 questions, or 1.052 per question. For [rounding bounds](v13_pack.md), a question about the selected neighbors can now show why a stable answer can coexist with ambiguous membership. A bank with 16-bit keys and 12-bit residuals certified all 500 decisions while certifying only 424 complete neighbor sets. The stored key scores can leave some ranks uncertain even when the worst possible change in the residual average cannot reverse the winner.

## Final revision after the third V14 panel

The third frozen version resolved 113 of 120 requests on first exposure. It answered 94 of 100 supported requests correctly and declined 19 of 20 unsupported requests. One Persian question about a different dataset triggered the PubMedQA score. Even a correct number can mislead a visitor when it refers to the wrong study.

The final revision checks explicit dataset names before selecting an operation. English names can appear before “dataset” or after it. Persian names often follow the study marker. The router accepts a constrained vocabulary for the supported study, splits and measurement descriptions, then declines unknown study names in these positions. It also distinguishes removing a memory record from dropping a read, and numerical bit precision from classification precision. Twelve additional English and Persian scope examples in the regression suite cover foreign dataset names, including requests that also mention supported comparators.

The final router has LF-normalized SHA-256 `eddb2223131e3c14e943e7778d1e723b4f5a92873b65be447a3339fac5160239`. It passed all three development panels after revision. Run `node tests/v14-evaluate.js --final --panel -final --dry --detail` to reproduce the third replay. A phrasing outside the scope patterns may still yield a false acceptance or an unnecessary refusal. The linked evidence should be checked before quoting a result.

These development checks do not estimate performance on unseen user questions or a general hallucination rate. An evaluation on a new panel should freeze the code first, send only queries to the router, compare its outputs to separately held answers, and report both missed supported questions and unsupported questions that received a result. Check the selected operation, peer, source, numeric payload and refusal behavior together. A human reviewer should inspect the wording and whether the evidence actually resolves the visitor's question.
