# Qaryati — Performance and Load Testing Report

## Test environment and evidence

- Tool: Grafana k6 v2.4.0 (Docker)
- API: Node.js / Express, Docker backend on host port 3001 (`host.docker.internal:3001` from the k6 container)
- Database: PostgreSQL 17 in Docker
- Date: 29 November 2026 (user-recorded executions)
- Hardware CPU, RAM and exact database row count for the final low-load runs: **not recorded; must be stated if measured**
- Raw summary files: `performance/results/read-summary.json`, `performance/results/write-summary.json`
- Initial failures are retained as `performance/results/read-rate-limited.json` and `performance/results/write-failed.json`

## Final controlled load tests

| Metric | Read-heavy | Write-oriented |
|---|---:|---:|
| Workload | Village listing / searching | Village create, update, delete |
| Virtual users | 1 | 1 |
| Test duration / iterations | 20 s | 6 CRUD iterations |
| HTTP requests | 40 | 18 |
| Average HTTP latency | 5.27 ms | 14.87 ms |
| p95 latency | 6.41 ms | 25.90 ms |
| Throughput | 1.97 requests/s | 8.64 requests/s |
| HTTP request failure rate | 0% | 0% |
| Passed checks | 80/80 | 18/18 |
| Thresholds | Passed | Passed |

The write workload uses a token supplied through an environment variable at runtime, not stored in the scripts or results.

## Initial capacity limitation and corrective test setup

The initial three-VU, 30-second read run issued 582 HTTP requests, of which 283 failed (48.62%). Its average request latency was 4.42 ms and p95 was 7.29 ms, but these are **not success-only performance results**. The API's global per-IP rate limiter is configured for 300 requests per 15 minutes. The observed failures are consistent with a 429 rate-limit response, although individual failed response status codes were not saved. An initial six-request write run also failed completely; it occurred after the heavy read run. The precise HTTP failure codes were not captured.

The service was restarted to reset its process-local limiter, and the read test was reduced to one virtual user, 20 seconds and a 500 ms delay per iteration. The following write test used a valid authenticated ADMIN token. Both final runs had zero HTTP failures. **Lowering the load is not a throughput optimization**; the results characterize operation within a defined safe test envelope. The high-load limit remains an operational design consideration.

## Query optimization evidence: 10,000 synthetic villages

A separate, historical benchmark measured village listing before and after moving filtering, sorting, and pagination from application memory to parameterized PostgreSQL SQL (`WHERE`, `ILIKE`, `ORDER BY`, `LIMIT`, `OFFSET`) in `src/services/village.service.ts`. Structured CRUD and audit logging use `@prisma/orm-postgres` with transactions.

| Metric | Before | After |
|---|---:|---:|
| Average HTTP response time | 500.03 ms | 4.95 ms |
| p95 latency | 864.69 ms | 6.46 ms |
| Throughput | 3.76 requests/s | 5.49 requests/s |
| HTTP failure rate | 0% | 0% |

Evidence files: `performance/evidence/list-10k-before.json` and `performance/evidence/list-10k-after.json`. These are **separate benchmark measurements** and must not be compared directly to the final 1-VU read or write tests. The original benchmark was a ramping workload up to 10 VUs with a one-second sleep and synthetic data; the source baseline script is available under `performance/evidence/`.

## Engineering analysis and limitations

Database-side filtering and pagination avoids fetching all village rows for in-memory sorting, which plausibly explains the substantial drop in latency on the synthetic large dataset. Differences in workload, cache state, environment or indexing can also affect results; this report does not claim isolated causal proof or a production capacity benchmark. Production scaling should revisit the global IP rate limiter (shared store across replicas), query plans, concurrency limits, and security safeguards; do not simply disable rate limiting for favorable benchmark results.
