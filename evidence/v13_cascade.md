# Can one reader forecast when the other two matter?

The reference for stopping is **the frozen V9 decision**. An early exit can preserve a wrong answer. Score agreement with the teacher, correctness against PubMedQA, and computational work separately. All test items count. This is an exploratory follow-up to [one-view distillation](v12_student.md), on a repeatedly used benchmark.

## Development-only calibration without any labels

F is the full-context Fiorillo log probability, B the three BioGPT evidence logits, Q the question-only Fiorillo log probability and m the fixed V9 cost offset (0, 0, log 3). The teacher chooses the class maximizing F + B/2 − Q/4 + m.

Read F first. The second-stage scores are F + B/2 + m. Use the remaining Q input only if needed. A secondary order uses F − Q/4 + m at the second step instead. On the 500 development questions compute the gap between the current highest score and the score of the class that the full teacher chose. This nonconformity score is zero if the teacher agrees. We learn no label thresholds. For each stage take the ceil((n + 1)(1 − α)) order statistic of these gaps, or infinity if this exceeds n. The primary α is 0.002 at each of two stages. Other values 0.005, 0.01, 0.025 and 0.05 illustrate the tradeoff.

Keep classes within the calibrated gap of the current leader. Stop only on a singleton. For the primary setting the cutoff equals the largest development gap. Also report a conservative variant adding 0.5 log units to each cutoff. Interactions may shift on new questions. Do not select policies on the test results.

If scores are fixed independently of calibration and calibration and new examples are exchangeable, split conformal prediction gives marginal coverage for each **teacher label**. By the union bound the chance of any wrong early stop is at most 2α, even though the two steps are dependent. This argument concerns a new draw, not a deterministic proportion of test items. It does not require coverage conditional on reaching step two. Exchangeability here is uncertain. The specialists may have seen development examples, and previous benchmark results informed the research design. Report observed agreement, not guaranteed accuracy. See [Angelopoulos and Bates, Section 1](https://arxiv.org/abs/2107.07511).

## Audit

Check the V11 feature hashes and V9 teacher identity. Seal the development cutoffs and test routes before reading any reference file. Reconstruct scores on each path using only its required inputs and account for every call. Compare each route against the 1,500 teacher item evaluations and the 500 first-reader evaluations. A call is one item and one view. Models have different sizes, and device work is batched. This is a trace replay, so count reductions cannot establish seconds or joules saved. Report strict paired gains, losses, agreement and three-class macro F1.
