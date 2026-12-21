# Fourth Core

## [Study 14 · Can the agent complete the task?](https://vahidmonfared.github.io/fourth-core-live/v13.html#agent-metrics)

[Run the spatial checks](https://vahidmonfared.github.io/fourth-core-live/#agent-audit) · [Evidence and limits](evidence/v14_results.md) · [راهنمای فارسی](https://vahidmonfared.github.io/fourth-core-live/evidence/v14_fa.md)

On a new 60-question spatial challenge the standard agent completed 55 tasks. The results guide passed 114 of 118 bilingual tasks after excluding two repeats. These AI-authored prompts evaluate the research interface. The four-view reader scored 406/500 on reused PubMedQA, so the earlier 412/500 secondary reader remains the stronger benchmark.

## [Study 13 · Learning from similar errors](https://vahidmonfared.github.io/fourth-core-live/v13.html#memory)

On 500 PubMedQA questions the frozen reader got 404 right. The primary retrieval rule reached 405. A secondary rule selected by development log loss reached 412 (82.4%). Its four-answer lead over the strongest archived single reader was inconclusive. It identified nine of the 55 “maybe” items. The comparison uses a familiar benchmark and cannot establish a world ranking.

[Ask about V9 and V13 in English or Persian](https://vahidmonfared.github.io/fourth-core-live/v13.html#ask-results) · [Inspect all ten comparisons](evidence/v13_memory.pdf) · [Paired results](evidence/v13_matched.md) · [Temporal evaluation](evidence/v13_temporal.md) · [Spatial agent](https://vahidmonfared.github.io/fourth-core-live/#question)

[English results](https://vahidmonfared.github.io/fourth-core-live/v13-results.html) · [راهنمای مصاحبه](https://vahidmonfared.github.io/fourth-core-live/v13-fa.html) · [Power trial](https://vahidmonfared.github.io/fourth-core-live/v13.html#paired-power) · [Review budget](https://vahidmonfared.github.io/fourth-core-live/v13.html#review13)

A fresh run retained all 500 decisions with 526 BioDecision calls instead of 1,500. A separate compression study certified all 500 decisions under rounding at 14,258 bytes for the correction file. The model weights are separate. The two experiments use the same previously studied questions.

## [Study 12 · Calibrating a biomedical reader](https://vahidmonfared.github.io/fourth-core-live/v12.html)

On 472 previously examined BioASQ questions the calibrated rule made eight corrections with zero losses against the earlier .16 cutoff. Accuracy rose to 415/472 while retaining 98 of 116 “no” cases. On a separate 180-question historical replay the result was 168/180. Try the [compressed decision tree](https://vahidmonfared.github.io/fourth-core-live/student12.html#compression) and inspect the new evidence verifier. The full-coverage PubMedQA result remains 404/500. These tasks are separate from the spatial agent.

[Results](evidence/v12_results.md) · [Methods and reproduction](evidence/v12_run.md) · [راهنمای مصاحبه](evidence/v12_fa.md)

## [Study 11 · Compare readers on the same 500 questions](https://vahidmonfared.github.io/fourth-core-live/v11.html)

Compare ten archived runs, inspect last-layer interventions and experiment with the cost of a missed “no”. The V11 correction scored 401/500 on PubMedQA. The earlier rule retained 404/500. In a separate test on public BioASQ training material, standalone Fiorillo scored 440/500 and then 409/472 on a screened same-source follow-up. The confidence gate flagged 48 of 63 errors in that follow-up. No human adjudication or clinical use is implied.

## [Explore study 10 and set a review budget](https://vahidmonfared.github.io/fourth-core-live/v10.html)

How many errors can we catch if a reviewer can inspect 100 answers? Select one of five ways to rank cases. The new main reader got 403/500 on PubMedQA. The best full-coverage score remains 404/500. A separate test asks whether we can skip evidence views while preserving the same decision. Inspect the GPU measurements and the proof that fixed class weights alone cannot reach 90% on these scores.

[Study results](evidence/v10_results.md) · [Stopping rule](evidence/v10_skip.md) · [Weight limits](evidence/v10_ceiling.md) · [راهنمای مصاحبه](evidence/v10_fa.md)

## [Explore the V9 study](https://vahidmonfared.github.io/fourth-core-live/v9.html)

**What happens when the evidence is missing?** The local Fiorillo reader reproduced 398/500 on PubMedQA but found only 1/55 inconclusive answers. A [two-model follow-up](evidence/v9_pair.md) scored 404/500 and detected 2/55. A bounded rule preserved its own 401/500 with 614 instead of 1,500 item evaluations in replay. Change the review threshold, compare three external panels, and inspect the false alarms of a lightweight sufficiency check. Reading, tool use and local evidence retrieval have separate scores.

[Measured results](evidence/v9_results.md) · [راهنمای فارسی](evidence/v9_fa.md) · [Bilingual retrieval](evidence/v9_search.md) · [Guarded workflow](https://vahidmonfared.github.io/fourth-core-live/guarded.html#question) · [Standalone workspace](https://vahidmonfared.github.io/fourth-core-live/private.html#question)

## [Try the current version](https://vahidmonfared.github.io/fourth-core-live/#question)

[Run the agent](https://vahidmonfared.github.io/fourth-core-live/#question) · [Open local files](https://vahidmonfared.github.io/fourth-core-live/files.html) · [Explore measured results](https://vahidmonfared.github.io/fourth-core-live/bench.html#latest) · [Three-minute walkthrough](evidence/v8_guide.md)

Does a cell pair stay close in a fourth field of the same tumor? Click **Run P18** to see how the spatial reference changes two signs. **Preview tool** shows the proposed action before a typed request runs. **Search evidence** retrieves a cited passage. The optional language model runs on the device and can choose a second check. Local files provides a separate workspace for public tables, coordinates, images and notes. Never enter confidential data.

* [Move the grid](evidence/v8_offsets.md) · Moving the tile boundaries removed 200 of 258 apparent colorectal reversals and 8 of 22 breast reversals at least once. The observed contacts stayed fixed.
* [Remove a word](evidence/v8_words.md) · In the P18 answer, choose **Why this tool?** to inspect the classifier and the policy separately.
* [Question to answer](evidence/v8_route.md) · V8 verified 279 of 300 authored English and Persian requests. The original V5 verified 196 on the same panel. The classifier alone matched 291 tool labels. Of 100 separate mixed-intent prompts, 17 triggered public reads when the agent should have declined.
* [Three local models](evidence/v6_gpu.md) · Validating and reusing Qwen 3B proposals reduced calls from 152 to ten per 88-task pass. Direct rules completed all cases with less time and GPU energy. [GPU figure](evidence/v8_gpu.pdf)
* [PubMedQA](evidence/v6_gpu_pqa.md) · Qwen 3B, Qwen 7B and Llama 8B matched 337, 330 and 294 of 500 official labels. [Published comparisons](evidence/v6_global.md) use other prompts and hardware.
* [Calling another reader](evidence/v7_reading.md) · On 500 separate development questions we compared 336 fitted classifiers, three single models, a vote and 58 escalation choices. The [dashboard](https://vahidmonfared.github.io/fourth-core-live/bench.html#readers8) shows accuracy, correct answers lost or recovered, and call counts on the official split.
* [What the classifier learned](https://vahidmonfared.github.io/fourth-core-live/bench.html#shortcut8) · The development-selected pair matched 364/500 labels. An exhaustive post hoc check over 16 output pairs reproduced all 500 decisions using 584 simulated calls instead of 1,000, including the 55 missed “maybe” answers. [Figure](evidence/v8_read.pdf)
* [Retry experiment](evidence/v8_journal.md) · A standalone SQLite prototype recorded 35 drafts across 280 repeated deliveries. It is separate from this static deployment.

These are research software tests. The website has no clinical authorization, hospital integration or patient-facing decision support. The source atlas and reviewed examples are public. The website does not enforce access control on its public assets.

![Model proposals, verification, latency and GPU energy](evidence/v8_gpu.png)

[**Open the interactive agent**](https://vahidmonfared.github.io/fourth-core-live/) · [Transfer study](evidence/external.md) · [Model comparisons](evidence/upgrade.md) · [Routing test](evidence/browser_routing.md)

Can a cell neighborhood pattern seen in three regions of a tumor be verified in a fourth? Explore 251,028 cells in 140 colorectal tissue cores. This research demonstration uses public annotated coordinates. It measures spatial proximity. It cannot diagnose disease, establish signaling or predict treatment response.

## Version 5 · A reviewable result for every case

[**Start a review**](https://vahidmonfared.github.io/fourth-core-live/?case=review) · [**Check answers**](https://vahidmonfared.github.io/fourth-core-live/validation.html#quality) · [**Compare five agent designs**](https://vahidmonfared.github.io/fourth-core-live/validation.html#systems) · [**External validation**](https://vahidmonfared.github.io/fourth-core-live/validation.html)

How does a research assistant handle a wrong prediction? In 2,940 simulated reviews, the final reports identified all 163 contradictions in the issued forecasts. The new browser workflow requires a coordinate check and explicit confirmation before the normal held-out review. A reviewer can reject the draft. This is a public demonstration without identity verification, patient care decisions or physician adjudication.

In a separate GPU experiment on 88 structured tasks, verified reuse reduced model calls from 152 to ten and median run time from 20.25 to 2.33 seconds. The deterministic controller returned the same results faster. Explore the [methods and caveats](evidence/v5_systems.md), [answer checks](evidence/v5_answers.md), [study results](evidence/v5_results.md) and [Linux reproduction](evidence/v5_replica.md). To try a question, ask **How do you check for hallucinations in agent answers?** All experimental benchmarks are recorded. The app computes the selected case in the browser.

![Independent answer checks](evidence/v5_quality.png)

## [Review the independent breast study](https://vahidmonfared.github.io/fourth-core-live/?case=reliability)

Try the [SHAP team](https://vahidmonfared.github.io/fourth-core-live/?case=shap). Ask **Show SHAP for P01 CD8 and Stroma, hold out 1_A**. The analyst ranks the pair, the reviewer requests three new rankings and the explainer verifies the signed contributions. Switch the SHAP output or [edit a visible observation in the earlier count model](https://vahidmonfared.github.io/fourth-core-live/?case=triangle).

In 12 independent breast IMC participants, the V4 model delivered 344/384 successes. A stricter rule retained 229 calls of which 224 were correct. Other models reached the same count at matched volume. See [the study report](evidence/v4_results.md), [results table](evidence/v4_table.csv), [surrogate tree](evidence/v4_tree.md), [TreeSHAP](evidence/v4_interactions.md) and [research context](evidence/v4_landscape.md). The local research implementation also has [MCP client tests](evidence/mcp_check.json) and a [supervised tool workflow](evidence/mcp_team_check.json). These local processes are separate from the website.

## [Compare 15 methods in three studies](https://vahidmonfared.github.io/fourth-core-live/?case=challenge)

The common panel covers 1,014,499 cells in 360 regions from 90 people. On the new PUCH melanoma study, the three-state model returned 452 correct forecasts in 576 slots, versus 451 for the simple update. The difference is inconclusive. The highest observed count was 456. [Analysis and limits](evidence/world_results.md) · [All 135 rows](evidence/world_table.csv) · [Scope detection](evidence/agent_holdout.md) · [Separate phenotype comparison](evidence/phenotype_world.md)

Ask **How did the models perform on PUCH?** or **PUCH different types only**. Open **Explore all 15 methods**, switch cohorts and expand **Try the 45-count model** to change visible observations and recompute a shortlist. This calculator demonstrates the transparent counts-only alternative. Its editable example is in-sample.

[Download the 984-byte model](evidence/pocket.json) · [Ranking parity and timing](evidence/pocket_bench.json) · [1,000 phenotype holdouts](evidence/thousand.json)

## Try a two-minute audit

Jump to [a sign reversal](https://vahidmonfared.github.io/fourth-core-live/?case=reversal), [a failed forecast](https://vahidmonfared.github.io/fourth-core-live/?case=miss), [the shortlist](https://vahidmonfared.github.io/fourth-core-live/?case=rank), [the budget experiment](https://vahidmonfared.github.io/fourth-core-live/?case=budget) or [external evidence](https://vahidmonfared.github.io/fourth-core-live/?case=transfer).

1. Press **Audit**. Inspect the three maps and the decision. Click any map, then select a cell to see its ten nearest neighbors.
2. Open **Second read** to compare the fitted models. The ensemble uses archived patient-excluded predictions.
3. Choose **Reveal core** to check the hidden observation, or **Reject** to leave it hidden in this run. Press **Verify from cell coordinates** to rebuild the graphs for every visible map and compare the stored scores with an independent distance calculation. Export **Run JSON** for a record. The archive is public and review is a workflow control.
4. Type `P18, B cells and CD8, hold out 35_A. Check the local background.` Try `Which features drove the estimate?` or `What happened when neurons were switched off?`
5. Run **Rank 8 pairs**. Change the ranking policy to compare yield against the cost of a wrong call. **External test** reports aggregate results for the selected pair on independent breast cancer data. Select B × Mac to see a failure.
6. Turn on **SmolLM2** and ask another question. A small language model reads your question and initial result on this device and chooses a second analysis from three permitted tools. The selected tool computes or looks up the answer. The model cannot supply measurements or approve a reveal.

## What runs in the browser

- A bilingual TF-IDF logistic model and scope rules route questions to bounded tools. English answers. In a separate internal set the router found the intended family on 81/100 prompts. Three of twenty unsupported requests reached a study tool. [Details](evidence/browser_routing.md).
- The browser checks the selected core files against the hashes in the catalog. It reads precomputed graph summaries, evaluates a transparent gate and fitted logistic models, and builds the ranking locally. The comparison models and cohort experiments are retrospective replays. There is no upload path for new patient data.
- The optional [SmolLM2 135M Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct) model uses an [Apache-2.0 Q4_0 conversion](https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF) with a pinned revision and SHA-256 check. The first use requests about 92 MB from Hugging Face. The browser caches the file where supported. [wllama 2.3.7](https://github.com/ngxson/wllama) runs it with WebAssembly in a worker. See [MIT license](vendor/LICENSE-wllama.txt). No API key or hosted model service. Primary tools work without the download.
- Questions, notes and results stay in memory in the tab unless exported. Static file requests to GitHub Pages reveal the requested public core filenames to the host. The optional model host receives an ordinary download request. Do not enter identifying information. Refresh to clear the session.

## What the numbers mean

The [source study](evidence/protocol.md) uses 35 people, not 2,940 independent subjects. Four rotations per person and 21 unordered cell pairs give 2,940 tasks. The [external evaluation](evidence/external.md) uses 37 additional donors. The unchanged gate selected 1,461 of 2,489 scorable questions and got 1,358 right. Its 92.95% agreement is conditional on 58.70% coverage. Including 69 uncheckable reports gives 88.76% correct per issued slot. All five scorable B–macrophage reports were wrong. This is exploratory research. Model and policy comparisons use the same question and budget where indicated.

### How much review capacity is enough?

Open **Study & figures** and move the slider from 1 to 21 pairs per held-out core. The [counts](evidence/upgrade_curves.csv) include every issued choice. At eight slots per core, increasing the cost of an error displaced 153 choices across the study. Every displaced choice involved different cell types. That is a reason to look at what the system stops recommending.

On TONIC the [exploratory transfer of the ensemble](evidence/transfer_upgrade.md) yielded 1,072 correct of 1,184 slots compared with 1,079 for a simple three-field update. Their paired difference was uncertain. These are new analyses on published data. No public leaderboard or clinical endpoint was evaluated.

## Reproducibility

We reran all 1,260 neural fits for the nested ensemble from stored source features. We then repeated the gate and model transfer evaluations from prepared external coordinates. The [repeated fit log](evidence/repeat_fit.json) contains the paired hashes for seven byte-identical output files. On this laptop all 2,940 case-level directions and rankings matched. Elapsed time varied. The browser verification button separately rebuilds the graph scores for displayed maps. Different cohorts can legitimately have different performance.

Additional checks include [keeping every original call](evidence/preserve.md), [a supplemental review candidate](https://vahidmonfared.github.io/fourth-core-live/?case=extra), [removing one sample](evidence/three_core.md) and [testing graph throughput across CPU threads](evidence/scaling.md).

## Local copy of this web demo

Clone or download this public repository. In its root run `python -m http.server 8080 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8080/). Use a current browser with JavaScript, Web Crypto and WebAssembly. HTTPS or localhost is required. Training and raw image files are outside this static demo.

## Data attribution

Tietscher et al., [breast IMC study](https://doi.org/10.1038/s41467-022-35238-w), [public source data](https://doi.org/10.5281/zenodo.4911135). We harmonized cell classes and selected four protein-panel regions per person. The static site distributes study-level summaries.

Xiao et al., [melanoma imaging mass cytometry](https://doi.org/10.1038/s43856-022-00197-2), [PUCH study data](https://doi.org/10.5281/zenodo.6838169) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We adapted the cell labels and selected four fields per eligible person. Only aggregate PUCH results are served.

Schürch et al., [Mendeley Data v1](https://doi.org/10.17632/mpjzbtfgfr.1), [Cell](https://doi.org/10.1016/j.cell.2020.07.005). The adapted coordinates, grouped labels and computed summaries exclude debris and use study aliases. Greenwald, Nederlof et al., [TONIC v1](https://doi.org/10.5281/zenodo.14112853). The external summaries aggregate harmonized labels across selected primary tumor fields. Both releases use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This independent demonstration has no institutional endorsement.
