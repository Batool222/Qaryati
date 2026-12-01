# Qaryati — Final Compliance Review (29 November 2026)

This review was originally drafted on 29 Nov 2026. The evidence below is historical where dated. A later uploaded source ZIP was inspected on 30 Nov 2026: it includes all six test files, docs, and migrations. The more recent user-supplied test output confirms 114/114 tests passing and successful TypeScript build. Full database-backed coverage is not claimed.

## Verified by execution logs supplied during development

- TypeScript build succeeds (`npm.cmd run build`).
- Vitest suite: **114/114 passing**, with 6 test files (40 original plus 74 RBAC checks). These are not all database-backed end-to-end tests.
- Village creation/update/verification/reopening: tested against PostgreSQL for test village #7; `AuditLog` recorded `CREATE`, `UPDATE`, `VERIFY`, `UPDATE`.
- Cultural heritage CRUD: tested against PostgreSQL, with `CREATE`, `UPDATE`, `DELETE` entries in `AuditLog`.
- Editing heritage after village approval: tested `VERIFIED -> DRAFT` with corresponding `REOPEN` audit entry.
- Docker application image builds and boots, PostgreSQL is healthy, and `/api/v1/health` returns 200 on host port 3001.
- `docker compose` migration-at-startup command was tested in the latest local working tree; logs show `Already up to date` followed by backend startup.
- k6 controlled read load: 40 requests, avg 5.27 ms, p95 6.41 ms, 1.97485 req/s, 0% HTTP errors.
- k6 controlled write load: 18 requests, avg 14.87 ms, p95 25.90 ms, 8.636903 req/s, 0% HTTP errors.

## Performance before/after data from earlier uploaded ZIP

The earlier project ZIP contained actual k6 JSON results for a 10,000-synthetic-village query comparison. They are copied into `performance/evidence/` in this audit package.

| Metric | Before | After |
|---|---:|---:|
| Mean response latency | 500.035 ms | 4.954 ms |
| p95 response latency | 864.693 ms | 6.455 ms |
| Throughput | 3.755 req/s | 5.489 req/s |
| HTTP failure ratio | 0% | 0% |

This comparison is **a separate benchmark** from the final read and write smoke-load tests. It supports the benefit of database-side filtering/sorting/pagination via parameterized SQL, but only under the original benchmark conditions. The measurement data must not be presented as if it were rerun against the final Docker build.

The first final-session k6 read run (3 VUs) failed 48.62% of requests; rate limiting is a plausible but unconfirmed cause because HTTP response codes were not separately recorded. The later reduced-load run passed. Do not describe reducing VUs as a performance optimization.

## Compliance evidence

| Requirement | Evidence / remaining condition |
|---|---|
| Relational database and ORM | `prisma/schema.prisma`, `prisma/db.ts`, `db.orm.public.*` service calls, ORM transactions |
| Raw/native SQL | `src/services/village.service.ts` uses `sqlPool.query` and parameterized placeholders for listing; earlier 10k dataset results attached |
| Identity, names, geography | Village + VillageName + VillageRelationship modules and schema |
| Population and history | PopulationRecord, HistoricalEvent, Landmark models and route modules |
| Agriculture, economy, facilities, heritage | Agriculture, Facility, CulturalHeritage models and route modules; heritage CRUD integration passed |
| Sources, auditing, verification | Source references, AuditLog, Village verification endpoint, documented conflict policy |
| Authentication/security | JWT and roles, password hashing, rate limiting, CORS, environment configuration; complete threat testing not proven |
| External API | Geocoding integration, caching, throttle, timeout; 5 mocked geo tests passed |
| API documentation | `docs/openapi.yaml` passed swagger-cli syntax validation; per-endpoint response-schema precision is not completely proven |
| Deployment | Docker image, Compose database, migration-at-startup and health check tested |
| Tests and performance | 114 automated tests, selected PostgreSQL integration flows, k6 results; not exhaustive |
| Architecture/ERD/ADRs | `docs/architecture.md`, updated `docs/erd.md`, three ADR files |
| Professional Git workflow | Feature branch and meaningful local commits present; GitHub remote and actual pull request **not yet demonstrated** |

## Known gaps to disclose or finish

1. **Latest source audit:** Re-run review on a newly uploaded ZIP after all patches to check documentation and code match exactly.
2. **OpenAPI semantic completeness:** Valid YAML alone does not guarantee detailed request/response schema fidelity for every endpoint.
3. **Role and database integration coverage:** Tests cover authentication guards and RBAC rejection cases, DTO validation and mocked geocoding; not every route/role is end-to-end tested.
4. **Provenance conflicts:** The policy permits preserving competing sourced records, but no full claim-by-claim adjudication workflow or compulsory citation is enforced across every table.
5. **GitHub workflow:** Configure remote, push feature branch, create actual reviewed Pull Request and merge through the required workflow; do not invent PRs or teammate contributions.
6. **Security:** `.env` was present in an earlier uploaded archive; ensure real credentials are rotated if exposed and ignored by Git. Do not publish DB dumps, JWTs, or real passwords.

## Final delivery checklist

- [ ] Review staged changes for secrets and test data.
- [ ] Ensure `docs/erd.md` is nonempty and current.
- [ ] Ensure README instructions mention `docker compose up -d --build` and automatic migrations at app startup.
- [ ] Include genuine performance source scripts + results and the final performance report.
- [ ] Verify `npx.cmd --yes @apidevtools/swagger-cli validate docs/openapi.yaml`.
- [ ] Run one final `npm.cmd run build` and `npm.cmd test -- --run` after all files are copied.
- [ ] Ensure GitHub remote, feature branch, PR and contributor evidence satisfy assignment rules.
