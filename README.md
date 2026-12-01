# Qaryati – Palestinian Villages Knowledge Platform

## 1. Project Overview

Qaryati is a RESTful backend platform designed to organize, manage, and provide access to structured information about Palestinian villages.

The platform supports village profiles, population statistics, historical events, landmarks, agriculture, public facilities, and information sources.

It provides authenticated access, role-based authorization, audit logging, geocoding integration, and API endpoints for retrieving and maintaining village information.

## 2. Objectives

- Centralize Palestinian village information in a relational database.
- Provide RESTful APIs for accessing and managing village records.
- Support search, filtering, sorting, and pagination.
- Maintain historical, demographic, geographical, and cultural information.
- Protect modification operations using authentication and authorization.
- Track data changes using audit logs.
- Integrate an external geocoding service.
- Support automated testing, containerized deployment, and performance evaluation.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Language | TypeScript |
| Framework | Express.js |
| Database | PostgreSQL |
| ORM | Prisma ORM |
| Database optimization | Parameterized SQL using pg |
| Authentication | JWT |
| Password hashing | bcrypt |
| Containerization | Docker and Docker Compose |
| Automated testing | Vitest and Supertest |
| Load testing | Grafana k6 |
| Version control | Git |

## 4. System Architecture

Qaryati follows a modular backend architecture that separates HTTP routing, request handling, business logic, database access, and cross-cutting security concerns.

The main components are:

- **Routes:** Define API endpoints and connect them to controllers.
- **Controllers:** Process HTTP requests and construct responses.
- **Services:** Implement application business logic and database operations.
- **Middleware:** Handle authentication, authorization, and other request processing.
- **Database layer:** Uses Prisma ORM and parameterized SQL queries to communicate with PostgreSQL.
- **External integration:** Communicates with a geocoding service.

Typical request flow:

Client → Express Route → Middleware → Controller → Service → PostgreSQL

Separating these responsibilities improves maintainability, testing, and future extensibility.

## 5. Main Functional Modules

| Module | Purpose |
|---|---|
| Authentication | User authentication and protected access |
| Villages | Village management, search, filtering, sorting, and pagination |
| Population | Demographic and population records |
| History | Historical events and information |
| Landmarks | Heritage sites and landmarks |
| Agriculture | Agricultural information |
| Facilities | Public and community facilities |
| Sources | Information sources and provenance |
| Geocoding | External geographic location lookup |
| Audit Logging | Recording modifications for accountability |
| Village Names | Historical and alternate names with source references |
| Village Relationships | Nearby and related village links |
| Cultural Heritage | Traditional food, crafts, customs, folklore and events with optional sources |

## 6. API Overview

API version prefix: `/api/v1`

| Endpoint group | Description |
|---|---|
| `/api/v1/health` | Application health status |
| `/api/v1/auth` | Authentication |
| `/api/v1/villages` | Village resources |
| Other `/api/v1` routes | Population, history, landmarks, agriculture, facilities, sources, and geocoding |

### Village Listing Example

`GET /api/v1/villages?page=1&limit=10&sortBy=nameArabic&order=asc`

Supported village listing parameters include:

- `search`
- `governorate`
- `sortBy`
- `order`
- `page`
- `limit`

Pagination limits are validated, with a maximum page size of 100.

### Health Check

`GET /api/v1/health`

Expected response:

```json
{
  "success": true,
  "message": "Qaryati API is running",
  "status": "healthy"
}
```

## 7. Database Design

PostgreSQL is the relational database management system used by Qaryati.

The database includes tables for village records, user accounts, demographic information, historical events, landmarks, agriculture, facilities, sources, and audit logs.

Relationships and foreign keys help maintain referential integrity.

Database indexes support commonly accessed fields, including village IDs, governorates, and Arabic village names.

Prisma ORM is used for structured database access and transactional operations.

Parameterized native SQL is also used for optimized village listing queries.

## 8. Authentication and Authorization

Qaryati uses JWT-based authentication and role-based access control.

Application roles include:

- **ADMIN**
- **EDITOR**
- **VIEWER**

Protected operations require authenticated access and appropriate permissions.

Passwords are hashed using bcrypt.

Database and application credentials are configured through environment variables rather than being stored directly in the application source code.

## 9. Audit Logging and Transactions

The system records changes to managed data through audit logs.

Audit records may include:

- User responsible for the operation
- Operation type: CREATE, UPDATE, or DELETE
- Entity type and identifier
- Previous values
- Updated values
- Timestamp

Database transactions group related changes to preserve consistency.

For example, village creation and its corresponding audit entry are handled within a transaction.

## 10. External API Integration

Qaryati integrates with OpenStreetMap Nominatim for geographic search.

The geocoding implementation includes caching and request throttling to reduce unnecessary external API calls.

External requests depend on network availability and the remote service.
### Geocoding Reliability and Provider Policy

Qaryati integrates with OpenStreetMap Nominatim through an isolated geocoding service.

The integration implements an 8-second request timeout, a 24-hour in-memory response cache, and a serialized request queue with at least 1.1 seconds between outbound requests.

Automatic retries are intentionally disabled. Retrying failed requests, especially HTTP 429 responses, could increase the load on the public provider or violate its usage restrictions. Instead, unavailable provider responses are handled gracefully, and the API returns HTTP 503.

The application identifies itself through a configurable User-Agent. Geographic search results retain provider attribution.

The public Nominatim service is used for limited, user-triggered requests, not bulk geocoding or autocomplete. Rate limiting and caching are currently process-local and would require shared coordination in a multi-instance deployment.

Provider usage policy: https://operations.osmfoundation.org/policies/nominatim/

## 11. Installation and Development

### Prerequisites

- Node.js and npm
- Docker and Docker Compose
- Git

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a local `.env` file and configure the required variables, including:

```dotenv
PORT=3000
DATABASE_URL=<your-postgresql-connection-url>
JWT_SECRET=<your-secret>
POSTGRES_PASSWORD=<your-database-password>
```

Replace all placeholders with appropriate local values.

Do not commit `.env` files or real secrets to version control.

### Start the Development Server

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Start the Compiled Application

```bash
npm run start
```

## 12. Docker Deployment

The project contains a `Dockerfile` and a `docker-compose.yml` configuration. The `app` service runs `npx prisma db migrate && npm run start` after the PostgreSQL health check. This requires the `migrations/` directory to be included in the submitted source archive.

The Compose environment includes:

- A PostgreSQL database service
- A backend application service
- A persistent PostgreSQL volume
- A database health check

### Build and Start

Copy `.env.example` to `.env` and configure secrets before starting. Include the `migrations/` directory in the repository or source archive.

```bash
docker compose up -d --build
```

### Verify Deployment

The Dockerized backend is exposed at:

`http://localhost:3001`

Health endpoint:

`http://localhost:3001/api/v1/health`

### View Container Status

```bash
docker compose ps
```

The PostgreSQL service uses a persistent Docker volume. Deleting the volume may permanently remove database records.

## 13. Automated Testing

The project uses Vitest and Supertest to test API responses and access controls.

The current automated test suite covers:

- Health check response
- Unknown endpoints
- Unauthorized village creation
- Invalid village identifiers
- Invalid source identifiers
- Invalid facility identifiers
- Unauthorized source creation
- Unauthorized source deletion

### Run Tests

```bash
npm test
```

Latest user-reported test execution (30 Nov 2026): **114 of 114 automated tests passed** across 6 test files. This includes the original 40 cases and 74 additional RBAC regression checks covering anonymous 401 rejection, VIEWER 403 rejection, EDITOR denial of delete and verification actions, and an ADMIN authorization-to-validation check. These do not prove successful ADMIN CRUD for every endpoint or complete database-backed end-to-end coverage; separately executed PostgreSQL integration scenarios are described below.

The automated suite primarily verifies HTTP guards, validation and authentication. Separately, manual PostgreSQL-backed integration checks passed for village create/update/verify/reopen and its AuditLog (test Village #7), cultural heritage CRUD with 3 AuditLog operations, and a verified village reopening on heritage creation. These manual results are not automated tests of every endpoint or role.

## 14. Performance Testing

Grafana k6 is used to measure API latency, throughput, request failures, and performance under concurrent load.

The project includes:

- Controlled read-heavy k6 load test (`performance/read.js`)
- Authenticated village create/update/delete k6 test (`performance/write.js`)
- Village listing optimization benchmarks with 10,000 synthetic rows
- Stored benchmark baselines and final k6 results, including failed runs

Performance scripts and reports are available in the `performance/` directory.

### Evidence-Based Optimization

The initial village listing implementation retrieved every village record from PostgreSQL before filtering, sorting, and paginating in JavaScript.

The optimized implementation performs these operations in PostgreSQL using parameterized SQL queries with `WHERE`, `ORDER BY`, `LIMIT`, and `OFFSET`.

The optimization was measured using a separate performance database containing **10,000 synthetic village records**.

| Metric | Before | After |
|---|---:|---:|
| Average response time | 500.03 ms | 4.95 ms |
| p95 latency | 864.69 ms | 6.45 ms |
| Throughput | 3.76 req/s | 5.49 req/s |
| HTTP request failures | 0% | 0% |

The average response time decreased by approximately **99.01%**, while p95 latency decreased by approximately **99.25%**.

Both listing benchmarks used the same k6 workload configuration: a 40-second ramping test with up to 10 virtual users.

These results demonstrate improvement under the tested conditions. They do not represent the maximum throughput of the application, since the workload includes a one-second delay between iterations.

Benchmark evidence:

- `performance/list-10k-before.json`
- `performance/list-10k-after.json`
- `performance/read-baseline.json`
- `performance/write-baseline.json`

## 15. Security Considerations

Qaryati incorporates several security measures:

- JWT authentication
- Role-based authorization
- Password hashing
- Request validation for selected endpoints
- Parameterized SQL queries to reduce SQL injection risk
- Environment-based secret configuration
- Audit logs for tracking changes
- Express JSON request size limits

Production deployment should additionally enforce HTTPS, restrict database exposure, review CORS policies, and apply appropriate operational monitoring.

## 16. Version Control

The project uses Git for source code management.

Feature branches support isolated development of functionality, tests, and infrastructure changes.

The repository includes Docker configuration, automated tests, and performance evidence.

Pull requests and team contribution history must be demonstrated using a real remote Git repository and PR links; local commits alone do not satisfy the assignment workflow.

## 17. Known Limitations and Future Improvements

Potential future enhancements include:

- Expanded automated database integration tests
- More detailed OpenAPI documentation
- Improved database indexing based on query plans
- Centralized monitoring and structured logging
- Production-specific deployment hardening
- More advanced geographic data visualization
- Additional validation and caching strategies

## 18. Conclusion

Qaryati demonstrates the development of a modular RESTful backend platform for managing Palestinian village information.

The project combines relational data modeling, authenticated APIs, audit logging, external service integration, containerized deployment, automated testing, and measurable performance optimization.

Its modular structure provides a foundation for future improvements and expansion.

## 19. ORM and Raw SQL: Concrete Evidence

- `prisma/db.ts` creates the `@prisma/orm-postgres` database client from the emitted schema contract.
- `prisma/schema.prisma` defines relational entities, foreign keys and indexes; `migrations/app/` contains the reproducible migration history.
- `src/services/cultural-heritage.service.ts`, `src/services/village-relationship.service.ts`, `src/services/population.service.ts` use `db.orm.public.*` CRUD and `db.transaction()` for changes with audit entries.
- `src/services/village.service.ts` uses `sqlPool.query()` and positional `$1` placeholders for database-side search, filters, ordering and pagination; sort identifiers are chosen from a whitelist, not interpolated from unchecked user strings.
- The 10k-row k6 comparison in `performance/list-10k-before.json` and `performance/list-10k-after.json` justifies the chosen raw SQL query.

## 20. Data Quality and Conflicting Evidence Policy

- Population records retain their year and source reference. Conflicting values from different sources should be stored as separate records rather than silently modifying an earlier record. **This is a documented workflow policy; the current database does not enforce a formal review/verification state for each conflicting claim.**
- Village names, historical events, landmarks and cultural heritage may reference a `Source`; source metadata includes title, publisher, author, URL and year where provided.
- Public reads are permitted; ADMIN/EDITOR roles manage most data; deletion is generally ADMIN only. See the OpenAPI path-specific security requirements.
- Village has `verificationStatus` (default `DRAFT`) in the schema. ADMIN-only `PATCH /api/v1/villages/:id/verification` accepts `VERIFIED` or `REJECTED` with a reason; the decision and AuditLog are transactional. Subsequent edits to the village and implemented child resources reopen the village to `DRAFT`, with audit entries. A real PostgreSQL test verified this behavior for cultural heritage; not every child resource has been individually integration-tested.
- Changes to managed records are captured in `AuditLog`, with actor, entity, before/after values where implemented. Audit entries identify data changes, but they are not cryptographic evidence.
- Missing or uncertain historical claims should stay unverified and cite evidence where available; avoid entering guessed facts as confirmed village data.

## 21. Reproducibility and Delivery Checklist

1. Copy `.env.example` to `.env` and configure `POSTGRES_PASSWORD`, `JWT_SECRET` (at least 32 characters), and `DATABASE_URL`. For local development use `localhost:5433`; for Docker app use the compose-provided `db:5432` URL.
2. `docker compose up -d db` to start the database.
3. Make sure `migrations/` is included in the delivered repository. With the current Compose configuration, the `app` container automatically runs `npx prisma db migrate` before starting the API. For host-only development, run the migration command separately if needed.
4. `docker compose up -d --build` to run the application; verify `http://localhost:3001/api/v1/health`.
5. `npm run build`; `npm test`; validate `docs/openapi.yaml`; inspect migration status with `npx prisma migration status`.
6. Never submit `.env`, database dumps, access tokens, password reset files, or the `.git` object database in a distributable ZIP. Commit the source/migrations/docs on a feature branch and open a real GitHub PR before final delivery.

**Remaining limitations:** Automated tests emphasize HTTP guards and mocked geocoding; manual database integration checks cover selected workflows but not every endpoint. Claim-level adjudication of conflicting historical or demographic sources is a documented policy, not a complete per-claim approval system. Endpoint schemas and response structures should be checked against their controllers.
