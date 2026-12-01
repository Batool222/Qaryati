
import { db } from "../../prisma/db";

export const villageNameService = {

  // GET all alternative/historical names of a village
  async getByVillage(villageId: number) {
    return await db.orm.public.VillageName
      .where({ villageId })
      .all();
  },

  // GET a village name by ID
  async getById(id: number) {
    return await db.orm.public.VillageName
      .where({ id })
      .first();
  },

  // CREATE village name with audit logging
  async create(
    villageId: number,
    name: string,
    type: string,
    userId: number,
    language?: string,
    sourceId?: number
  ) {
    return await db.transaction(async (tx) => {

      const village = await tx.orm.public.Village
        .where({ id: villageId })
        .first();

      if (!village) {
        throw new Error("VILLAGE_NOT_FOUND");
      }

      if (sourceId !== undefined) {
        const source = await tx.orm.public.Source
          .where({ id: sourceId })
          .first();

        if (!source) {
          throw new Error("SOURCE_NOT_FOUND");
        }
      }

      const record = await tx.orm.public.VillageName.create({
        villageId,
        name,
        type,
        ...(language !== undefined ? { language } : {}),
        ...(sourceId !== undefined ? { sourceId } : {})
      });

      await tx.orm.public.AuditLog.create({
        userId,
        villageId,
        action: "CREATE",
        entityType: "VillageName",
        entityId: record.id,
        newValue: {
          name: record.name,
          type: record.type,
          language: record.language,
          sourceId: record.sourceId
        }
      });

      // A child-record mutation invalidates the parent village approval atomically.
      // The audit record explains why the status was reopened.
      const impactedVillageIds = [villageId];
      for (const impactedVillageId of impactedVillageIds) {
        const parentVillage = await tx.orm.public.Village
          .where({ id: impactedVillageId })
          .first();
        if (parentVillage && parentVillage.verificationStatus !== "DRAFT") {
          await tx.orm.public.Village.where({ id: impactedVillageId })
            .update({ verificationStatus: "DRAFT" });
          await tx.orm.public.AuditLog.create({
            userId,
            villageId: impactedVillageId,
            action: "REOPEN",
            entityType: "Village",
            entityId: impactedVillageId,
            oldValue: { verificationStatus: parentVillage.verificationStatus },
            newValue: {
              verificationStatus: "DRAFT",
              reason: "Dependent village-name record changed"
            }
          });
        }
      }

      return record;
    });
  },

  // UPDATE village name with audit logging
  async update(
    id: number,
    name: string,
    userId: number
  ) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.VillageName
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("VILLAGE_NAME_NOT_FOUND");
      }

      const record = await tx.orm.public.VillageName
        .where({ id })
        .update({ name });

      if (!record) {
        throw new Error("VILLAGE_NAME_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "UPDATE",
        entityType: "VillageName",
        entityId: id,
        oldValue: {
          name: existing.name
        },
        newValue: {
          name: record.name
        }
      });

      // A child-record mutation invalidates the parent village approval atomically.
      // The audit record explains why the status was reopened.
      const impactedVillageIds = [existing.villageId];
      for (const impactedVillageId of impactedVillageIds) {
        const parentVillage = await tx.orm.public.Village
          .where({ id: impactedVillageId })
          .first();
        if (parentVillage && parentVillage.verificationStatus !== "DRAFT") {
          await tx.orm.public.Village.where({ id: impactedVillageId })
            .update({ verificationStatus: "DRAFT" });
          await tx.orm.public.AuditLog.create({
            userId,
            villageId: impactedVillageId,
            action: "REOPEN",
            entityType: "Village",
            entityId: impactedVillageId,
            oldValue: { verificationStatus: parentVillage.verificationStatus },
            newValue: {
              verificationStatus: "DRAFT",
              reason: "Dependent village-name record changed"
            }
          });
        }
      }

      return record;
    });
  },

  // DELETE village name with audit logging
  async delete(id: number, userId: number) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.VillageName
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("VILLAGE_NAME_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "DELETE",
        entityType: "VillageName",
        entityId: id,
        oldValue: {
          name: existing.name,
          type: existing.type,
          language: existing.language,
          sourceId: existing.sourceId
        }
      });

      await tx.orm.public.VillageName
        .where({ id })
        .delete();

      // A child-record mutation invalidates the parent village approval atomically.
      // The audit record explains why the status was reopened.
      const impactedVillageIds = [existing.villageId];
      for (const impactedVillageId of impactedVillageIds) {
        const parentVillage = await tx.orm.public.Village
          .where({ id: impactedVillageId })
          .first();
        if (parentVillage && parentVillage.verificationStatus !== "DRAFT") {
          await tx.orm.public.Village.where({ id: impactedVillageId })
            .update({ verificationStatus: "DRAFT" });
          await tx.orm.public.AuditLog.create({
            userId,
            villageId: impactedVillageId,
            action: "REOPEN",
            entityType: "Village",
            entityId: impactedVillageId,
            oldValue: { verificationStatus: parentVillage.verificationStatus },
            newValue: {
              verificationStatus: "DRAFT",
              reason: "Dependent village-name record changed"
            }
          });
        }
      }

      return existing;
    });
  }
};
