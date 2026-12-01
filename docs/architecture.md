
# Qaryati – System Architecture

```mermaid
flowchart TD
    Client["Client / API Consumer"]

    subgraph Backend["Node.js + Express Backend"]
        Routes["REST API Routes"]
        Middleware["Authentication & Authorization"]
        Controllers["Controllers"]
        Services["Business Logic Services"]
        ORM["Prisma ORM"]
        SQL["Parameterized SQL"]
        Geo["Geocoding Integration"]
    end

    DB[("PostgreSQL Database")]
    External["OpenStreetMap Nominatim API"]

    Client --> Routes
    Routes --> Middleware
    Middleware --> Controllers
    Controllers --> Services

    Services --> ORM
    Services --> SQL
    Services --> Geo

    ORM --> DB
    SQL --> DB
    Geo --> External
```

## Architecture Description

Qaryati uses a modular backend architecture.

- **Client:** Sends HTTP requests to the REST API.
- **Routes:** Define API endpoints.
- **Middleware:** Handles authentication and authorization.
- **Controllers:** Process requests and return responses.
- **Services:** Implement application business logic.
- **Prisma ORM:** Handles structured database operations.
- **Parameterized SQL:** Supports optimized database queries.
- **PostgreSQL:** Stores village data and related records.
- **Geocoding Integration:** Retrieves geographic information from an external API.

Docker Compose is used to run the backend and PostgreSQL services.
