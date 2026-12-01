# Qaryati: Code Review Against Fall 2026 Assignment

Reviewed source ZIP: 29 November 2026. Static review only; no external database or working npm installation included in the cleaned review copy.

| Assignment requirement | Source evidence | Assessment |
|---|---|---|
| Relational DB + ORM | `prisma/schema.prisma`, `prisma/db.ts`, service `db.orm.public` calls | Implemented |
| Selected raw/native SQL | `src/services/village.service.ts` parameterized `sqlPool.query` | Implemented |
| Village CRUD, list filtering, sorting, pagination | `src/routes/village.routes.ts`, `src/services/village.service.ts` | Implemented; limited fields editable |
| Names / name provenance | `VillageName`, `village-name.*` | Implemented |
| Coordinates and geographic relations | `Village` fields and `VillageRelationship` + API | Implemented |
| Historical population with source and year | `PopulationRecord`, population API | Implemented; year+source mandatory on create in controller |
| History, landmarks, agriculture, facilities | Dedicated schema, controllers, services, routes | Implemented |
| Cultural heritage / food / crafts | `CulturalHeritage`, migration and API | Implemented in source; database integration tests not provided |
| Source references / change history | `Source`, optional FKs, `AuditLog` | Partially implemented; not all metadata requires source |
| Conflicting / incomplete data strategy | `verificationStatus` field; no approval API | Incomplete enforcement; README documents limited policy |
| Auth / RBAC | JWT, bcrypt, ADMIN/EDITOR/VIEWER | Implemented; verify role change/revocation workflow |
| External geocoding API | `geo.service.ts` Nominatim; 8s timeout, 24h cache, 1.1s throttle | Implemented; no automatic retry by design |
| Docker application + DB | Dockerfile / docker-compose.yml | Configured; migrations must be applied explicitly |
| Tests | Original tests: 8 app + 5 geo; review adds 10 guard tests | Partial: database integration is not covered |
| k6 read/write and before/after | `performance/` scripts + JSON, README | Evidence present; check write metrics against assignment |
| API reference | `docs/openapi.yaml` regenerated against route definitions | Routes covered; schema details and error semantics require per-controller audit |
| Architecture, ERD, >=3 ADRs | `docs/` and `docs/adr/` | Present; ERD may lag most recent migration |
| GitHub contributions and PRs | Uploaded `.git` and no confirmed remote | Not proven; must create real remote PR(s) |

## High-priority limitations

1. The original upload includes `.env`. Rotate any real secrets that have been shared; never include them in a submission ZIP.
2. `Village` schema stores `nameOrigin`, geography and historical fields but `village.service.ts` create/update only supports basic names and governorate. Currently these fields are not editable via village endpoints, which limits practical coverage.
3. `verificationStatus` is not managed through a formal documented approval workflow; avoid claiming it is.
4. In `docker-compose.yml`, migration execution is not automated: document/test the database bootstrap commands.
5. Git remote/PR activity is not established by the uploaded source.
6. Automated tests remain mainly HTTP negative cases; add database-backed integration tests for write transactions, audit, and provenance.
7. Existing OpenAPI generic response schema is broad. Refine endpoint-specific response shapes before claiming a complete schema contract.
