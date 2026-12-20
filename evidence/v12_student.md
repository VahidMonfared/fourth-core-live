# Can one reader imitate three scores with a small decision tree?

The teacher combines three probability vectors. Fiorillo reads the question with its abstract (F) and also reads the question alone (Q). BioGPT reads the question with the evidence (B). The student sees only F. It predicts the label the teacher would have chosen.

**Fidelity** is agreement with the teacher. **Accuracy** is agreement with the reference answers. A student can faithfully reproduce a mistake. Evaluate both on all 500 official PubMedQA questions. Count the correct answers gained and lost relative to the teacher and direct Fiorillo. The benchmark has been used in earlier experiments and upstream specialist development.

## Reading the rule

Let Y, N and M be the full-context Fiorillo probabilities for yes, no and maybe, respectively. Each leaf in the primary tree predicts a mean distribution. Several branches have distinct distributions but the same winning class. Collapsing those branches gives this equivalent decision rule for labels.

~~~text
If N ≤ 0.3567118275, return yes.
Otherwise, if both conditions hold, return maybe.
    M > 0.1910660529
    M − max(Y, N) > −0.5629343432
Otherwise, return no.
~~~

For the hard-label alternative, return yes when Y − N > 0.047778982. Otherwise return maybe if M > 0.2180032924 and M − max(Y, N) > −0.5570264503. Return no in remaining cases. The simplified and full rules agreed on 10,000 synthetic probability triples. Use the full trees for leaf distributions. Threshold precision preserves the stored comparisons.

The rule explains how the student combines three scores. Understanding why Fiorillo generated those scores requires a separate analysis. This rule does not determine the truth of a medical claim.

## What the student learned

For class c, compute the [cost-sensitive teacher](v9_uncertain.md) score as

$$
T_c \propto a_c F_c \sqrt{B_c} / \max(Q_c,10^{-12})^{1/4},
\qquad a=(1,1,3).
$$

Normalize across classes. The main student fits these probabilities by squared-error regression on the 500 non-test score triples. The hard-label student fits one-hot teacher choices. Neither fit reads any human reference labels. Both use greedy binary splits with maximum depth three and at least eight rows per leaf. Candidate features are Y, N, M, Y − N, M − max(Y,N) and 3M − max(Y,N). A leaf returns the class with the largest mean. Ties follow yes, no, maybe order.

Three controls take the largest of the following scores.

| Policy | Yes score | No score | Maybe score |
|---|---:|---:|---:|
| Direct | Y | N | M |
| Fixed cost | Y | N | 3M |
| Fitted class bias | Y | 0.41468003351984406 N | 1.0792627642531516 M |

The last control fits a constant offset to the teacher's log odds relative to yes. For each other class the offset is the development mean of log(Tc/Tyes) minus log(Fc/Fyes). Exponentiating that offset gives the multiplier in the table. These controls test whether the tree adds value over direct arithmetic.

## CPU timing and reproducibility

Each benchmark uses a single Python process and cached development vectors. It cycles through those vectors to build batches of 1, 500, 5,000 and 50,000. One warm-up precedes nine timed trials with seeded order changes. The timing includes the Python loop, rule evaluation and accumulation of class indices. It excludes loading, tokenization and neural inference. Small batches use repeated passes per trial. Median time per row is shown below in microseconds.

| Replayed rows | Direct | Fixed cost | Class bias | Soft tree | Hard tree | Teacher formula |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 0.751 | 0.768 | 0.810 | 2.324 | 2.132 | 7.321 |
| 500 | 0.477 | 0.562 | 0.780 | 2.038 | 1.921 | 6.480 |
| 5,000 | 0.550 | 0.557 | 0.679 | 2.024 | 1.870 | 5.851 |
| 50,000 | 0.571 | 0.699 | 0.664 | 2.206 | 2.084 | 7.355 |

The three algebra controls were faster than either full tree in these Python loops. The teacher implementation normalizes its output. The simpler controls only compare scores. The timings reflect these implementations and current system load. They cannot establish end-to-end latency, power consumption, monetary savings or the throughput of the underlying readers.

The public 4,535-byte file **results/v12_student_tree.json** contains both trees, split rules, mean scores, coefficients and development hashes. The underlying Fiorillo reader is still needed. Repeating both fitting and blind prediction reproduced the same model and decision file hashes. Benchmark measurements are preserved from the first run.

~~~sh
python -B scripts/v12_student.py fit
python -B scripts/v12_student.py predict
python -B scripts/v12_student.py score
python -B scripts/v12_student.py portable
~~~

The private score stage checks both the V12 parent prediction seal and the student prediction seal before opening the official key. It also validates the original V9 teacher digest. It writes aggregate counts and timing to **results/v12_student.json**. With these two public JSON files, portable mode checks the tree structure, arithmetic, paired totals and timing summaries using only the Python standard library. This check cannot regrade individual answers without the private inputs.
