# Local file workspace

Open Local files in a current desktop browser. The entire workspace consists of `files.html`, `files.css` and `files.js`. Keep the three together. Open the local HTML file directly for a disconnected session. Opening the hosted version downloads these page assets first.

The page starts with a public example. Choose **Open a file** or drop one file into the marked area. A new selection clears the previous workspace. The menus control the calculation. Exact type or column names in a question can change the selection. Confirm the resulting labels before using a number. English and Persian keywords select a small set of calculations. Text matching works in the language of the source. No language model or paid API is used.

## A two-minute demonstration

1. Select **Cell map**. Field 1_A contains 1,107 cells. Select B and CD8 and ten neighbors. The page counts 318 directed links with 175.61 expected under field-wide label shuffling.
2. Choose **Local check** or type «زمینه محلی را مقایسه کن». The local expectation is 289.80. The log₂ score moves from +0.855 to +0.134. Choose a grid placement to move the boundaries over the same field. All 16 B × CD8 scores stay positive. The **CD4 × Tumor** shortcut demonstrates a less stable pair. Five of the 15 shifts reverse the unshifted local sign. We selected this second pair after inspecting the example to illustrate sensitivity.
3. Choose **Table** to see counts and mean coordinates for the seven grouped labels. Try the same column on both axes for a histogram. A mean across rows of this example weights the seven groups equally.
4. Open **Note**, search for “background” and click the cited line to inspect its context. Try «خط ۵» for a direct jump. The note is an authored description of the public example.
5. Open **Image**. The page draws the example coordinates, encodes the drawing as a PNG in memory, then measures the decoded pixels. Colors and edges are plotting choices. This is a software demonstration without tissue image interpretation.
6. Choose **Clear workspace**. The current question, excerpts, selectors, pixels and summary disappear.

## Supported files

| Input | Requirements | Calculations |
|---|---|---|
| Spatial CSV or TSV | One field. Columns `x,y,type` in equal distance units. 2 to 5,000 cells and at most 64 types. | Directed nearest-neighbor counts, global and local expectations, scores across neighborhood sizes, type counts and exploratory ranking |
| Numeric CSV or TSV | Header, consistent separator and at least one numeric column | Mean, median, range, sample standard deviation, missing values, Pearson correlation, histogram or scatterplot |
| TXT or MD | UTF-8, up to 20,000 lines, individual lines up to 65,536 characters | Ranked excerpts, counts, direct line navigation |
| PNG, JPG or JPEG | Static raster, at most 6 MiB, 4,096 pixels per side and 4,000,000 pixels total | Decoded dimensions, brightness histogram, channel means and brightness standard deviation |

UTF-8 tables and notes are limited to 2 MiB. A table can contain at most 100 columns, 50,000 data rows and 250,000 total fields including its header. A field can contain at most 65,536 characters. CSV supports commas, semicolons and tabs. Use double quotes around embedded separators or newlines and double embedded quotes. TSV uses tabs. Numeric fields accept decimal points, a leading sign, scientific notation and Persian or Arabic digits. For numerical stability nonzero magnitudes must be between 10⁻¹⁰⁰ and 10¹⁰⁰. Cells require finite x and y coordinates in [−10⁹, 10⁹]. Spaces at field boundaries are trimmed. Empty fields, NA, N/A, NaN and null are missing. In ordinary tables, any nonmissing nonnumeric value excludes that entire column. The page never evaluates spreadsheet formulas.

Spatial columns also accept common forms such as `x_centroid,y_centroid,cell_type`. Repeated positions remain distinct cells. Several common region identifier headers trigger a mixed-field check, but identifiers are not required. The user must supply a single spatial field with compatible coordinates. Do not concatenate separate tissue cores. Spatial scores are descriptive. The page does not run a classifier, hide a fourth region or issue a recommendation.

## Methods

For each cell, an exact 2D k-d tree finds the nearest other cells using squared Euclidean distance. Ties follow original CSV record order. Choices are 5, 10 and 20 neighbors, capped at the number of other cells. Each directed link counts once. Mixed-type pairs combine both orientations. For n cells and counts a and b, the field-wide expected count is 2kab/(n−1) for mixed types and ka(a−1)/(n−1) for a repeated type.

The local background divides each coordinate range into four parts per axis. Integer positions use the inclusive span max−min+1 to match the project reference. Fractional positions use max−min with the maximum included in the last tile. For each directed tile pair, multiply its observed edge count by the probability of the requested label pair, given the tile counts. Sampling within a tile is without replacement. The score is log₂((observed+0.5)/(expected+0.5)). A support warning appears below five expected links. The exploratory ranking sorts up to five pairs by absolute global score after this cutoff. The ranking includes within-type pairs. No multiple-testing procedure or inference on independent biological replicates is implied.

Numeric summaries use available rows. Correlation uses complete pairs and is undefined if either variable is constant. The 24-bin histogram includes the maximum in the final bin. For notes, BM25 ranks individual lines using k₁ = 1.2 and b = 0.75. The first 12 distinct retained query words are matched after case and digit normalization, with a short English and Persian stop list. Up to three excerpts of 280 source characters each link to the original line number. Shared words alone cannot establish entailment. Files are treated as data even when their text contains commands.

For images, the page checks header dimensions before browser decoding. Fully transparent pixels are excluded and other pixels have equal weight. Brightness is round(0.299R + 0.587G + 0.114B) on the decoded 8-bit channels. Reported contrast is the population standard deviation of brightness. Browser color management or drawing differences can change the pixel summaries. The page provides no pathology interpretation, OCR, segmentation or clinical assessment.

## Does the grid origin change the direction?

**Local check** opens a 4 × 4 control. Each button represents one placement of the entire grid. X varies across columns and Y down rows in steps of one quarter of a tile. Use a pointer or the arrow keys to inspect the selected placement. Home returns to the original grid. The map redraws its boundaries while preserving the points and links. The original answer and the main scores remain tied to the unshifted grid.

For each axis, let u be the coordinate minus the minimum, divided by the span defined above. The bin is floor(4u + d), where d is 0, ¼, ½ or ¾. A positive offset slides boundaries left or up. For fractional coordinates, a point exactly at the upper endpoint stays in the last bin when d is zero. A constant axis occupies one bin. Edge tiles are clipped, so a shifted axis can contain five partial or full bins. Opposite edges never join. The shape of the 16-button selector is independent of the number of occupied tiles in a particular placement.

The analysis reuses the fixed neighbor list. Each placement updates type counts and counts of directed links between at most 25 × 25 tile pairs. Runtime after building the graph scales with 16 × (n × k + 625). Choosing a previously calculated placement redraws the map and selects its stored expectation. No neighbor search or new inference runs on a button press.

Two comparisons use different denominators. **Reversals from the original** count strict opposite signs among the 15 shifted scores compared with the unshifted local score. **Opposite to global** counts strict reversals against the field-wide score among all 16 placements. Absolute observed-minus-expected differences of at most 10⁻⁸ links count as ties. A tied reference has no direction. A dashed choice flags a local expectation below five links. A separate warning appears if either the global or any local expectation is below five. All placements stay visible, including low-support results. The bars share a symmetric scale within the current pair and neighborhood size.

On the public 1_A field at k = 10, B × CD8 ranges from +0.070 to +0.166 and CD4 × Tumor ranges from −0.064 to +0.137. The latter has 11 of 16 local signs opposite to the global score. This analysis examines background sensitivity. The 16 placements reuse the same observations and supply neither independent replications nor a significance test. Proximity alone cannot establish cell communication.

## Privacy limits

Use authorized public or de-identified files only. **Never open protected health information.** Some common identifying column headers trigger rejection. This limited check cannot establish de-identification. Review text, labels, filenames, raster content and metadata independently before use.

The page uses a restrictive content security policy. It disables outgoing connections, form submissions, external images, plug-ins, workers and frames. It loads its own local JavaScript and stylesheet. It reads one file into memory and inserts text through DOM text nodes. It has no analytics, local database, file export, history, external assistant or automatic remote action. Clear and page-hide operations remove active references, and late asynchronous responses cannot overwrite newer input. Browser extensions, operating-system storage, the initial hosting request and secure memory erasure are outside this boundary. Following navigation links opens separate application pages.

## Reproduction and scope

From the repository root, run `node tests/v6_files.js` with Node 22. An optional argument names a separate assembled site directory. The checks use the archived project atlas and core measurements. They verify real field extraction, parser behavior, missingness, tied neighbors, Persian and English questions, refusal examples, text citations, image header and pixel primitives, static privacy constraints and simulated interactions including delayed file reads. Browser layout and native image decoding require separate browser QA.

The offline replay covers **140 known fields and 251,028 cells**. Among 2,940 field/pair records, 2,869 have both required types available in the local selector. All 2,869 observed counts agreed exactly. The maximum absolute difference in local expected counts was 3.64 × 10⁻¹². Global, local, five- and twenty-neighbor scores passed the 10⁻⁸ absolute tolerance. The remaining 71 records involve absent types and have zero observed and expected links. This is parity with an existing implementation on previously analyzed data. It supplies no evidence for unseen cohorts or general question-answering accuracy.

The same test compares all 48 local expectations and signed scores on the three visible P18 B × CD8 fields against the separately computed `results/v8_offsets.json` values within 10⁻⁸. It also enumerates label assignments for a small fractional-coordinate test, checks ties and repeated coordinates, verifies keyboard controls and confirms that clearing removes the selected origin. The interactive page never loads this reference file.

The embedded example adapts [Schürch et al., Mendeley Data v1](https://doi.org/10.17632/mpjzbtfgfr.1) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It contains one field’s coordinates and grouped labels in retained author order after removing debris. The numeric table, note and drawing are derived illustrations. No unpublished file content is distributed.
