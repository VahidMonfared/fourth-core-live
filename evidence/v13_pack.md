# Can a smaller memory keep the same decisions?

The [8-bit experiment](v13_stability.md) changed one decision when it compressed the development keys. This follow-up asks if four extra bits per coordinate can recover the full reader's decisions. A second question is whether the compressed reader can tell us, without possessing the original arrays, when rounding cannot possibly change its answer.

**Primary comparison.** Encode both keys and residuals with 12 bits. The target is agreement on all 500 PubMedQA decisions using fewer than 15,000 serialized bytes. Keep every question, including those without a stability certificate. Score agreement and reference accuracy separately. This follow-up uses a familiar benchmark. Matching a previous answer can preserve a mistake.

## What is stored

Each of the 500 development records in the [memory study](v13_memory.md) contributes 12 key coordinates in [0, 0.5] and three signed residuals in [−1, 1]. The script serializes all keys in row order followed by all residuals. An eight-byte header records the four-byte FCB1 signature, the two-byte row count and one byte each for key and residual precision. Numeric fields are little-endian. The format requires an even number of records. Two consecutive 12-bit codes share three bytes, with the first code in the low 12 bits.

For b-bit keys multiply by 2(2ᵇ − 1). For r-bit residuals multiply by 2^(r−1) − 1. Round to the nearest integer with ties to even. Store residuals in two's complement, leaving the most negative code unused. Divide by the same scales on decoding. The 64-bit reference stores the original double-precision values directly.

| Configuration | Key bits | Residual bits | Payload bytes | File bytes |
|---|---:|---:|---:|---:|
| f64 | 64 | 64 | 60,000 | 60,008 |
| int8 | 8 | 8 | 7,500 | 7,508 |
| k12r8 | 12 | 8 | 10,500 | 10,508 |
| k12r12, primary | 12 | 12 | 11,250 | 11,258 |
| k16r12 | 16 | 12 | 14,250 | 14,258 |
| int16 | 16 | 16 | 15,000 | 15,008 |

We measure the actual file lengths after writing and reopening each bank. A separate integrity receipt holds their hashes. No dictionary, learned scale, row-specific metadata or correction exceptions are needed. The displayed sizes exclude manifests, neural weights, model inputs, working memory and filesystem allocation overhead. The CPU replay decodes the arrays to float64. It supplies no evidence of faster reader inference, lower peak RAM or energy savings.

## A sufficient bound from the compressed file

The query, initial class probabilities, neighbor count k = 64 and full-precision arithmetic stay fixed. The reader orders development keys by dot product, breaking ties by original row order. For a query q, rounding can change each dot product by at most

    δ = sum(abs(q)) / (4 × (2ᵇ − 1)).

Sort the decoded dot products s from high to low. A record whose score exceeds s[k+1] by more than 2δ must belong to the original top k. A record more than 2δ below s[k] cannot belong. These ranks start at one. The procedure expands the comparison tolerance by 10⁻¹⁰ to avoid relying on floating-point equality. If k records are forced, membership is certified.

Even when the boundary is uncertain, an answer may be secure. For each rival of the decoded winner, compute the decoded residual for the winner minus the residual for that rival in each record. Sum these differences over the forced records. Fill the remaining slots with the **smallest** differences from the other eligible records. Allow each rival its own worst membership. Divide by k and add the initial probability gap for the two classes. Finally subtract 1/(2^(r−1) − 1) for worst-case pairwise residual rounding. An average does not amplify this uniform bound.

If the resulting lower bound exceeds 10⁻¹⁰ for both rivals, the original bank must choose the same winner. Its unnormalized class scores sum to one, so a unique winner is above the floor of 0.00001. Flooring and normalizing preserve that winner. This bound concerns bank quantization under the fixed score calculation only. A missing certificate means the bound is inconclusive. The separate replay directly observes the actual number of changed decisions. For the reference row, stability is by identity.

## Audit and reproduction

Use the existing [frozen memory and reader receipts](v13_memory_cost.md). The prediction stage can access the development bank and masked reader streams. Network, reference files and prior grades are blocked. It writes each binary file under the private workspace, reruns retrieval on the decoded values, records changes in neighbor membership and seals the forecasts. Grading regenerates the forecasts and checks the seal before opening the reference. No prediction changes after grading.

~~~powershell
python -B scripts/v13_pack.py selftest
python -B scripts/v13_pack.py predict
python -B scripts/v13_pack.py score
python -B scripts/v13_pack.py verify
python -B scripts/v13_pack.py portable
~~~

The synthetic tests cover byte layout, signed extremes, truncation, ties and the two stability checks. Portable mode requires just the released source and aggregate receipts. It reconstructs the paired scores from the counts indexed by reference class, original decision and packed decision, each in yes, no, maybe order. It cannot independently reconstruct retrieval without the restricted bank and private reader files.

The [aggregate report](v13_pack.json) lists file lengths, reference accuracy, paired changes, macro F1, total shared neighbors out of 32,000, identical neighbor sets out of 500 and the two sufficient bounds. Keep individual forecasts and development banks private.

## Observed results

The primary 12/12-bit file used 11,258 bytes and reproduced all 500 labels, though only 418 neighbor sets were exactly the same. The bound certified 499 decisions. The 12/8-bit option used 10,508 bytes, also matched every decision and certified 497. The 16/12-bit option took 14,258 bytes and certified **all 500 decisions**. For that option, 498 neighbor sets actually matched and 424 sets met the sufficient bound. The combined residuals can preserve a decision when individual neighbors change.

All three options scored 412. The compressed files store only the bank and a header. The bound assumes a fixed query, initial probabilities, retrieval width and rounding model. It proves decision stability under that quantization on these inputs and offers no correctness guarantee.
