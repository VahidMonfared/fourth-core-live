# Fourth Core

[**Open the interactive agent**](https://vahidmonfared.github.io/fourth-core-live/) · [Transfer study](evidence/external.md) · [Model comparisons](evidence/upgrade.md) · [Routing test](evidence/browser_routing.md)

Can a cell neighborhood pattern seen in three regions of a tumor be verified in a fourth? Explore 251,028 cells in 140 colorectal tissue cores. This research demonstration uses public annotated coordinates. It measures spatial proximity. It cannot diagnose disease, establish signaling or predict treatment response.

## Try a two-minute audit

1. Press **Audit**. Inspect the three maps and the decision. Click any map, then select a cell to see its ten nearest neighbors.
2. Open **Second read** to compare the fitted models. The ensemble uses archived patient-excluded predictions.
3. Choose **Reveal core** to check the hidden observation, or **Reject** to leave it hidden in this run. Export **Run JSON** for a record. The archive is public and review is a workflow control.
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

## Local copy of this web demo

Clone or download this public repository. In its root run `python -m http.server 8080 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8080/). Use a current browser with JavaScript, Web Crypto and WebAssembly. HTTPS or localhost is required. Training and raw image files are outside this static demo.

## Data attribution

Schürch et al., [Mendeley Data v1](https://doi.org/10.17632/mpjzbtfgfr.1), [Cell](https://doi.org/10.1016/j.cell.2020.07.005). The adapted coordinates, grouped labels and computed summaries exclude debris and use study aliases. Greenwald, Nederlof et al., [TONIC v1](https://doi.org/10.5281/zenodo.14112853). The external summaries aggregate harmonized labels across selected primary tumor fields. Both releases use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This independent demonstration has no institutional endorsement.
