# ADR-001: Modular Backend Architecture

**Status:** Accepted  
**Project:** Qaryati

## Context

Qaryati manages several interconnected resources, including villages, population records, history, landmarks, agriculture, facilities, and sources.

Combining routing, business logic, and database access in a single module would make the application difficult to maintain, test, and extend.

## Decision

Adopt a modular backend architecture using Node.js, Express.js, and TypeScript.

Responsibilities are separated into:

- Routes for defining endpoints.
- Controllers for handling HTTP requests and responses.
- Services for implementing business logic.
- Middleware for authentication and authorization.
- Database access through Prisma ORM and parameterized SQL.

## Alternatives Considered

- **Monolithic single-file design:** Simpler initially but difficult to maintain as functionality grows.
- **Microservices:** Provides independent deployment but introduces unnecessary complexity for the current project scope.

## Consequences

**Benefits:**
- Better separation of concerns.
- Easier maintenance and debugging.
- Improved testability.
- Easier addition of new modules.

**Trade-offs:**
- Additional files and structure.
- Requires consistency across modules.

## Conclusion

A modular Express backend offers an appropriate balance between simplicity, maintainability, and extensibility for Qaryati.