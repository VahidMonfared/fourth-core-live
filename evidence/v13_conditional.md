# Does the target answer change across conditions?

[PubMedQA Appendix C](https://aclanthology.org/D19-1259.pdf#page=11) describes “maybe” for different answers under different conditions or across interventions. This probe asks a different question from ordinary yes/no reading. **Do the supplied results support both answers to the same target under different conditions?** Its three scores measure a model's response to this new question. Their relationship to the original labels must be tested separately.

## Fixed prompt and semantics

The existing reader places the original question and the supplied abstract fragments in its state. Preserve that state exactly, including case, numbers, punctuation and fragment order. V12 joins fragments with a space and omits headings. Change only the top-level question and three option descriptions. The prompt contains no identifier, target, withheld conclusion, examples, generated rationale, outside evidence or previous model vote.

> Based only on the supplied results, does the answer to the target research question differ by subgroup, condition, intervention, time or endpoint? Consider only comparisons that directly answer the target. Ignore unrelated secondary findings.

| Position | Internal key | Returned feature | Interpretation |
|---|---|---|---|
| A | yes | mixed | A relevant comparison supports yes and another supports no. |
| B | no | consistent | One overall answer, including a consistent null finding or a single clear result. |
| C | maybe | insufficient | The evidence does not establish whether the answer differs across conditions. |

Do not map column C to a PubMedQA “maybe”. For example, if a toy study reports higher scores for one group and lower scores for another on the same comparison, that illustrates A. Consistently unchanged scores illustrate B. Missing scores illustrate C. These examples are explanatory and do not enter the task prompt.

Use the frozen V12 BioDecision Q6_K model with a single ABC presentation, greedy one-token output and unchanged seed. The probe reuses the V12 parser. For A, B and C, read the first-token log probabilities from the top 20. Assign absent letters the smallest returned log probability minus two. Divide by 1.06402833182081 and apply softmax, then independently recalculate the projection from the stored letter scores and floor. That temperature belongs to the earlier task. The new outputs are normalized features without a calibration claim. Report missing letters and invalid emitted tokens without dropping any row. No fine-tuning, feedback, answer lookup or retrieval is performed. A single presentation remains vulnerable to position and wording effects.

## Checks and execution

The CLI processes all 500 masked V9 development rows, then all 500 masked test rows. It verifies file hashes, field allowlists, unchanged state text, prompt hashes, label order and instrument versions. The test receipt also pins the completed development receipt. The machine must be on AC power. Run only after other GPU jobs have finished.

Use the existing isolated Ollama process on loopback with cloud use disabled and the local weights pinned by SHA-256. Set `LLAMA_ARG_CACHE_RAM=0` in the child environment. The Python process denies non-loopback connections, reference data and unrelated result files. It saves ten calls per checkpoint under `.runtime/v13/conditional/`. A SHA-256 chain covers the ordered batches and their prompt digests. This detects changes against saved receipts and does not authenticate a signer. Rerun the same command after an interruption to verify and reuse completed batches. The existing thermal guard can pause or stop the worker. Incomplete batches are never graded.

~~~powershell
python -B scripts/v13_conditional.py selftest
python -B scripts/v13_conditional.py run
python -B scripts/v13_conditional.py verify
~~~

Only `run` requests model inference. The synthetic warm-up is excluded. Progress shows completed item counts and cumulative batch time. Each split ends with the feature digest and a JSON summary of cost and diagnostic counts. Public files `results/v13_conditional_dev.json` and `results/v13_conditional_test.json` contain only aggregate measurements and identity information. Per-request data stay local. Verify requires the private checkpoints and original masked inputs. It performs no evaluation against reference labels.

In a Python process with `scripts` on the import path, use `import v13_conditional` and call `v13_conditional.read("dev")` or `v13_conditional.read("test")`. This validates the chain and returns a float64 NumPy array of shape (500, 3), in original split order, with columns mixed, consistent, insufficient. The API does not start the reader.

Request time and GPU-board energy use the original request function. Batch windows additionally include in-batch checks, cooling and host overhead. Startup, warm-up, pauses between batches, discarded attempts and checkpoint serialization are outside the windows. Board counters can include unrelated GPU work. They do not estimate total device energy.
