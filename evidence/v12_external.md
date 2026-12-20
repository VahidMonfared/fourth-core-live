# Does a frozen binary threshold transfer to later BioASQ questions?

The [earlier study](v11_balance.md) chose a threshold for the “no” probability on BioASQ 11b. This follow-up tests that decision on later challenge years. Freeze the reader, prompts, aggregation and threshold before accessing any new references. Compare 0.16 with 0.50 on the same questions using p(no) / [p(yes) + p(no)]. At equality choose no. Report balanced accuracy, both classes’ recall and precision, macro F1, overall accuracy and paired gains and losses. Keep the three-output reader separate. No threshold is selected here.

## Evidence sources

[BioASQ](https://participants-area.bioasq.org/datasets/) lists the challenge releases. The official download links required sign-in, so we used two public conversions of the released data. The [corpus paper](https://doi.org/10.1038/s41597-023-02068-4) describes how BioASQ experts construct questions, answers and supporting snippets. Credit the BioASQ team and the [original release](https://doi.org/10.5281/zenodo.7655130) under its attribution terms. Keep question text, article identifiers and answers local.

* [JJBauer’s BioASQ 14b training conversion](https://huggingface.co/datasets/JJBauer/bioasq-14b) contains 1,541 yes/no records. The challenge-year field identifies 102 from challenge 12 and 82 from challenge 13. Earlier challenges are excluded. The 14b training snapshot incorporates prior challenge questions. This is not a 14b test result.
* The [13b golden-enriched conversion](https://huggingface.co/datasets/ssswwwxxx/bioasq-13b-golden) independently packages the 82 challenge-13 yes/no items. All 82 IDs, question texts and ordered snippets matched. The document lists differed on some records. The publication-exclusion check takes their union.
* The grade-only reader uses the 14b conversion for challenge 12 and the golden-enriched conversion for challenge 13. Both archives have pinned revisions and byte digests. These are mirrors of the same benchmark family. Previous model exposure remains possible.

## Separation of questions and answers

An initial projection reads only IDs, question types, questions, document lists, snippets and challenge metadata from the Parquet columns. It never deserializes exact or ideal answer columns. For the earlier 11b archive it decodes only IDs, questions, snippets and documents by indexed field offsets. PubMedQA contributes anonymous text from both blind halves and numeric article identifiers extracted without decoding answer fields. The projection is pinned before selection.

In a separate process the selection stage has access only to the projected file, protocol and code, and its own outputs. Candidate order follows the existing SHA-256 BioASQ priority. Preserve each original question. Normalize whitespace, remove identical snippets in original order, retain up to 300 words and use a single ABSTRACT field. Exclude empty cases and explicit answer markers. Use all linked publications, including those whose snippets fall outside the cap.

Screen against all 1,000 PQA-L items and all 4,719 questions of every type in the older 11b training archive. The projection verifies that it contains the earlier 180, 500 and 472 records. It also screens against the full pre-12 yes/no portion of the newer snapshot, including another 86 challenge-11 questions. Reject a shared PMID, normalized question, normalized context or twelve-word window against earlier data or an already retained question. Windows include the question–evidence boundary. Keep every survivor.

Only a separate scorer can request answers after checking the saved prediction digest, blind input digest, number of questions and selection lock. The CLI has no grading mode. This measures reading of expert-selected snippets, which can state conclusions directly. It does not evaluate retrieval, clinical decisions or an official challenge submission.

## Reproduction

Place the pinned [14b yes/no file](https://huggingface.co/datasets/JJBauer/bioasq-14b/resolve/451e95d26c5baadcb825dde145afb1f88c2d21b8/data/yesno-00000-of-00001.parquet) and [13b yes/no file](https://huggingface.co/datasets/ssswwwxxx/bioasq-13b-golden/resolve/b27b8b791b77d2f044d03beb200d8cfcc08677fc/data/yesno.parquet) in .runtime/v12/external as bioasq-14b.parquet and bioasq-13b.parquet. The initial projection requires PyArrow, the private earlier source files and the staged V9 and V11 inputs. Each command starts a new process.

~~~sh
python -B scripts/v12_external.py project
python -B scripts/v12_external.py stage
python -B scripts/v12_external.py verify
~~~

The public selection receipt is results/v12_external_lock.json. Its exclusion counts record the first reason each candidate failed. The internal selection order and the answer-free input file remain local.
