# A review receipt that survives a lost reply

A scientist confirms a draft. The check finishes, but the network drops the response. What should a retry do?

The existing loopback API stores each run in SQLite. It gives each new submission a fresh run ID and allows a pending run to be reviewed once. This standalone experiment asks an additional question. Can a caller retry a logical operation, retrieve its original receipt and avoid duplicating work even after a worker exits?

[Measured aggregate](v8_journal.json) · Experiment · Tests · [Public tissue source](https://doi.org/10.17632/mpjzbtfgfr.1)

## Matched workload

For each of the 35 public study donors, we chose one pair and one withheld core by cycling through the catalog in order. The test used the actual three-core reporting rule and checked the public file digests. Four threads with separate SQLite connections submitted each task at a barrier. Four more deliveries arrived after a simulated review ended. The comparison arm called the same reporting rule independently for every delivery and bypassed the journal. The 280 deliveries represent 35 distinct research questions.

| Work across 280 submissions | Recompute each time | Reuse a committed receipt |
|---|---:|---:|
| Draft calculations | 280 | 35 |
| Visible field file reads | 840 | 105 |
| Draft receipts matching the first calculation | 280 | 280 |

The journal avoided 245 duplicate draft calculations (87.5%). The eight deliveries per task determine the maximum saving. This experiment counted work and did not measure a speedup, energy advantage or production retry rate.

## Which operations were allowed?

The fixture approved alternating drafts, starting with the first, and rejected the rest. No clinician participated. The controller denied all 35 premature checks and all 17 checks attempted after rejection. The 18 approved cases received four simultaneous check requests each. These 72 deliveries produced 18 withheld field reads and 18 committed check receipts.

A separate conflict fixture blocked 15 invalid requests, including altered actions, changes to the visible evidence manifest and approvals from a different scope. One of two simultaneous opposing reviews committed and the other conflicted. The winner may vary. Another test verified that a receipt from the wrong scope failed even when both scopes had approved the same case. A mismatched public field file digest rolled back the draft.

## What a crash changes

We terminated a child Python process with an abrupt exit after it read the withheld field and inserted the check event. A new process connection reopened the same temporary file and repeated the call.

| Exit point | Durable state when reopened | Physical withheld reads across both attempts | Final committed check events |
|---|---|---:|---:|
| Before commit | Approved | 2 | 1 |
| After commit, before acknowledgement | Checked | 1 | 1 |

The first exit loses the uncommitted event. The retry reads the file again. The second exit loses the reply, while the committed receipt survives. Counting final rows alone would miss the repeated read. These are application process exits on a local filesystem. The experiment did not interrupt laptop power.

## How the operation is bound

1. The caller supplies a stable retry token for one request. A scope and token digest identifies its slot. Distinct scopes can reuse the same token. A different token requests a new operation.
2. A second digest binds that slot to the public donor code, cell pair, withheld core, action, tool version, rule digest and all four file hashes. The static manifest supplies the hashes without opening the withheld file. Changing an input under an existing token raises a conflict.
3. A SQLite writer starts an immediate transaction and checks the slot before invoking a tool. It creates a pending draft only on the first successful submission. Subsequent calls return the original draft digest even after review.
4. Review requires the exact draft digest, explicit confirmation and the simulated reviewer role. A unique index permits one review decision. Repeating the same decision returns its receipt. A contrary decision conflicts.
5. The controlled check requires an approved event and its matching receipt. The tool opens the held-out file only on that path. A previously committed check returns its existing digest.

The event table contains an integer sequence, phase and three digests. It stores no raw prompts, caller tokens, coordinates, reviewer names or free-text answers. A receipt allows verification against the pinned sources. Reconstructing a full report would require the source files or a separately controlled result store. Digest values are linkable metadata and cannot authenticate a caller. The fixture trusts local role and scope parameters, and the study files are public.

## Reproduction and deployment limits

From the repository root run `python -B scripts/v8_journal.py` to replay the experiment and compare its aggregate with the saved result. Run `python -B tests/v8_journal.py` for the replay and additional isolation checks. Both commands use the standard library, disposable databases under the workspace's `.runtime` directory and two short-lived child processes. They leave the application's database unchanged.

This is an isolated engineering experiment. Neither the GitHub Pages demo nor the API uses this journal. The test deliberately holds a database write lock through a small local calculation. That serializes writers and would be a poor fit for slow model calls. A deployed service would derive identity and scope from a trusted authentication layer, enforce a review policy outside the client, define receipt retention and recovery, and measure contention under real traffic. For remote effects, a durable handoff and a downstream service that honors the same retry key would need separate testing. The local transaction cannot guarantee exactly-once execution across distributed systems.
