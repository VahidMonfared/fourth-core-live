# Fourth Core in three minutes

[Agent](https://vahidmonfared.github.io/fourth-core-live/#question) · [Local files](https://vahidmonfared.github.io/fourth-core-live/files.html) · [Benchmarks](https://vahidmonfared.github.io/fourth-core-live/bench.html) · [Spatial validation](https://vahidmonfared.github.io/fourth-core-live/validation.html)

## Start with a falsifiable question

If two cell types tend to be near each other in three small samples from one tumor, does the pattern repeat in the fourth? Could the apparent relationship just reflect shared tissue structure? We use public two-dimensional cell positions and annotations. Proximity cannot establish communication, biological causality or treatment benefit.

Open **Run P18**. The question and answer appear under the box. The agent selects B and CD8 cells and reserves 35_A. The field-wide comparison gives positive, negative and positive directions for the three visible areas. Preserving the cell counts in 16 tiles changes two signs. The agent defers a claim. Try typing “تعداد ارتباط‌های مشاهده شده و مورد انتظار را در هر ناحیه بده” and click the arrow. The first visible area has 91 observed links against 59.44 expected. With **Preview tool** enabled, inspect the proposed action before choosing **Run this request**.

For a direct example, select **CD8 T cells and tumor** and check P01. The procedure needs the three signs to agree, at least five expected links in every field and majority support at two other neighborhood sizes. Reviewers can inspect coordinates, reject or approve. Use **Verify from cell coordinates**, inspect the draft, tick the authorization only after review and choose **Confirm & check**. The released report records agreement, a contradiction, deferral or insufficient evidence. This is a browser demonstration, without a verified clinical signatory.

## Explain the numbers

For two distinct types A and B, count directed edges of the selected pair in either order on the ten-nearest-neighbor graph. With n cells and counts a and b, the random-label expectation is 10 × 2ab / (n − 1). For identical types it is 10 × a(a − 1) / (n − 1). Compare O with E using log₂[(O + 0.5) / (E + 0.5)]. Positive means more neighboring pairs than the reference. A second reference preserves counts in each tile and considers both within-tile and cross-tile edges.

Open **Local files**. On the public demonstration map, B and CD8 have 318 links versus 175.61 expected globally and 289.80 expected locally. The excess shrinks from 142.39 to 28.20 links. This is a concrete reason to check the background. You can instead open a small public CSV, TSV, TXT, MD, PNG or JPEG. The file workspace has no model or network calls. Image tools describe pixels. They cannot identify tissue cell types from a photograph. The [file guide](v6_files.md) documents the limits.

## Two live sensitivity checks

1. In the P18 answer, expand **Why this tool?**. Omit “local” to see the proposed action change. This only reruns the text planner. The [word deletion audit](v8_words.md) found six cases where a single deletion could change the predicted class and ten where it could change the action.
2. In **Local check**, load **CD4 × Tumor** and move the tile boundaries. Five of fifteen shifts reverse the initial local sign in this illustrative field. For the [two-study analysis](v8_offsets.md), changing the grid removed 200 of 258 apparent reversals at least once in colorectal tissue and 8 of 22 in breast tissue. The observed contacts stayed fixed.

## What the browser runs

A compact trained text classifier and explicit checks choose among registered operations. The tools compute the values and retain a review trail. Use **Edit question** to revise a request. **More tools and examples** includes the SHAP review team, a compact tree and a neuron ablation. **Search evidence** retrieves an excerpt from a curated library. Starting a query with “Search:” forces this read-only mode. The optional SmolLM2 download runs locally and selects one additional check. If model loading fails, the verified primary result remains available. A separate local Python service exposes API and MCP tools. The public page does not require a server-side LLM, MCP server or API key.

The library preserves earlier measurements and shows a separately sourced follow-up for GPU energy, routing and reading. When presenting, use the figures for the experiment you name. On **Benchmarks → Paper reading**, compare the fitted classifier with **Selective escalation**. The [selection protocol](v7_reading_plan.md) separates the 500 development items from all 500 scored items. The [reading report](v7_reading.md) records results at full coverage.

## What to tell an engineering interviewer

On 300 authored bilingual requests the learned tool proposal matched 291 labels. The complete controller succeeded 279 times. After scoring we found 18 of the 21 errors among just 24 requests where the model and action differed. In the mixed safety test they agreed on 16 of the 17 failed refusals. That is why explicitly approving important actions matters.

On a different workload of 88 structured requests, validating and reusing Qwen 3B proposals reduced calls from 152 to 10 and median GPU energy from 0.3561 to 0.0337 Wh. Direct policy used no proposals and finished faster. We would choose direct policy for these fixed decisions. The [retry experiment](v8_journal.md) tests how to recover after an interrupted confirmation. It is a local prototype.

## Evidence and boundaries

[Routing evidence](v8_route.md) · [Three controller families](v6_gpu.md) · [Reading 500 abstracts](v6_gpu_pqa.md) · [Published comparisons](v6_global.md) · [Cell atlas source](https://doi.org/10.17632/mpjzbtfgfr.1)

Only use public research examples. Static assets can be read outside this user interface. A controlled deployment needs authenticated users, scoped authorization enforced by the service, protected storage, audit retention and independent prospective expert evaluation. We have no access to any hospital system. No result establishes clinical utility or world leadership.
