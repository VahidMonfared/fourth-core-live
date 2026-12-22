# BET Atlas 4

[Open the interactive study](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/v4/) · [Four-page report](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/v4/results_v4.pdf) · [Tables, models and code](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/v4/results.zip) · [Previous release](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/)

Vahid Monfared · Exploratory reanalysis of preclinical RNA from nine public studies. The experimental endpoint is assigned BET inhibitor treatment. The project does not predict tumor shrinkage, patient outcomes or target binding.

## What changes when the model gets smaller?

On 48 RNA profiles from four patient-derived xenograft models, a 64-rule student using 57–58 genes reached R² 0.99430 against a 512-tree forest. All 48 student labels were correct. With four fixed genes, recalibrating the score improved pooled R² from 0.65416 to 0.78710 but removing one PDX from evaluation reversed the gain. The historical genes came from these models. There is no independent test of the student on new tumors.

The student’s score is the clipped sum of an intercept and learned weights for each satisfied gene threshold. The atlas lets readers inspect every held-out sample and subtract one active term. This is an arithmetic perturbation. It cannot establish a causal effect of manipulating a gene. The larger full additive approximation uses almost all of the teacher inputs. The compiled forest is an exact rewrite and must be excluded from comparisons of student performance.

## When does a matched reference help?

For each test profile subtract a matched no-BET control’s HEXIM1 minus METTL18 score from the corresponding test score. A value strictly above 0.6086918235208334 gives a positive call at g/2. At the original g the threshold is 1.2173836470416668. These log-scale thresholds come from PDX training data.

In the earlier 12 cancer lines the lower threshold moved balanced accuracy from 89.84% to 94.79% (paired P = 0.25 by line). Specificity dropped from 100% to 94.79%. Two pancreatic lines accounted for 94.7% of the gain. In nine colorectal lines, the change was +0.35 percentage points. No test survived Holm correction across 84 comparisons. The two thresholds and matched HEXIM1 alone tied at 100% across five lines in three further studies. One line had appeared before. There is no evidence for general superiority.

Sources include [GSE280266](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE280266), [GSE270887](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE270887), [GSE82329](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE82329) and [GSE294293](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE294293). The additional biological comparison uses the separate cell-line growth classifications in [Kurimchak et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4972668/). Data provenance and exclusions are recorded in the archive.

## Reproduce the main results

Extract results.zip in an empty directory. The archive includes the earlier release’s analysis inputs, version 4 tables, the two model files, figures and source code. Use the standard Python interpreter without optimization to run the integrity checks on a fresh extraction. No packages or network access are needed for this step.

```sh
python -B analysis/replay_v4.py
```

This replays five rule budgets, all 96 reference rotations in the new studies and both language model protocols from saved outputs. Model logits are archived. The language model weights are distributed separately by [Qwen](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct). The browser never contacts the language model.

For the extended audit and the HTML build, we used Python 3.10.2, NumPy 1.26.4, pandas 2.3.1, SciPy 1.15.3 and scikit-learn 1.7.1.

```sh
python -B analysis/verify_v4.py
python -B analysis/v4_eval.py
python -B analysis/site_v4.py
```

The broad audit recalculates fold scores, paired tests, reference sensitivity and prompt results. In fidelity_diagnostics.csv, r2_within compares unmodified prediction errors with variation around each treatment group’s teacher mean. The separate r2_centered column also centers predictions by treatment. Treatment labels are used for evaluation only. A sign-flip comparison across four overlapping training folds is descriptive.

## Measurement perturbations on a laptop GPU

The supplementary test evaluates five fixed models on matched noisy inputs. Use the browser to change the assumed noise level, or inspect results/v4/gpu_stress_profiles.csv. The four-gene and 64-rule models changed 0.77% and 3.10% of their calls at SD 0.10. At SD 0.50 the order reversed. These are hypothetical errors on the log2(1+CPM) scale. They do not estimate an actual sequencing error rate.

Run `python -B analysis/gpu_v4.py` on Windows with NumPy, an NVIDIA driver supporting compute capability 8.6 and the CUDA 12.2 toolkit. The script uses the CUDA driver and NVRTC directly. No training or model download is needed. The original run used an RTX 3060 Laptop GPU. The archive includes its verification summary and the simulation plan. The browser shows the saved simulation results without requiring a GPU.

## Optional rebuilds

Use an independent working copy for rebuilds because the scripts write new outputs. The archive includes all saved scores needed for offline verification. For primary-data forest training, obtain the two source files and check their hashes as described in REPRODUCE.md from version 3. HGNC releases can change. Run these scripts from the root of the extracted archive.

```sh
python -B analysis/teacher_v4.py
python -B analysis/scorecard_v4.py
python -B analysis/seeds_v4.py
python -B analysis/transfer_v4.py
python -B analysis/fresh_v4.py --fetch
```

The last step downloads the new public series with requests. See results/v4/fresh_sources.csv for file hashes. The teacher query mixtures are artificial training probes. The seed analysis reuses the same held-out profiles. Neither adds independent observations.

To rerun the optional offline language-model tests, use a local safetensors snapshot at revision 7ae557604adf67be50417f59c2c2f167def9a775. The recorded environment used Python 3.13, PyTorch 2.14.0+cpu and Transformers 5.17.0. Provide the local snapshot directory as the first positional argument to analysis/qwen_v4.py and analysis/fewshot_v4.py. Then rerun v4_eval.py and verify_v4.py. Both prompts force a choice between A and B. The four-example test was added after seeing the zero-example result. The two prompts per setting are sensitivity checks on the same 216 comparisons. Their performance does not measure other models or general clinical reasoning.

The figure scripts use Matplotlib 3.10.3. Run fig_teacher_v4.py and fig_transfer_v4.py before report_v4.py. PDF rendering additionally uses ReportLab, PyMuPDF and locally installed Arial and Georgia fonts on Windows. The HTML app can run directly from the downloaded index.html. Links to other pages and downloads assume the published directory layout.
