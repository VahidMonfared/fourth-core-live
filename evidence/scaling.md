# Can additional CPU workers reproduce the same spatial scores?

**Four CPU threads rebuilt all 140 regions in a median 1.776 seconds, a 2.25× speedup over one worker.** The full batch contained 251,028 cells. The four-worker process reached a sampled maximum of 151.0 MiB resident memory during timing. Across all 60 runs, the script found zero discrepancies in 796,950 repeated numeric comparisons against the saved reference.

![Timed graph replay on one laptop](scaling.png)

| Distinct regions | Cells | Median with one thread | Two threads | Four threads | Speedup with four |
|---:|---:|---:|---:|---:|---:|
| 8 | 17,001 | 0.269 s | 0.153 s | 0.093 s | 2.89× |
| 35 | 63,839 | 0.986 s | 0.604 s | 0.483 s | 2.04× |
| 70 | 132,866 | 2.131 s | 1.227 s | 0.889 s | 2.40× |
| 140 | 251,028 | 3.990 s | 2.046 s | 1.776 s | 2.25× |

The laptop runs Windows on an Intel Core i7-12700H with 14 physical cores, 20 logical processors and 15.68 GiB of system RAM. On the full batch, two threads reached 122,669 cells/s and four reached 141,347 cells/s. The 1.57–2.72 s range for four workers overlaps the 1.98–2.23 s range for two. The smaller incremental gain deserves retesting under controlled load.

## Scope

The benchmark calls the original `graphs.analyze` function on [Schürch et al. CODEX data](https://doi.org/10.17632/mpjzbtfgfr.1). It rebuilds nearest-neighbor graphs, resolves distance ties, counts contacts at three scales and computes both the global and grid-conditioned null expectations. All regions are real and distinct within a batch. Smaller batches are nested prefixes of the same seeded shuffle. Rescoring a region does not create another biological observation.

The measured part starts with integer coordinates and cell-type arrays already in memory. It ends when the Python worker pool returns all pair summaries. Input loading, startup, pool warmup, reference checks, model training, model serving, API calls and human review are outside this timer. The one-worker baseline uses the same thread pool as the parallel configurations.

## How to reproduce

Run these commands from the repository root with the analysis dependencies and supplied `results/atlas.json.gz` and `results/cores.csv`. Use a working copy to preserve the recorded measurements.

```powershell
python -B scripts/scaling.py
python -B scripts/scaling.py --plot
```

The [individual runs](scaling.csv) contain no donor identifiers. The [machine and configuration report](scaling.json) records the software versions, order of settings, reference input digests, repeated measurements and medians.

Each setting runs in a fresh Python process with shared read-only arrays, one prewarm calculation, and five timed batches. The script caps BLAS and OpenMP libraries at one thread. Worker counts refer to Python threads dispatching independent regions. The 12 settings run sequentially in a seeded shuffled order. The process samples its own resident set at the start and end of each batch and approximately every 10 ms. A sampled maximum can miss brief peaks. It includes imported libraries and input arrays.

Every run checks the same ten numeric values per pair against the CSV reference. Checks include cell counts, observed and expected directed edges, three log ratios, a local expected count and the local log ratio. A SHA-256 digest of the ordered numerical outputs must also match across all repetitions and worker counts for each input size. Input and output hashes identify a specific replay environment. Different numerical libraries may change the least significant bits.

This is a local scaling check with warm inputs and background activity on one laptop. Timing differences can reflect scheduling, thermal state, memory pressure and the size distribution of the sampled regions. These runs provide no estimate of multi-host scaling, sustained service throughput or latency under concurrent users.
