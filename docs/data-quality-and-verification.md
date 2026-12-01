# Data provenance, conflicts and verification

## Implemented workflow
- New villages default to `DRAFT`. Only an authenticated `ADMIN` can PATCH `/api/v1/villages/{id}/verification` using `{ "status": "VERIFIED|REJECTED|DRAFT", "reason": "..." }`.
- The backend rejects empty reasons, invalid status strings and unexpected fields. A transaction changes `Village.verificationStatus` and appends an `AuditLog` with `action=VERIFY`, actor `userId`, old/new status, reason and timestamp.
- A normal field edit by `ADMIN` or `EDITOR` resets a previously verified/rejected village to `DRAFT`, in the **same transaction** as its change audit event. This prevents a stale approval being displayed after an edit to village fields.
- `VillageName`, `PopulationRecord`, `HistoricalEvent`, `Landmark` and `CulturalHeritage` can reference source records through `sourceId`. The source's title/URL/publication details are stored in the `Source` table.

## Conflict and incomplete-data policy
- Conflicting demographic reports for the same village/year should be entered as **distinct** `PopulationRecord` entries with separate `sourceId` values and contextual `notes`. Do not silently replace another reference's value. The system preserves multiple records; it does **not** automatically adjudicate which is correct.
- If a fact lacks credible verification, keep the village in `DRAFT` or mark it `REJECTED` with a reason. Missing optional fields stay null, not invented. A review decision must refer to checked sources in its reason.
- Population edits and deletions are audited; existing endpoints still permit mutation of individual records by authorized roles. This is a **remaining limitation**, not full immutable/versioned provenance. Likewise, edits to child entities (names, heritage, landmarks, populations) do **not automatically revoke a village-wide verification**. Before production use, introduce review scopes for child records or invalidate review for every dependent child modification.
- The current `verificationStatus` is a village-level workflow flag, **not** a claim that every fact was independently verified. The review reason and AuditLog capture the decision. No automated source-reconciliation algorithm is implemented.

## Why this design
- Uses the existing Prisma ORM model and audit infrastructure; no schema migration required.
- Restricts verification to ADMIN separately from general EDITOR updates; atomic changes prevent a status transition without a corresponding audit record.
- Keeps conflicting source data visible rather than choosing a supposedly definitive value automatically.

## Verification test checklist
1. Create/edit a test village as ADMIN/EDITOR; village is DRAFT.
2. ADMIN PATCHes its `/verification` to VERIFIED, with a meaningful reason, and confirms HTTP 200.
3. EDITOR attempts the same endpoint and receives HTTP 403.
4. Change a village field with PATCH `/api/v1/villages/{id}`; verify status resets to DRAFT.
5. Query AuditLog in PostgreSQL: action VERIFY records actor and old/new status; UPDATE record includes verificationStatus reset.
6. Verify unknown statuses, missing reasons and invalid IDs get HTTP 400; repeating the same status gets HTTP 409.
