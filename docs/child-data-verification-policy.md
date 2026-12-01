# Parent village verification invalidation for dependent data

## Invariant

Whenever a child resource is **created, updated, or deleted**, the write and its normal AuditLog entry happen in the existing ORM transaction. If the associated village status is `VERIFIED` or `REJECTED`, the same transaction switches it to `DRAFT` and writes a separate `Village` AuditLog entry with action `REOPEN`. That preserves a traceable distinction between a content edit and a reviewer's approval decision.

Resources covered: `PopulationRecord`, `CulturalHeritage`, `HistoricalEvent`, `Landmark`, `Agriculture`, `Facility`, `VillageName`, and `VillageRelationship` (both endpoint villages). This does not mark an unchanged village as newly reviewed. A status of `DRAFT` stays `DRAFT` without adding a redundant `REOPEN` audit record.

## Source provenance and contradictions

Keep population figures with year and source instead of overwriting history. Cultural heritage optionally links to Source; the linked source must actually support the assertion. Conflicting values should be kept as separate cited observations where the model supports it, reviewed by an administrator, and not silently replaced. A `VERIFIED` village means the information was reviewed when approved; later dependent changes invalidate that review. For changes to a `Source` record itself and for source deletion impacts, additional provenance policies may be needed; they are **not** automatically handled by this patch.

## Test acceptance

1. Create a disposable village, then approve it using the ADMIN endpoint.
2. Modify a child record (e.g. add a heritage record); GET the village and expect `DRAFT`.
3. Inspect the `AuditLog` for one child CREATE and one Village REOPEN.
4. Re-approve the village, modify a population record, and repeat.
5. Perform writes while the village already has status `DRAFT`; verify no additional REOPEN is emitted.
6. For a relationship between two villages, verify both approved endpoint villages reopen.
7. Repeat on a test database; do not change real historical village data.

The update is intentionally applied within each resource's existing Prisma ORM transaction. No migration or new database table is required.
