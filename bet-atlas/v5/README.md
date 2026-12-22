# One Control, Two Genes and the Gap Between BET Inhibitor Exposure and Response

Vahid Monfared · BET Atlas 5 · Exploratory research on public cancer models

[Explore the study](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/v5/) · [Ask about the evidence](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/v5/#ask) · [Prepare for a visit](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/v5/#visit) · [راهنمای فارسی ویزیت](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/v5/#visit-fa) · [Research manuscript](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/v5/study_v5.pdf) · [Reproducibility archive](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/v5/results.zip)

### What is the result?

The same two RNA measurements identified BET inhibitor treatment with 50.89% balanced accuracy using an absolute cutoff and 92.56% with one known matched control. The new main panel included 322 profiles, 56 cell lines and 23 GEO series. The exact sign-flip analysis combined studies sharing a line into 18 blocks. Holm-adjusted P was 0.00153 across 108 extension comparisons. The 10 colorectal lines came from only two series and scored 80.00% with matching. Matched HEXIM1 alone reached 94.84% overall and 83.125% on colorectal lines. Halving the original threshold did not yield a significant advantage.

The study tests assigned treatment. High RNA scores can occur in resistant cells. This research tool cannot predict benefit, interpret a personal report, diagnose disease or recommend therapy. The bilingual visit guide prepares questions for a clinician. Please keep personal information out of the text box.

### What is new in this version?

* A matched reference comparison across multiple assay settings, including refitted classifiers, repeated origin checks, dose ordering and a separate assessment of declared biological replicates.
* Student models with a measured cost in genes and a switch to a four-gene score near a decision boundary. The best historical four-gene R² in the main v5 experiments was 0.820. The 10-rule hybrid gave R² 0.937 with 12–13 measured genes per fold. A distinct fixed 13-gene model achieved mean AUC 0.966 across 55 external lines with counts. Its raw balanced accuracy was only 75.68%. These quantities answer different questions.
* A bilingual on-device assistant with text retrieval, a small distilled decoder and optional local Qwen. It selects from 25 evidence passages. No patient file upload or remote language-model service is involved. This application does not collect personal records. Opening external links uses the linked website.

### Offline replay

The archive includes older inputs and the version 4 public release’s saved tables and parameters. Use a fresh extraction and keep its folder layout. Start with the standard Python interpreter, with assertions enabled. No model download or training is needed.

```sh
python -B analysis/replay_v5.py
```

This checks hashes, the four-gene fold models, 192 paired comparisons, the 705 new reference rotations including secondary cohorts, the compact student summary and the bilingual question check. Source accession tables and the inclusion record are in results/v5/new_*. The 449 new profiles include 322 in the main comparison. A stricter subset has 180 profiles with explicit biological replication. The remaining 142 main profiles have distinct identifiers but uncertain independence. Technical repeats, derivative models and hematologic models have separate tables. No simulated observation was treated as a new specimen.

### Run the browser app or local adapter

You can download index.html directly and open it without a server. The study tables and distilled retrieval model are embedded. For a rebuild use Python 3.10 with pandas 2.3.1 and NumPy 1.26.4. Run the following from the extracted root.

```sh
python -B analysis/site_v5.py
```

For the optional full model use the [Qwen2.5-0.5B-Instruct checkpoint](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct) at revision 7ae557604adf67be50417f59c2c2f167def9a775. Model weights are supplied separately by Qwen. This project supplies the trained rank-24 correction qwen_refined.npz, and the original rank-16 experiment for audit. The Qwen checkpoint is licensed under Apache 2.0. See the model card and Apache-2.0.txt. Local inference was tested with Python 3.13, NumPy, PyTorch 2.14.0+cpu and Transformers 5.17.0. The server binds only to 127.0.0.1. It uses the default Hugging Face cache or an explicit snapshot folder via --model. It does not download a checkpoint.

```sh
python -B analysis/serve_v5.py --check
python -B analysis/serve_v5.py
```

Open http://127.0.0.1:8766/ locally. Stop the service with Ctrl+C. For a standalone extraction, place study_v5.pdf and results.zip next to the regenerated index.html if you also want the local download links. The main site needs neither a key nor a local server.

The published browser model is a constrained decoder for evidence identifiers. Text retrieval first selects four topic labels. The model predicts one of 25 codes, combined with lexical scores. Unclear questions may show choices. Source passages are read from analysis/answers_v5.txt. Only the selected passage is displayed. The browser model trained with 240,220 parameters and uses 129,529 after output pruning. It does not generate free-text medical advice. A separately authored AI question set gave 36/50 top topics on the original routing test. The first-pass outcomes, later safety fixes and regression results are all retained. Clinical users have not validated this interface.

### Optional analysis rebuilds

Read results/v5/*plan.md and *methods.md for the estimands and limitations. Use a separate working copy when regenerating outputs. Numerical comparisons used SciPy 1.15.3 and scikit-learn 1.7.1 in addition to the libraries above. Matplotlib 3.10.3, ReportLab, PyMuPDF and installed Arial/Georgia fonts are needed for the figures and PDF build.

1. For the external data, use analysis/new_v5_fetch.py with requests and PyMuPDF, followed by new_v5.py, new_v5_dose.py and new_v5_figure.py. The archive includes historical GEO search snapshots and the data manifest with file hashes. Source availability can change. For a numerical check start from the archived expression tables instead.
2. Run stats_v5.py, stats_v5_figure.py, challenge_v5.py and paircheck_v5.py. The challenge compares 13 exploratory effects using paper and origin blocks. Its 13 tests are a separate family from the 108 extension tests. The external frozen-model follow-up compares three outcomes separately. Neither was designed before the first extension summary.
3. For primary PDX reconstruction get the GSE280266 count archive and HGNC mapping described in REPRODUCE.md. Check their hashes before fitting. Run four_v5.py, four_v5_distance.py, budget_v5.py and freeze_v5.py. The freeze step produces research recipes for a future evaluation. Use assay_v5.py to list required genes or supply a research CSV with nonnegative log2(1+CPM) inputs and an optional rule count of 10 or 12. The assay has no clinical interpretation. Run extra_v5.py on restored raw matrices and the HGNC file to reproduce the fixed 13-gene follow-up.
4. Run guard_v5.py, guard_v5_figure.py, ensemble_v5.py and compact_v5.py to reproduce measurement sensitivity using saved predictions and models. The original CUDA stream and its CPU checks are archived in version 4. The version 5 NumPy replays reuse exactly these draws.
5. Run chat_check_v5.py with Node.js available to check JavaScript outputs against the saved PyTorch logits. The --full option requires the local Qwen snapshot. For retraining use rag_v5.py and rag_refined_v5.py under Python 3.13 with the cached checkpoint, then mini_v5.py under Python 3.10 with PyTorch. The supplementary chat_first_pass.csv contains the record before the safety routing revision.
6. Rebuild the site with site_v5.py. Run report_v5.py for the manuscript. Previous versions and original submissions were kept separate. Do not treat public research identifiers as requests for patient information.

### Evidence sources

The manuscript links the primary studies. GEO sources include [the PDX experiment](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE280266), [the colorectal dose series](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE210540) and [the separately analyzed technical RNA replicates](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE138942). The patient handout links to the [National Cancer Institute guide to biomarker testing](https://www.cancer.gov/about-cancer/treatment/types/biomarker-testing-cancer-treatment). Full study-by-study results include null and negative comparisons.
