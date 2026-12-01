# Qaryati k6 evidence

Run against Docker Desktop on Windows with the backend on port 3001. `host.docker.internal` resolves the Windows host from the k6 container. Tests do not change real village records: the write test creates uniquely named **test** villages and deletes them (unless a request fails). Use a development/test database, not production.

PowerShell commands from the Qaryati repository root:

```powershell
New-Item -ItemType Directory -Force .\performance\results | Out-Null

docker run --rm -v "${PWD}:/work" -w /work -e BASE_URL=http://host.docker.internal:3001/api/v1 grafana/k6 run --summary-export=/work/performance/results/read-summary.json /work/performance/read.js
```

For writes, log in to Qaryati ADMIN first. Assuming `$token` holds a fresh JWT from prior successful login, **do not print it, paste it in chat, or write it to the repository**. Run:

```powershell
$env:K6_TOKEN = $token
try {
  docker run --rm -v "${PWD}:/work" -w /work -e BASE_URL=http://host.docker.internal:3001/api/v1 -e K6_TOKEN grafana/k6 run --summary-export=/work/performance/results/write-summary.json /work/performance/write.js
} finally {
  Remove-Item Env:K6_TOKEN -ErrorAction SilentlyContinue
}
```

If `$token` is empty or expired, log in again with an ADMIN account locally before running; do not commit tokens. To prevent accidental publication of environment-specific results with personal data, review results before committing.

Metrics: `http_req_duration.avg` and `http_req_duration['p(95)']` are latency; `http_reqs.rate` is requests/second throughput; `http_req_failed.rate` is HTTP error rate. For write, use `write_check_failures.rate` as end-to-end CRUD failure rate; for reads `read_check_failures.rate`. Include hardware, dataset size, VUs, duration, dates, and environment alongside results. Never compare historical before/after numbers to a new run without matching configuration. For valid before/after analysis, run the same workload against both implementations with identical environment and dataset, saving both raw summaries. Existing historic numbers are not substitutes for raw evidence.
