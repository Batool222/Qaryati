# ADR-003: JWT Authentication, Role-Based Access Control, and Audit Logging

**Status:** Accepted  
**Project:** Qaryati

## Context

Qaryati allows users to access village information while restricting modifications to authorized users.

The platform also requires traceability of changes to important records.

## Decision

Implement JWT-based authentication with role-based access control.

The system defines three roles:

- **ADMIN:** Administrative permissions.
- **EDITOR:** Authorized content management.
- **VIEWER:** Read-oriented access.

Use bcrypt for password hashing.

Record important CREATE, UPDATE, and DELETE operations using an AuditLog entity.

Use database transactions to keep record modifications and audit entries consistent.

## Alternatives Considered

- **Unrestricted API access:** Rejected because it would allow unauthorized modifications.
- **Session-based authentication:** A viable alternative, but JWT was selected for the current API design.
- **Logging only to console:** Insufficient for persistent, structured change history.

## Consequences

**Benefits:**
- Protected modification endpoints.
- Clear separation of permissions.
- Traceable record changes.
- Improved accountability.
- Consistency between modifications and audit entries.

**Trade-offs:**
- Additional middleware and security logic.
- JWT signing keys require secure management.
- Audit records increase database storage usage.

## Conclusion

JWT authentication, role-based authorization, and transactional audit logging support the security and accountability requirements of Qaryati.