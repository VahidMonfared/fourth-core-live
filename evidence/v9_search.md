# Bilingual retrieval on the user's device

**The first result matched its assigned evidence card on 63 of 64 separately authored questions. The other target ranked second.** The browser searched 32 known cards. Both languages had one question per card. The test asks whether a reader can find the right passage in this small collection. It cannot measure the accuracy of an agent's entire answer, its rate of fabricated claims, or its suitability for patient care.

## Two demonstrations

* `Search: What happens if a receipt gets lost after commit?` opens the [receipt and retry experiment](v8_journal.md). A retry after commit reused the recorded result. A crash before commit required another read.
* `جستجو: تغییر مرز شبکه چه اثری داشت؟` retrieves the [grid placement experiment](v8_offsets.md). The contacts stayed fixed while changing grid positions could reverse the local score.

Open the first card and follow its source. The bilingual component ranks English study notes. It displays up to three passages verbatim from the local index. A result's score is a retrieval score. It has no interpretation as the probability that a conclusion is true.

## What drove the gain?

The column headed MRR@3 averages a score of 1 for first, 1/2 for second, 1/3 for third and zero otherwise. A missing result counts as a miss. All rows use the same cards, target labels, normalizer and input checks.

| Retrieval method | English first / 32 | Persian first / 32 | First / 64 | Top three / 64 | MRR@3 |
|---|---:|---:|---:|---:|---:|
| BM25 on the card title, text and original bilingual terms | 28 | 24 | 52 | 60 | 0.870 |
| BM25 plus curated aliases | 30 | 30 | 60 | 63 | 0.961 |
| BM25 plus aliases and training questions | 32 | 30 | 62 | 64 | 0.982 |
| Learned embedding alone | 32 | 30 | 62 | 64 | 0.984 |
| **Browser hybrid** | **32** | **31** | **63** | **64** | **0.992** |

Compared with the first row, the hybrid fixed 11 top results and lost none, an increase of 17.2 percentage points. The strongest lexical control already reached 62/64. The hybrid recovered two of its misses and introduced one, a net gain of one question. In the Persian privacy case, the hybrid returned the file-upload card first and the requested privacy card second. Both point to the file page. The scorer still counts this as a top-one miss. These data favor a strong lexical baseline before attributing gains to the embedding.

We swapped both answers for a given card together in a two-sided exact paired randomization test on first-place hits. The exploratory, unadjusted p-values for the hybrid against the first four rows were 0.00098, 0.25, 1 and 1. There is little evidence to distinguish the three strongest methods here. These tests condition on 32 known topics and assume exchangeability within each topic under the null. They cannot establish performance on new studies.

## What runs in the browser

The original 22 evidence cards are preserved. Ten more cover the grid experiment, word deletion, retry semantics, V8 task execution, compression, mixed requests, local GPU measurements and three V7 paper-reading policies. The builder checks quoted anchors in the archived local sources. Those checks can detect source drift. Scientific interpretation still depends on the underlying reports.

1. Normalize English and Persian characters, digits and common suffixes. Extract words and character trigrams, with boundaries at the beginning and end of each word. Each block uses log term frequency and smoothed inverse card frequency. Normalize the blocks separately and scale words by 1.3 and trigrams by 0.55.
2. Train a single shared linear encoder for questions and cards with 5,618 input features and 32 output coordinates. Supervision consists of card contents, curated cue words and eight authored paraphrases per card, four per language. A ridge fit with penalty 3 initializes the weights toward centered card indicators. For 35 full-batch updates, minimize a cosine softmax objective at temperature 0.18 with triple weight on the strongest incorrect card. Both the question and card representations receive gradients. A small penalty pulls the weights toward initialization.
3. Round the 179,776 coefficients to signed eight-bit values using one global scale. Precompute 32 normalized card vectors with those weights. The coefficient array takes 179,776 bytes, versus 719,104 at float32. The full JSON index, including summaries, vocabulary, aliases and base64 data, is 389,128 bytes before transport encoding. The quantized and unquantized dense top choices agreed on 1,778 of 1,873 fitting rows, which include ambiguous single words. This is a compression check on training data.
4. For each question, compute the cosine similarity to every card and two BM25 score vectors. BM25 uses k₁ = 1.2 and b = 0.75. Normalize each lexical score vector to unit length. The final score for a card is **0.55 × cosine + 0.45 × (0.45 × original BM25 + 0.55 × alias BM25)**. Return positive scores only. Suppress the whole result list when the top score falls below 0.24 or there is no recognized non-generic word. The gate applies to the hybrid. Simple input checks also reject certain identifiers, links and requests for personal treatment.

The index loads on demand. The browser computes all scores locally and requests no inference service. Opening a citation can navigate to an external site. No language model writes passage text. The results supplement the original library response. Retrieval has no authority to approve a human review, reveal a held-out measurement, or select a treatment.

## Reproducibility and limits

The fitting questions and cue list were developed together. Four folds withheld one English and one Persian question per card while keeping the shared cues. Top-one counts on these **development checks** were 184, 227, 216, 210 and 222 out of 256 in the table's order. Alias BM25 led these checks. The checks guided development and carry no independent evaluation claim.

A separate author prepared the 64-question panel. Before grading, the evaluation runner recorded SHA-256 hashes of the panel, training materials, ranking code, model and scoring plan. A subprocess received only the question strings on standard input. The grader used the labels separately. No test prompt exactly matched a training prompt after case and space normalization or after tokenization. This check cannot exclude conceptual similarity. The script confirmed that the displayed text, title and links of 192 returned results matched the index. It did not independently fact-check the passages.

Each topic is familiar by construction. The panel includes only in-scope questions with one intended card. It tests neither real clinicians nor out-of-scope rejection. The next evaluation should reserve new topics, include questions with no adequate source and ask independent reviewers to mark all acceptable passages.

In the source checkout with Python, NumPy, SciPy and Node 22 available, run the following commands.

```sh
python -B scripts/v9_search.py --check
node tests/v9_search.js
```

The first command rebuilds on CPU and compares the exported bytes on the reference software stack. Different numerical libraries may vary at rounding boundaries. The second verifies the frozen hashes and reproduces the aggregate metrics. The original run wrote the lock with `--lock` and graded with `--save`. Both modes require a new output file. The archived outputs are `results/v9_search_lock.json`, `results/v9_search_fit.json` and `results/v9_search.json`. The model SHA-256 is `6b129c9db9feee6675f1501436d9c376418445b68aa2619d8f405838a606300d`.
