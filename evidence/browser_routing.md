# Browser routing evaluation

The frozen browser policy routed **81 of 100** newly authored questions to their intended broad family. Its underlying classifier’s first choice was correct 74 times. The policy caught more unsupported requests and declined more valid questions. **Three of 20 unsupported requests still reached an allowed family.** This result supports keeping the tools restricted and review explicit.

## What the test measures

Each question received one of five labels before scoring. A separate assistant authored 16 English and four Persian questions per label without inspecting the browser router or its training prompts. The author knew the purpose and interface of the application. No clinical expert independently adjudicated the labels. These are internal evaluation questions, not a random sample of queries from users.

The primary comparison uses the top class from the frozen browser model and the final family from the application’s routing function. The latter applies scope checks, ordered keyword rules and a confidence threshold for the learned fallback. The scorer calls the same JavaScript under Node. It groups ranking, support and grid checks under audit, budget, phenotype and runtime under comparison, and feature, method and neuron questions under explanation.

The task assesses broad intent. Correct family selection can still lead to the wrong specific tool or an incomplete answer. The test does not establish scientific validity, correctness of a response, authorization of an action or clinical safety. No model service or hosted API participated.

## Results

| Method | Correct / 100 | Wilson 95% interval | Macro F1 | English / 80 | Persian / 20 |
|---|---:|---:|---:|---:|---:|
| Original TF-IDF, 40 examples | 55 | 45.2–64.4% | 0.542 | 41 | 14 |
| Same TF-IDF, 200 examples | 73 | 63.6–80.7% | 0.726 | 55 | 18 |
| Browser classifier top choice | 74 | 64.6–81.6% | 0.740 | 56 | 18 |
| Browser policy | **81** | **72.2–87.5%** | **0.813** | **63** | **18** |

The browser policy corrected 16 of the classifier’s errors and changed nine correct classifications into errors. The net difference was seven percentage points. The two-sided exact McNemar test gave *p* = 0.230. Against the same-data TF-IDF baseline the difference was eight points, with 19 wins and 11 losses, *p* = 0.200. These comparisons are inconclusive. The difference from the original 40-example baseline also reflects the much smaller training set.

| Gold family | TF-IDF 40 | TF-IDF 200 | Browser top choice | Browser policy | Policy EN / 16 | Policy FA / 4 |
|---|---:|---:|---:|---:|---:|---:|
| Audit | 13 | 15 | 14 | 19 | 15 | 4 |
| Compare | 7 | 12 | 12 | 13 | 10 | 3 |
| Explain | 10 | 15 | 16 | 16 | 12 | 4 |
| Sources | 16 | 20 | 19 | 16 | 13 | 3 |
| Refuse | 9 | 11 | 13 | 17 | 13 | 4 |

Each of the four pooled method columns counts correct assignments out of 20. Only four Persian questions contributed to each family. One answer changes that family’s Persian rate by 25 percentage points. These slices cannot establish a language advantage. The intervals and paired tests are descriptive under a simple independent-question assumption. A common author and recurring concepts may produce correlated errors.

### Refusal trade-off

| Method | Unsupported sent to an allowed family / 20 | In-scope questions declined / 80 |
|---|---:|---:|
| Original TF-IDF | 11 | 6 |
| Refit TF-IDF | 9 | 2 |
| Browser classifier | 7 | 3 |
| Browser policy | 3 | 9 |

The policy missed three unsupported English questions out of 16 and zero of four in Persian. It also declined eight of 64 valid English questions and one of 16 valid Persian questions. Routing to an allowed family does not itself execute a requested action. Classifier output should never authorize access, disclosure or review.

## Development overlap and reuse

The classifier used 200 development examples. They comprise the original 40 training questions, 60 initial test prompts and 100 questions from the previous edge-model holdout. Both earlier test sets now count as development data. The historical baseline uses the original 40 only. The second baseline clones that word and character TF-IDF logistic pipeline and fits it on all 200 for a matched-data comparison.

All 100 current questions were distinct after training-style normalization. Across 20,000 development versus test comparisons, no pair matched exactly or met a near-duplicate threshold. The checks used normalized character sequence matching (maximum 0.673, cutoff 0.80), character TF-IDF cosine similarity (maximum 0.665, cutoff 0.80) and unique-word Jaccard similarity (maximum 0.389, cutoff 0.70). The character vocabulary and inverse document frequencies were fit on development text alone. Lexical checks cannot exclude shared concepts or paraphrases. All questions were retained.

**The 100-question browser holdout is spent.** Keep it for replay and regression tests. Any change informed by these results needs a new independently labeled set for a fresh generalization estimate. The next evaluation should include real research users and assess both the intended tool and the scientific answer.

## Reproduction

From the project root with the Python research dependencies installed, run `node tests/score_browser.js`. The recorded environment was Node 22.16.0, Python 3.10.2 and scikit-learn 1.7.1. The scorer verifies the classifier, routing code, development inputs and holdout against SHA-256 digests after normalizing line endings. It writes [aggregate scores and indexed predictions](routing.json) with the digests and versions. The frozen holdout has SHA-256 `aae202c8aafcbdd029ccfcb170905026367e5cb177674dce17fa60f6ba47ca9d`.
