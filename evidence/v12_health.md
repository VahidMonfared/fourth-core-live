# HealthFC supplied-evidence stress test

Can a reader trained on scientific abstracts recognize when a medical fact check finds insufficient evidence? This is a three-way transfer test. [Vladika, Schneider and Matthes (LREC-COLING 2024)](https://aclanthology.org/2024.lrec-main.709/) describe 750 claims with medical-team judgments and human-selected evidence from the fact-check articles. The English version is translated from German. Translation and annotation can introduce errors.

## Scope and attribution

The [HealthFC release](https://github.com/jvladika/HealthFC/tree/9f31d765e5d4a99bd9fff667e82de503bc5684f5) identifies the dataset as Medizin-transparent, under [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode.en#s2a1). This evaluation is private noncommercial research. Keep the CSV, transformed inputs, labels, row-level results and excerpts outside the published project and website. Report only aggregate statistics.

Credit for article texts goes to the University for Continuing Education Krems (Danube University Krems) and the [Medizin-transparent](https://medizin-transparent.at/) authors Bernd Kerschner, Jana Meixner, Teresa König, Iris Hinneburg, Julia Harlfinger, Claudia Christof, Jörg Wipplinger, Iris Mair, Verena Ahne, Tanja Wolf, Björn Bernitt and Lilith Teusch.

## Frozen procedure

1. Check the pinned CSV SHA-256, column names and 750 records. A byte scanner handles CSV quoting and decodes only `en_claim` and `en_top_sentences` in staging. Keep the question with surrounding whitespace trimmed and the first 300 whitespace-delimited evidence words in source order. Use one `ABSTRACT` context for compatibility with the reader. This is selected article text. The title, explanation, verdict, authors, dates, URLs, language alternatives, reference codes and row numbers are excluded from the model input.
2. Sort by increasing SHA-256 of `FourthCore-184287/healthfc/` followed by the zero-based decimal record index after the header. Reject empty normalized fields, explicit answer/label/verdict tags and evidence that opens with a punctuated answer token. The marker check targets literal fields. A sentence can express the conclusion directly in natural language.
3. Exclude exact normalized question or evidence matches and any shared consecutive 12-word sequence against prior panels or previously accepted rows. Use Unicode NFKC, case folding and word runs. Sequences span question and evidence boundaries. Remove the fixed prompt prefix from the earlier SciFact and HealthVer claims. Compare both PQA-L halves, SciFact, HealthVer and all three BioASQ panels, 2,608 earlier rows. Record all check counts and the first rejection reason per row. This greedy screen can exclude common phrases. It cannot establish article disjointness, exclude paraphrases or determine pretraining exposure.
4. Pin the ordered inputs and aggregate selection metadata before inference. The scorer must verify the sealed prediction file against its input and count before requesting labels. The [release mapping](https://github.com/jvladika/HealthFC/tree/9f31d765e5d4a99bd9fff667e82de503bc5684f5#dataset-elements) gives supported (0) → yes, insufficient information (1) → maybe and refuted (2) → no. Preserve the original question polarity. The mapping approximates different annotation conventions. “Maybe” is a scored class. A referral for review earns no credit.

Report accuracy over every retained item, macro F1 across the three classes, class supports and per-class precision and recall alongside the majority baseline. Highlight the insufficient-information class separately. The paper's closest setting supplies manually chosen evidence (“oracle” sentences). Its training, validation and evaluation protocol differs from this screen. This exercise measures reading under a change of source and label mix. It cannot establish retrieval performance, new clinical evidence or superiority on PubMedQA.

## Reproduction

Use the previous blind inputs from V9, V11 and [the BioASQ replication](v11_repeat.md). In a private research copy, save the [original CSV](https://raw.githubusercontent.com/jvladika/HealthFC/9f31d765e5d4a99bd9fff667e82de503bc5684f5/Datensatz.csv) as `data/v12/health/Datensatz.csv`. Run these commands from the project root with Python 3.10.

~~~powershell
python -B scripts/v12_health.py stage
python -B scripts/v12_health.py verify
~~~

Both commands are blind. The reader receives `data/v12/inputs/health.json` and its SHA-256 in `results/v12_health_lock.json`. Only the separate grading process should import `gold()`. It rechecks the stage and the `n`, `input` and `predictions` fields of `results/v12_seal_health.json` against the private files, including `.runtime/v12/sealed_health.json`, then returns the ordered reference strings in memory.
