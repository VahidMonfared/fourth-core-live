# How many simultaneous local reviews can Fourth Core serve?

**All 11,320 timed HTTP responses passed their checks.** The local service completed about 20 verified analysis workflows per second at four clients. Increasing concurrency from four to eight gave 0.09 more verified workflows per second while raising p95 latency from 323 to 804 ms. At 16 clients the p95 reached 2.40 seconds. For interactive use on this machine, four active workflows offer a practical starting point if a roughly 325 ms p95 is acceptable. A single client had the fastest responses.

## Measured HTTP results

These are verified workflows. Each analysis or endurance workflow includes both a case request and its export. The 3,200 archive lookups use one request each. All 4,060 analysis responses matched their own exported record. The rejection race had one winner, seven conflicts and a matching winner note. SQLite passed its integrity check with 4,077 unique records including the warm-up and rejection case. The temporary database was removed.

The two trials at each client count are pooled by dividing all successful workflows by total timed seconds. Latency percentiles use the combined individual observations. CPU is time-weighted. Memory is the largest sampled resident set across both trials.

| HTTP | Clients | OK | Errors | Verified/s | p50 ms | p95 ms | p99 ms | Server cores | Max sampled MiB |
|---|---|---|---|---|---|---|---|---|---|
| lookup | 1 | 800 | 0 | 168.68 | 4.7 | 13.3 | 14.9 | 0.89 | 102.9 |
| lookup | 4 | 800 | 0 | 218.00 | 15.3 | 37.1 | 47.8 | 1.03 | 104.1 |
| lookup | 8 | 800 | 0 | 219.07 | 32.8 | 62.9 | 81.9 | 1.05 | 104.1 |
| lookup | 16 | 800 | 0 | 190.00 | 74.4 | 137.0 | 158.9 | 1.05 | 104.8 |
| analysis | 1 | 280 | 0 | 18.30 | 46.9 | 103.6 | 144.0 | 0.75 | 104.8 |
| analysis | 4 | 280 | 0 | 19.77 | 177.5 | 322.5 | 795.0 | 0.83 | 105.5 |
| analysis | 8 | 280 | 0 | 19.86 | 296.3 | 804.0 | 1902.2 | 0.92 | 105.8 |
| analysis | 16 | 280 | 0 | 18.21 | 451.3 | 2404.7 | 4206.1 | 0.90 | 107.2 |
| endurance | 4 | 2940 | 0 | 20.32 | 173.6 | 317.2 | 794.6 | 0.85 | 104.8 |

In the separate **144.7-second endurance run**, the three windows of 980 workflows had p95 latencies of 323, 305 and 313 ms. The analysis response alone had p95 of 221 ms. The export alone had p95 of 116 ms. These percentiles need not add to the workflow p95. The driver checked 2,352 individual pair audits and 588 all-pairs rankings. Server memory went from 104.7 to 97.3 MiB across 708 samples. This short replay cannot establish long-term uptime or rule out slow memory growth.

The host was a shared Intel Windows laptop, build 26300, with 14 physical cores, 20 logical processors and 16,052 MiB RAM. The HTTP run used CPython 3.10.2, FastAPI 0.116.1, Uvicorn 0.35.0 and SQLite 3.35.5. The driver ran on the same laptop. During endurance the server averaged 0.85 logical cores, the driver averaged 0.09 and machine-wide CPU averaged 15.0%. The two individual 16-client analysis trials ranged from 16.86 to 19.79 workflows/s. Differences of a fraction of a workflow per second should be treated as noise. These observations do not identify a unique bottleneck or predict multi-host capacity.

The [HTTP report](v5_load.json) includes source hashes, environment details and all trial summaries. The workflow trace retains status codes, durations, sizes and failure categories without cell maps or case identifiers. Zero observed failures on these repeated public cases does not guarantee error-free deployment.

## Reproduce the measurements

Run from the research repository root with the study results present. The Python environment for HTTP uses the project requirements. The separate stdio trial uses the isolated MCP environment. The measurement scripts make no requests to external hosts. The commands below assume both environments are ready.

```powershell
python -B scripts/v5_load.py --quick
python -B scripts/v5_load.py --save
.runtime\mcp\Scripts\python.exe -B scripts/v5_load_mcp.py --save
python -B tests/test_v5_load.py
python -B scripts/v5_load_summary.py
```

Omit `--save` to rerun full measurements without replacing the archived observations. The tests check the case schedule, deliberate response mismatches, summary arithmetic and a short live service run. They also recompute the archived summaries when the results exist. Timings depend on the host. Rerunning does not guarantee identical latency.

## What runs during an HTTP test

The driver starts the actual FastAPI application in a child process with one Uvicorn worker, asyncio, h11 and an ephemeral port on 127.0.0.1. It sets `CORE_DB` to a fresh SQLite file in a temporary directory **before importing the server**. Only that temporary store receives test records. The driver checks database integrity, closes the service and removes its temporary directory.

Clients use persistent HTTP/1.1 connections and a 15-second socket timeout. Each thread waits for its previous workflow before submitting the next, with no deliberate think time or application retries. All threads connect before the start barrier opens. The timer excludes process startup, reference construction, a rejection race, and 16 warm-up workflows of each kind. One process stays warm throughout. Trials sweep 1, 4, 8 and 16 clients and repeat in reverse order. The fixed schedule is generated with seed 184287.

* **Aggregate lookup** reads one of four archived study reports from `GET /api/v4/studies/{dataset}`. Each trial issues 400 requests in rotation. The client checks the dataset, model digest and complete aggregate result. This path reads local files and performs the application's model digest check.
* **Analysis** sends a real `POST /api/ask`, checks its body, then reads the matching `GET /api/runs/{id}`. A trial covers all 140 CRC omission settings once, spanning 35 people. Four in five requests calculate a pair audit. Every fifth request computes scores for all 21 pairs and returns eight. This includes model inference on the visible summaries, full visible cell maps, local rules, response serialization and an SQLite insert. Graph construction and model fitting happened earlier. Language model routing is disabled.
* **Endurance** holds concurrency at four and traverses each of the 2,940 public patient, pair and omission combinations once. The driver records three consecutive windows by completion order. A window can contain work started just before its boundary.

Every completed analysis checks case identity, the exact three visible region objects including coordinates, the rule decision, and the compact forecast against stored scores to absolute tolerance 10⁻⁷. A ranking request must match the ordered reference shortlist and scores. The client checks unique run identifiers and equality of the exported request, compacted result, pending status and bundle digest. The independent process shares the original policy and display code. This checks response integrity under overlap. It cannot establish biological accuracy, user authorization or tenant isolation.

The separate rejection test synchronizes eight clients on a single pending run, each submitting a distinct synthetic rejection note. It requires exactly one accepted update, seven conflicts and the winning note in the exported record. It also checks that an invalid public case receives HTTP 422. None of these expected rejections enter timed error rates. No test requests a reveal.

## How to read the timings

Throughput counts fully verified workflows per wall second. The first-response clock starts before request encoding and stops after the last response byte. Workflow latency additionally includes JSON parsing, validation, and for analysis the export request and its checks. Nearest-rank percentiles include successful workflows only. Failure counts include timeouts, unexpected status codes and content mismatches. Closed-loop load limits outstanding work, so the results omit waiting by hypothetical arrivals beyond the configured clients.

Server and client CPU are process CPU seconds divided by wall seconds, expressed in equivalent logical cores. A value of 1 means one logical core averaged over the trial. Host CPU includes other local activity. Process resident memory and thread counts are sampled at both ends and approximately every 200 ms. Short spikes can be missed. These are process working sets, with interpreter, loaded study and caches included. Server disk size refers only to the temporary database before teardown.

## Separate MCP burst

All 560 supervisory workflows stopped for human review after 1,264 verified study-tool calls. Each level included 34 consistent decisions, 25 directional disagreements, 46 gate deferrals and 35 cases outside the second model's panel. The MCP trace records each short burst. The table script reproduces both sets of figures. Each MCP level lasted only 1.0–1.4 seconds, too briefly to estimate sustained capacity.

| Clients | OK | Errors | Verified/s | p50 ms | p95 ms | p99 ms | Tool calls |
|---|---|---|---|---|---|---|---|
| 1 | 140 | 0 | 102.34 | 10.1 | 16.1 | 26.4 | 316 |
| 4 | 140 | 0 | 122.23 | 30.1 | 58.5 | 84.8 | 316 |
| 8 | 140 | 0 | 125.64 | 60.2 | 113.0 | 144.2 | 316 |
| 16 | 140 | 0 | 134.05 | 114.1 | 188.6 | 196.8 | 316 |

The MCP driver starts a local subprocess through the official SDK. It shares a single stdio session across asynchronous supervisor tasks. Each level has 140 workflows, covering four selected pairs for each of 35 public CRC cases. The same omission remains fixed per person. The client checks the case, visible IDs, policy, reviewer branch, human stop, and the challenger's sign and score against the grouped reconstruction where available. Calls to the deterministic role policies involve no model service or clinical adjudication. The concurrency setting counts active supervisory workflows. The transport and amount of work differ from HTTP.
