# ADR-002: PostgreSQL, Prisma ORM, and Parameterized SQL

**Status:** Accepted  
**Project:** Qaryati

## Context

Qaryati stores related entities with foreign-key relationships, including villages, demographic records, cultural information, sources, and audit logs.

The system requires relational integrity, transactional updates, indexed lookups, and efficient retrieval of paginated data.

## Decision

Use PostgreSQL as the relational database and Prisma ORM for application data operations.

Use database transactions for operations that modify application records and their corresponding audit logs.

Use parameterized SQL queries for performance-sensitive village listing operations, including filtering, sorting, and pagination.

## Alternatives Considered

- **MongoDB:** Flexible document storage but less suitable for the project's relational structure.
- **Only ORM queries:** Simpler abstraction but not chosen for the optimized listing implementation.
- **Only raw SQL:** Offers control but increases manual query maintenance.

## Consequences

**Benefits:**
- Strong relational integrity.
- Transaction support.
- Database indexing.
- Reduced unnecessary data retrieval.
- SQL injection protection through parameterized values.

**Trade-offs:**
- Maintaining both ORM and SQL-based access approaches.
- PostgreSQL-specific SQL may reduce portability.
- SQL query changes require additional testing.

## Performance Evidence

A k6 benchmark using 10,000 synthetic village records compared the original in-memory implementation with database-level query processing.

| Metric | Before | After |
|---|---:|---:|
| Average latency | 500.03 ms | 4.95 ms |
| p95 latency | 864.69 ms | 6.45 ms |
| Request failure rate | 0% | 0% |

The optimized implementation reduced average response time by approximately 99.01% under the tested workload.

## Conclusion

Combining PostgreSQL, Prisma ORM, and parameterized SQL provides a practical balance of maintainability, correctness, and performance.