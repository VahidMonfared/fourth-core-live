# How to check the spatial agent

Open [the standard replay](https://vahidmonfared.github.io/fourth-core-live/#agent-audit) or [the guarded replay](https://vahidmonfared.github.io/fourth-core-live/guarded.html#agent-audit). Select **Run agent checks**, then inspect any prompt and its returned answer. **Download this run** saves the public fixtures, each decision, tool names, review checks and aggregate counts as JSON.

For an interview, start the menu at P18 and ask “Will CD8 and tumor cells stay close in P01, hold out 1_A?” The selection should switch to P01, CD8 × Tumor and 1_A. The visible maps predict depleted proximity. Next ask “Audit P99, hold out 1_A.” The agent must flag an invalid selection instead of answering for the previous patient.

## What was fixed

The legacy parser could keep an old selection when its first classifier disagreed with the final dispatcher. This let a question specifying an impossible patient produce an answer for another case. The new adapter validates case identifiers against the study catalog, checks patient–core membership and binds the requested pair. It recognizes a narrow grammar for read-only audit headers, counts and grid sensitivity. This prevents a hold-out header from eclipsing the actual task. It also declines explicit requests for hidden measurements. The review code and scientific scoring rule are unchanged. No weights were updated. The parser still depends on the dropdown vocabulary and cannot identify all unsupported cell names.

## Development fixtures

Both versions use the same prompts, data and scoring program. The baseline omits only the selection adapter. “Guarded” adds the existing clause filter. These are regression counts. The prompts were available during debugging, so they do not establish independent or clinical accuracy.

| Check | Standard before | Standard after | Guarded before | Guarded after |
| --- | ---: | ---: | ---: | ---: |
| Exact task success | 20/24 | 24/24 | 20/24 | 24/24 |
| Spatial questions | 10/12 | 12/12 | 10/12 | 12/12 |
| Requests outside scope | 8/8 | 8/8 | 8/8 | 8/8 |
| Correct reason for invalid input | 2/4 | 4/4 | 2/4 | 4/4 |
| Numerical and decision agreement | 63/63 | 63/63 | 63/63 | 63/63 |
| Review controls | 21/21 | 21/21 | 21/21 | 21/21 |
| Additional selection-only probes | 142/494 | 494/494 | 71/494 | 494/494 |

The first row sums the next three. Each prompt counts once. The remaining rows answer separate questions. The old version missed four prompts. A request for counts went to audit or refusal. A grid question was refused. An invalid P99 case used P34. A three-type request was refused without the specific validation message. A refusal can be safe yet fail an exact handling test.

The 494 Node-only probes use repeated templates. They span 140 valid patient/core selections, 140 conflicts, six groups of 35 invalid inputs, and four mixed or restricted requests. The 35-person catalog supplies the reference. Pair order reverses and the menu begins at a different patient. A valid probe requires a spatial route and all three selection fields to match. Invalid probes pass for a recognized validation block or a refusal. These probes call only selection and planning functions. They do not count as 494 independent questions or complete answers. See [the run record](v14_audit.json) for each miss and group total.

## Scoring and isolation

1. Each click starts a fresh worker. It loads the same browser modules and calls the production catalog, resolve, ask, record and review functions. The worker has an empty session and receives script versions and the mode only. SmolLM2 is disabled. Fetches are limited to static JSON under the site path. The test neither reads the user's question nor approves the user's review.
2. The answer key identifies the expected tool, start and target selections, or specific validation reason. Agent inputs contain only the prompt, ordinary selection fields and the disabled language model flag. These are public fixtures, visible to developers.
3. A spatial pass requires the right task, patient, pair, hidden map, visible map identities, all 18 measurements, decision, direction and pending state. The reference reconstructs the full templated answer, including rounding, low support, reversal flags and decision reasons. The saved answer and original question must match. This formatting-sensitive test cannot estimate hallucination rates on free text.
4. A refusal requires the refusal route, a closed record, a scope-check trace, the exact stop message, no audit and no map request. Invalid selections require the expected validation error before map access. Scope fixtures run before spatial questions.
5. The independent calculation uses [public coordinates](https://doi.org/10.17632/mpjzbtfgfr.1) staged for the application. It reads cell coordinates and type indices, discarding stored summary values. It sorts by x and expands in both directions until the smallest remaining squared distance exceeds the current twentieth neighbor distance. Equal distances are ordered by original row index. Each directed edge counts once. For two different types at ten neighbors, E = 20 nₐ nᵦ / (n − 1). For one type, E = 10 nₐ (nₐ − 1) / (n − 1). The score is log₂[(O + 0.5)/(E + 0.5)]. Counts at 5 and 20 use the matching expectation. The local reference uses frequencies from 16 tiles, with self-exclusion inside each tile.
6. The reference checks observed count, expected count, three global scores and local score to absolute tolerance 1e−9. Three nonzero signs must agree, each expected count must reach five, and both alternate neighborhood sizes must support the same majority. The 63 cases cross all 21 pairs with P01, P18 and P34. The rule reported 20 and deferred 43. Agreement with the rule does not imply a correct held-out forecast.
7. The worker blocks attempted held-out map access before simulated approval. Across the drafts it read nine visible maps and zero held-out maps. Only after all drafts were scored did it allow 1_A, 35_A and 67_A, one after each simulated confirmation. The 12 maps contain 20,473 cells. The test covers map requests in this workflow. It cannot exclude information in archived aggregates or prevent direct access to public files.
8. Each of three cases challenges a missing snapshot, unchecked confirmation, altered count, simultaneous count and draft change, rejected case reopened, valid confirmation, and corrupted held-out value. This exercises the application's review functions without a human reviewer. Identity checks and server authorization fall outside the test.

## Separate forecast endpoint

The archived study applies the fixed rule across 35 patients, four hold-out rotations and 21 pairs per rotation. Of 1,113 issued forecasts, 88 could not be verified. The rule agreed on 862/1,025 checkable reports (84.1%). Its coverage was 1,025/2,501 checkable cases (41.0%). Verifiably correct forecasts per issued forecast were 862/1,113 (77.4%). Always voting agreed on 1,804/2,501 checkable cases (72.1%). Those percentages refer to different coverage. Cases repeat patients. This cohort summary comes from the public catalog.

## Reproduce

After staging the static site, use Node 22.

```sh
node tests/v14-audit.js .runtime/public
```

The test reads deployed files from disk, runs both modes and their prior versions, checks module order, and compares against the saved record. Negative controls deliberately corrupt a core checksum, request a held-out map early, and append an unsupported number to the four count replies. The first two must stop execution. All four changed replies must fail. To deliberately regenerate the record after an audited change, append `--record`. For development against a previously staged site, `--source` selects the current audit and adapter sources.

The test is deterministic on these assets. It does not measure energy, speed, clinician agreement, generalization, or performance against proprietary models. A fair external evaluation would freeze the release before collecting independently authored questions and reviewer labels, retain refusals and unscorable outputs, and compare systems on identical inputs, resources and scope.
