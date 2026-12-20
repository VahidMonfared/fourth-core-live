# Faster local analysis with the same audit checks

At **16 concurrent clients**, the optional HTTP service completed **52.65 verified workflows per second**, up from 21.39. The 95th percentile fell from **2.49 seconds to 0.46 seconds**. Each workflow included a spatial analysis, its committed record, an immediate export and client-side checks. These timings use local rules with language model calls disabled.

[Test plan](v5_fast_plan.md) · [Original load study](v5_load.md) · [Paired measurements](v5_fast.json) · 560 workflow timings · New entry point

## What changed

The new entry point imports the original request models, access controls, routes and handlers. Two changes affect the write path.

1. A single asynchronous lock admits one analysis or review at a time to the original synchronous handler. Other writers wait outside the worker pool. Reads can still proceed. The handler commits its transaction before it returns. A review still checks the evidence bundle, code versions and policy.
2. After releasing the lock, the service serializes the native JSON response in a worker thread. The large coordinate arrays skip a redundant generic conversion step. No cells are omitted from the visible maps. The export retains the original compact record.

There is no response cache. Both arms used SQLite's original rollback journal (`delete`) and the same default synchronous setting (`2`, FULL). Neither changed the live database during testing.

## Timings

Each row has 140 successful workflows, 112 single audits and 28 rankings. Each row includes 280 successful HTTP requests. Times are in milliseconds and use nearest-rank percentiles. Peak RSS is sampled server memory.

| Clients | Entry point | Verified/s | p50 | p95 | p99 | Max | Ask p95 | Export p95 | Peak RSS, MiB |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Original | 20.99 | 44.7 | 77.3 | 112.9 | 135.1 | 67.6 | 5.8 | 101.4 |
| 1 | Fast | 45.49 | 19.7 | 39.5 | 55.1 | 55.4 | 25.2 | 5.8 | 99.7 |
| 16 | Original | 21.39 | 303.9 | 2,489.7 | 3,754.4 | 4,607.8 | 2,416.1 | 137.8 | 106.0 |
| 16 | Fast | 52.65 | 270.4 | 463.1 | 492.8 | 521.0 | 404.6 | 99.0 | 102.3 |

With one client, throughput rose **2.17×** and p95 fell **48.9%**. With 16 clients, throughput rose **2.46×** and p95 fell **81.4%**. The median at 16 clients improved by only 33.5 ms. The largest change was in the long waits for the first response. Endpoint percentiles refer to different requests and should not be added together.

## What the checks cover

All 560 measured workflows passed the same reference checks. They covered the three visible maps, decisions, numerical forecasts, ranking when requested, case identity and equality of the exported compact result to the response. The same 140 cases were used in all four stages. In each arm, one of eight simultaneous rejection attempts succeeded and seven returned HTTP 409. After warmup, the race and the measured runs, each temporary database contained exactly 296 pending and one rejected record. Both matched the issued IDs, hashes and status checks, passed SQLite integrity checks and were removed.

The separate parity test compares responses across the two real services after removing run IDs and timing differences. It exercises approval, rejection, repeat review, refusal, stale policy, versioned study retrieval, host and origin constraints, request sizes and response headers. These tests use disposable records from the public demo.

## How to run

From the repository root, start one local instance using `python -B server_fast.py`. Open [the local app](http://127.0.0.1:8741). Stop an existing instance on that port before switching. Both entry points use the same default local records unless `CORE_DB` is set. The benchmark always supplies fresh temporary stores.

```powershell
python -B tests/test_v5_fast.py -v
python -B scripts/v5_fast.py --quick
python -B scripts/v5_fast.py
```

The last command repeats the full experiment without replacing the archive. Use `--save` only to regenerate the tracked measurements.

## Limits

This single, fixed-order trial used the original first, then the fast version, each on one local Uvicorn worker with persistent clients. Both ran on the same 14-core Windows laptop. The driver and server shared the host. The run cannot isolate the two code changes or establish a sustained service level. The asynchronous lock covers the entire handler. A slow optional language model request can delay later analyses and reviews. The lock is local to one process and does not coordinate multiple workers. The result covers neither remote deployment nor a human's review time.
