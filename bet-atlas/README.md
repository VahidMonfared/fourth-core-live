# BET Atlas · One reference, two genes

**Can a control from the same cell line make a BET inhibitor fingerprint transferable?**

[Open the interactive study](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/) · [Research report](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/study.pdf) · [Tables and code](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/results.zip)

Vahid Monfared · Exploratory reanalysis of six public preclinical expression studies. This tool identifies treatment assignment in research profiles. It cannot recommend therapy or predict an individual patient's response.

## Try the experiment

1. In [Transfer](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/#transfer), reserve one known vehicle sample and test the other three. In RKO, both controls exceed the original fixed cutoff. Compare the result after subtracting a matched control.
2. In [SHAP](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/#shap), compare the forest error in B8131 with the student error in C0999. The same number of correct decisions can hide different errors and gene contributions.
3. In [Neural lab](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/#neural), turn off H8 and restore it. These interventions concern one fitted function.
4. In [Edge AI](https://vahidmonfared.github.io/fourth-core-live/bet-atlas/#edge), replay 68 public profiles with signed 8-bit weights. The page emulates the arithmetic and checks the decision locally. No device speedup is claimed.

All inference runs locally. The assistant routes supported English and Persian questions to fixed evidence. It has no language-model dependency. Save index.html for offline exploration. External links, the paper and the archive require network access unless downloaded separately.

## What changed with a reference?

The two-gene score is log-expression of HEXIM1 minus log-expression of METTL18. The single-profile rule calls exposure above 0.26197. With a matched reference, the rule calls exposure when the score exceeds the reference by 1.21738. Both cutoffs come from the PDX training profiles. The matched rule requires extra information and excludes the reference profile from testing.

| Evaluation | Profiles | Raw line-balanced accuracy | Matched | Matched HEXIM1 alone |
|---|---:|---:|---:|---:|
| Earlier external studies, 12 lines | 96 | 60.59% | 89.84% | 89.06% |
| Additional CRC studies, three recurring lines | 16 | 75.00% | 100.00% | 95.83% |
| Primary colon epithelium, separate | 4 | 50.00% | 100.00% | 100.00% |

The earlier sample includes nine colorectal lines and three other lines. Each matched estimate rotates known no-BET profiles, averages within contrasts and gives each cell line equal weight. Comparing the pair to its own fixed cutoff gave P = 0.00293 by line, Holm-adjusted P = 0.756 over 261 comparisons, and P = 0.25 by study. The paired comparison to HEXIM1 alone gave P = 0.75. The added CRC experiments gave P = 0.50 by line against the fixed cutoff. These results do not establish superiority or tumor selectivity.

**Exploratory control swaps.** In the earlier multi-line monotherapy experiments, we reserved one control per line and reassigned the controls within each study. The first and second reserve choices yielded 72 and 928 of 86,400 assignments tying or exceeding correct matching. The two added experiments yielded 2 of 4 for both reserves. These are post hoc alignment diagnostics. They answer a different question from the 261 model comparisons. The direct rotation analysis also reuses controls across lines, so its line tests are descriptive.

## Reproduce the results

Download [replay_v3.py](replay_v3.py) and [results.zip](results.zip) to the same folder. Run `python replay_v3.py results.zip` with Python 3.8 or newer. The standard-library script checks saved predictions, sign-flip tests, SHAP addition, control permutations and the six-line JQ1 analysis. It does not train the historical forest. For the full compact comparison, extract the archive and run the commands in REPRODUCE.md. The archive contains code, public-study derivatives and model parameters. Raw expression archives and private materials are excluded.

### Source studies

* [GSE280266](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE280266) contributed 48 xenograft profiles. The original four genes were selected in these models. Internal scores are optimistic even with model-level holdouts.
* [GSE112282](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE112282), [GSE118548](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE118548) and [GSE73318](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE73318) contributed 96 external profiles. [Separate three-day JQ1 EC50 values](https://www.jci.org/articles/view/83265/sd/4) link only by cell line.
* [GSE95513](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE95513) and [GSE255300](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE255300) contributed 16 additional cancer profiles plus four epithelial profiles. We excluded 12 organoid profiles because six treatment labels conflict with filenames.

## راهنمای فارسی

در بخش Transfer یکی از دو نمونهٔ کنترل را انتخاب کنید و تصمیم مدل را برای سه نمونهٔ دیگر ببینید. بخش SHAP سهم ژن‌ها را برای هر نمونه نشان می‌دهد. در Neural lab نورون H8 را خاموش کنید و تغییر تصمیم‌ها را ببینید. بخش Edge AI اجرای محلی مدل با وزن‌های ۸ بیتی را بازسازی می‌کند.

این تحلیل روی نمونه‌های پیش‌بالینی انجام شده است. تشخیص اینکه کدام نمونه در معرض دارو بوده با پیش‌بینی سود درمان برای بیمار فرق دارد. در مطالعات افزوده‌شده فقط سه ردهٔ سرطانی متمایز وجود دارد. برای ارزیابی کاربرد بالینی به داده‌های مستقل با پیامد واقعی درمان نیاز داریم.

