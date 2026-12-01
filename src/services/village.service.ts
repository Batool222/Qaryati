
import { db } from "../../prisma/db";
import { sqlPool } from "../config/sql.pool";
import type { VillageChanges } from "../validation/village.validation";

interface VillageQueryOptions {
  search?: string;
  governorate?: string;
  sortBy?: "id" | "nameArabic";
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export const villageService = {

  // GET ALL + Search + Filter + Sort + Pagination
  // Optimized: Database-level queries instead of in-memory processing
  async getAll(options: VillageQueryOptions = {}) {
    const {
      search,
      governorate,
      sortBy = "id",
      order = "asc",
      page = 1,
      limit = 10
    } = options;

    const conditions: string[] = [];
    const params: (string | number)[] = [];

    // Search by Arabic or English name
    if (search) {
      params.push(`%${search}%`);

      const index = params.length;

      conditions.push(
        `("nameArabic" ILIKE $${index} OR "nameEnglish" ILIKE $${index})`
      );
    }

    // Filter by governorate
    if (governorate) {
      params.push(governorate);

      conditions.push(
        `LOWER("governorate") = LOWER($${params.length})`
      );
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    // Whitelist allowed sorting fields
    const sortColumn =
      sortBy === "nameArabic"
        ? '"nameArabic"'
        : '"id"';

    const sortDirection =
      order === "desc"
        ? "DESC"
        : "ASC";

    // Count all matching villages
    const countResult = await sqlPool.query(
      `
      SELECT COUNT(*) AS total
      FROM "Village"
      ${whereClause}
      `,
      params
    );

    const total = Number(countResult.rows[0].total);

    // Pagination inside PostgreSQL
    const offset = (page - 1) * limit;

    const rowsResult = await sqlPool.query(
      `
      SELECT *
      FROM "Village"
      ${whereClause}
      ORDER BY ${sortColumn} ${sortDirection}, "id" ASC
      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
      `,
      [...params, limit, offset]
    );

    return {
      data: rowsResult.rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  },

  // GET Village By ID
  async getById(id: number) {
    return await db.orm.public.Village
      .where({ id })
      .first();
  },

  // CREATE Village + Audit Log
  async create(
    nameArabic: string,
    governorate: string,
    nameEnglish: string | undefined,
    userId: number
  ) {
    return await db.transaction(async (tx) => {
      const village = await tx.orm.public.Village.create({
        nameArabic,
        governorate,
        ...(nameEnglish !== undefined
          ? { nameEnglish }
          : {})
      });

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: village.id,
        action: "CREATE",
        entityType: "Village",
        entityId: village.id,
        newValue: {
          nameArabic: village.nameArabic,
          nameEnglish: village.nameEnglish,
          governorate: village.governorate
        }
      });

      return village;
    });
  },

  // PATCH Village + atomic AuditLog, only the editable fields change.
  async update(id: number, changes: VillageChanges, userId: number) {
    return await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Village.where({ id }).first();
      if (!existing) throw new Error("VILLAGE_NOT_FOUND");

      const changed: VillageChanges = {};
      const before: Record<string, string | number | null> = {};
      const after: Record<string, string | number | null> = {};
      for (const [key, value] of Object.entries(changes)) {
        const oldValue = existing[key as keyof VillageChanges];
        if (oldValue !== value) {
          (changed as Record<string, unknown>)[key] = value;
          before[key] = oldValue as string | number | null;
          after[key] = value;
        }
      }
      // No-op requests must not produce misleading change history.
      if (Object.keys(changed).length === 0) return existing;

      // Any actual village edit invalidates previously reviewed information.
      // Record the status transition in the same audit event and transaction.
      if (existing.verificationStatus !== "DRAFT") {
        before.verificationStatus = existing.verificationStatus;
        after.verificationStatus = "DRAFT";
      }
      const village = await tx.orm.public.Village.where({ id }).update({
        ...changed,
        verificationStatus: "DRAFT"
      });
      if (!village) throw new Error("VILLAGE_NOT_FOUND");

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: id,
        action: "UPDATE",
        entityType: "Village",
        entityId: id,
        oldValue: before,
        newValue: after
      });
      return village;
    });
  },

  // DELETE Village + Audit Log
  async delete(id: number, userId: number) {
    return await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Village
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("VILLAGE_NOT_FOUND");
      }

      // Record deletion before removing the village
      await tx.orm.public.AuditLog.create({
        userId,
        villageId: id,
        action: "DELETE",
        entityType: "Village",
        entityId: id,
        oldValue: {
          nameArabic: existing.nameArabic,
          nameEnglish: existing.nameEnglish,
          governorate: existing.governorate
        }
      });

      await tx.orm.public.Village
        .where({ id })
        .delete();

      return existing;
    });
  }
};
