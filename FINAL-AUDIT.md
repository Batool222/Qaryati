> Historical audit of an earlier incomplete archive. The latest export contains `docs/`, `migrations/` and all six test files; 114/114 tests passed in the user-provided logs. Do not treat the following earlier missing-file findings as the current archive status.

# Qaryati final source-archive audit — 29 Nov 2026

## Blockers observed in the uploaded `qaryati3.zip`

1. **`docs/` is absent:** the final archive has no `docs/openapi.yaml`, ERD, architectural explanation, ADRs, or policy documents. This cannot satisfy documentation/delivery expectations even if they exist in the user's local Git repository.
2. **`migrations/` is absent:** `docker-compose.yml` starts the app via `npx prisma db migrate && npm run start`; without committed migrations, a new empty PostgreSQL database cannot be provisioned reproducibly. The successful Docker test was against an existing database and is not a fresh-install proof.
3. **README contains stale contradictions:** 13 vs 40 automated tests, statements denying the implemented verification API and automatic migrations. `README.md` replacement in this patch corrects these statements.
4. **Performance report contains a stale opening section:** includes `TBD` rows and old 3-VU workload description before a second, completed report. Replacement merges consistent measurements and limitations.
5. **Actual GitHub collaboration evidence is unverified:** source ZIP has no `.git` (correct for distribution); local Git commits do not prove remote PRs or multiple contributors. Must link actual PRs if the course requires them.

## Confirmed implementation evidence

- `prisma/schema.prisma` defines Village, VillageName, Source, PopulationRecord, HistoricalEvent, Landmark, Agriculture, Facility, AuditLog, VillageRelationship, CulturalHeritage, User.
- `prisma/db.ts` and service methods use `@prisma/orm-postgres`; `src/services/village.service.ts` uses parameterized `pg` SQL for listing.
- `src/routes/village.routes.ts` enforces ADMIN-only village verification and separate authentication/role middleware; service commits verification and audit in a transaction.
- `.env` secret file was absent in this ZIP; `.env.example` contains placeholders; `dist/` and helper scripts are unnecessarily included but not blockers if stripped from final delivery.
- User-supplied terminal results show 40/40 automated tests, successful Docker build/start and automatic migrations against an existing database; manual PostgreSQL integration tests for verification, audit and cultural heritage; k6 read and write controlled runs passing thresholds.

## Must verify in corrected export

- Include actual committed `docs/` and `migrations/`; check at least `docs/openapi.yaml`, `docs/erd.md`, three ADR files, and `migrations/app/`.
- Ensure the latest Docker Compose edit is committed (not just in working tree).
- Validate OpenAPI content and schemas against the final API (syntactic validation alone is insufficient).
- Keep results and baseline evidence without secrets; use an archive from Git tracked source, not a manually selected folder.
- A **fresh empty-database startup** remains unverified and should be tested on a separate isolated Compose project or test database, without removing the current volume.
