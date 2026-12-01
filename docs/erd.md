# Qaryati — Database Entity Relationship Diagram

> Based on `prisma/schema.prisma` from the uploaded project plus the confirmed Cultural Heritage migration. The schema is the authoritative source for field types, nullability, and database constraints.

```mermaid
erDiagram
    User ||--o{ AuditLog : writes
    Village ||--o{ VillageName : has
    Village ||--o{ PopulationRecord : has
    Village ||--o{ HistoricalEvent : has
    Village ||--o{ Landmark : has
    Village ||--o{ Agriculture : has
    Village ||--o{ Facility : has
    Village ||--o{ CulturalHeritage : has
    Village o|--o{ AuditLog : contextualizes
    Source o|--o{ VillageName : cites
    Source o|--o{ PopulationRecord : cites
    Source o|--o{ HistoricalEvent : cites
    Source o|--o{ Landmark : cites
    Source o|--o{ CulturalHeritage : cites
    Village ||--o{ VillageRelationship : fromVillage
    Village ||--o{ VillageRelationship : toVillage

    User {
        int id PK
        string email UK
        string name
        string passwordHash
        string role
        datetime createdAt
        datetime updatedAt
    }
    Village {
        int id PK
        string nameArabic
        string nameEnglish
        string nameOrigin
        string governorate
        string municipality
        float latitude
        float longitude
        string locationDetails
        float areaKm2
        float elevationMeters
        string historicalOverview
        string verificationStatus
        datetime createdAt
        datetime updatedAt
    }
    VillageName {
        int id PK
        int villageId FK
        string name
        string type
        string language
        int sourceId FK
    }
    Source {
        int id PK
        string title
        string url
        string author
        string publisher
        int publishedYear
        datetime createdAt
    }
    PopulationRecord {
        int id PK
        int villageId FK
        int year
        int population
        int sourceId FK
        string notes
        datetime createdAt
    }
    HistoricalEvent {
        int id PK
        int villageId FK
        string title
        string description
        int eventYear
        int sourceId FK
    }
    Landmark {
        int id PK
        int villageId FK
        string name
        string type
        string description
        float latitude
        float longitude
        int sourceId FK
    }
    Agriculture {
        int id PK
        int villageId FK
        string productName
        string category
        string description
    }
    Facility {
        int id PK
        int villageId FK
        string name
        string type
        string description
    }
    CulturalHeritage {
        int id PK
        int villageId FK
        string name
        string category
        string description
        int sourceId FK
        datetime createdAt
    }
    VillageRelationship {
        int id PK
        int fromVillageId FK
        int toVillageId FK
        string type
        string description
        datetime createdAt
    }
    AuditLog {
        int id PK
        int userId FK
        int villageId FK
        string action
        string entityType
        int entityId
        json oldValue
        json newValue
        datetime createdAt
    }
```

## Design and consistency decisions

- `Village` is the central entity. Child records have a required `villageId`; deleting a village cascades to many child records as specified in the Prisma schema.
- Population values are time-indexed (`year`) and can cite a source instead of being overwritten on the village profile.
- `Source` supports optional provenance links for names, population, historical events, landmarks and cultural heritage; source references are not mandatory for every record.
- `VillageRelationship` models a directed link between two villages and has a unique constraint over `(fromVillageId, toVillageId, type)`. Reverse-direction records are not automatically implied by the database constraint.
- `CulturalHeritage` records traditional food, crafts, customs, folklore and cultural events, with optional `sourceId`.
- `AuditLog` records actor, action, entity, old/new JSON values and timestamp; `entityId` is a polymorphic ID, not a foreign key to every entity table.
- `Village.verificationStatus` records village-level review status (`DRAFT`, `VERIFIED`, `REJECTED` at the API layer). Review decisions are audited; child edits reopen an approved village in the tested heritage flow.
- Prisma ORM handles relational CRUD and transactions; parameterized native SQL is used for village search and pagination performance, as described in `docs/adr/ADR-002-database-strategy.md`.

## Sources

- `prisma/schema.prisma`
- `migrations/app/20261128T1357_add_village_relationships/`
- `migrations/app/20261129T2031_add_cultural_heritage/`
