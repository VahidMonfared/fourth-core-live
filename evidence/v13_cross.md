# Do two distinct results disagree about one question?

The [PubMedQA annotation guidelines, Appendix C](https://aclanthology.org/D19-1259.pdf#page=11) allow “maybe” when results differ across conditions or interventions. [Study 11](v11_text.md) counted verbal and statistical cues. This additional experiment separately reads several result clauses about a question and asks whether one supports an affirmative answer while another contradicts it. A high neutral score alone cannot produce a large conflict score. [Work on linking evidence with outcomes](https://pmc.ncbi.nlm.nih.gov/articles/PMC8135980/) motivates checking relevance. The procedure here uses lexical overlap and a frozen inference model.

## Inputs and measurements

The reader accepts the existing two field records in the anonymous V9 input manifest. It checks each split's digest and exact schema. Development comes first, then test. It reads no reference labels, conclusions from the withheld field, article identifiers, earlier predictions or model grading. File access checks deny other data and results. Network connections are blocked by a Python audit hook. This is a research reproducibility check, not an operating system security boundary.

1. From eligible sections with RESULT or FINDING headings, split at punctuation and selected contrast words following a comma. If those sections are missing, use the last eligible section. Exclude headings that indicate conclusions, interpretation or answers. Skip spans under four words and exact normalized duplicates.
2. Rank clauses by the proportion of question terms recovered (60%) and the proportion of their within-word trigrams recovered (40%). Use the existing text normalization, preserve source order on ties and take up to three. Missing pairs get zero conflict. No row is removed.
3. Convert the question to an affirmative hypothesis. A small English rule set moves the leading auxiliary before the first recognizable predicate. When a boundary is unclear, remove the initial auxiliary. For example, “Does the treatment reduce blood pressure?” becomes “the treatment does reduce blood pressure.” When no auxiliary is recognized, keep the original wording with a final period. This heuristic can mishandle negation, auxiliary scope or compound questions.
4. Use [V12's](v12_nli.md) quantized [DeBERTa natural language inference model](https://huggingface.co/Xenova/DeBERTa-v3-base-mnli-fever-anli/tree/72a1ce83a0144efaf828b3c3844320a61197a53d) with a single CPU thread. The wrapper checks every frozen weight and tokenizer digest. Within the process the only session change is setting the thread count to one. Each premise is one selected clause and the hypothesis is fixed across the clauses. Softmax gives entailment E, contradiction C and neutral U for each. These are model scores without a calibration claim.

## What the 14 features mean

Let r denote lexical relevance. For a single clause, the first four quantities are zero. For no clauses, all features are zero.

| Columns in stored order | Definition |
|---|---|
| `conflict` | Maximum Eᵢ × Cⱼ over **different** clauses i and j |
| `weighted_conflict` | Maximum rᵢ × rⱼ × Eᵢ × Cⱼ over different clauses |
| `polarity_range` | Maximum minus minimum of E − C across clauses |
| `mixed_pair` | 1 when Eᵢ and Cⱼ both exceed 0.5 for different clauses, otherwise 0 |
| `max_entail`, `max_contra` | Maximum E and maximum C |
| `mean_entail`, `mean_contra`, `mean_neutral` | Mean E, C and U |
| `top_entail`, `top_contra`, `top_relevance` | E, C and r for the most relevant clause |
| `pair_relevance` | Product of the two highest relevance scores or zero if only one |
| `clause_count` | Number of clauses scored, from 0 through 3 |

For a synthetic pair with E₁ = 0.90 and C₂ = 0.95 and both other directional scores below 0.10, conflict is 0.855. With relevance 0.80 and 0.50 the weighted value is 0.342. A single ambiguous sentence cannot create a conflict by being paired with itself.

Opposing scores could reflect unrelated endpoints, unsupported hypothesis rewrites or mistakes by the inference model. Different clauses can refer to the same observation. This test measures a possible signal for mixed findings. It does not adjudicate studies or establish that the new features improve accuracy.

## Offline reproduction

Use the existing V9 masked inputs, V12 local model and libraries. From the repository root run

~~~powershell
python -B scripts/v13_cross.py selftest
python -B scripts/v13_cross.py run
python -B scripts/v13_cross.py verify
~~~

The first command checks synthetic examples, including duplicate removal and same-clause exclusion. The second uses AC power and checkpoints every ten cases. A restart checks the script, reader and input hashes before reusing completed groups. The third reconstructs the features from saved logits and checks the output files without invoking the model. It does not re-evaluate the underlying neural network.

The local `.runtime/v13/cross_dev.npz` and `.runtime/v13/cross_test.npz` contain the float64 matrix `X` in source order and a Unicode `names` vector. Read them with `numpy.load(path, allow_pickle=False)`. Each corresponding JSON receipt records file and matrix hashes, batch hashes, timing, clipping and process memory. The matrix digest hashes the C-order little-endian float64 bytes. Batch wall time excludes model startup, checkpoint writing and replay verification. The measurements can reflect concurrent machine load.

## Measured feature pass

| Split | Questions | One / two / three clauses | Fallback section | Calls | Truncated | Batch seconds |
|---|---:|---:|---:|---:|---:|---:|
| Development | 500 | 11 / 64 / 425 | 6 | 1,414 | 0 | 199.11 |
| Test | 500 | 18 / 49 / 433 | 12 | 1,415 | 0 | 188.79 |

All 1,000 rows had at least one eligible clause. A pair was available in 482 of 500 test rows. Both matrices were verified against the saved logits during production. The SHA-256 digests below identify the feature bytes alone.

~~~text
dev   6336b14d38fcabbdf3a576ad4da9081fe156388c24513deeb6628822f83343f6
test  a9ed1c29f78e85cf15d25ece005ab302ef0c0afaece4acb6a07173eb8562f93d
~~~
