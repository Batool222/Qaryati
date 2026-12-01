
# Qaryati – Entity Relationship Diagram (ERD)

The following diagram represents the database entities, primary keys, foreign keys, and relationships in the Qaryati platform.

```mermaid
erDiagram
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

    User ||--o{ AuditLog : creates

    Village ||--o{ VillageName : has
    Village ||--o{ PopulationRecord : has
    Village ||--o{ HistoricalEvent : has
    Village ||--o{ Landmark : has
    Village ||--o{ Agriculture : has
    Village ||--o{ Facility : has
    Village o|--o{ AuditLog : referenced_by

    Source o|--o{ VillageName : documents
    Source o|--o{ PopulationRecord : documents
    Source o|--o{ HistoricalEvent : documents
    Source o|--o{ Landmark : documents
```

## Relationship Explanation

- **Village:** The central entity containing village information.
- **User:** Represents authenticated users and their roles.
- **VillageName:** Stores alternative and historical village names.
- **PopulationRecord:** Stores population information by year.
- **HistoricalEvent:** Contains historical village events.
- **Landmark:** Stores landmarks and heritage locations.
- **Agriculture:** Stores agricultural products and activities.
- **Facility:** Represents village facilities and services.
- **Source:** Stores references supporting recorded information.
- **AuditLog:** Tracks changes performed by authenticated users.

## Database Design Notes

- Each village can have multiple related records.
- Some records optionally reference an information source.
- Foreign keys maintain relationships between entities.
- Audit logs support traceability and accountability.
- PostgreSQL indexes improve selected database queries.
