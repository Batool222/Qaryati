import { db } from "../../prisma/db";

export type CulturalHeritageChanges = {
  name?: string;
  category?: string;
  description?: string | null;
  sourceId?: number | null;
};

export const culturalHeritageService = {
  async getByVillage(villageId: number) {
    const village = await db.orm.public.Village.where({ id: villageId }).first();
    if (!village) throw new Error("VILLAGE_NOT_FOUND");
    return db.orm.public.CulturalHeritage.where({ villageId }).all();
  },

  async getById(id: number) {
    return db.orm.public.CulturalHeritage.where({ id }).first();
  },

  async create(
    villageId: number,
    name: string,
    category: string,
    userId: number,
    description?: string,
    sourceId?: number
  ) {
    return db.transaction(async (tx) => {
      const village = await tx.orm.public.Village.where({ id: villageId }).first();
      if (!village) throw new Error("VILLAGE_NOT_FOUND");
      if (sourceId !== undefined) {
        const source = await tx.orm.public.Source.where({ id: sourceId }).first();
        if (!source) throw new Error("SOURCE_NOT_FOUND");
      }
      const record = await tx.orm.public.CulturalHeritage.create({
        villageId, name, category,
        ...(description !== undefined ? { description } : {}),
        ...(sourceId !== undefined ? { sourceId } : {})
      });
      await tx.orm.public.AuditLog.create({
        userId, villageId, action: "CREATE", entityType: "CulturalHeritage",
        entityId: record.id,
        newValue: { name: record.name, category: record.category, description: record.description, sourceId: record.sourceId }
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
              reason: "Dependent cultural-heritage record changed"
            }
          });
        }
      }

      return record;
    });
  },

  async update(id: number, changes: CulturalHeritageChanges, userId: number) {
    return db.transaction(async (tx) => {
      const before = await tx.orm.public.CulturalHeritage.where({ id }).first();
      if (!before) throw new Error("HERITAGE_NOT_FOUND");
      if (typeof changes.sourceId === "number") {
        const source = await tx.orm.public.Source.where({ id: changes.sourceId }).first();
        if (!source) throw new Error("SOURCE_NOT_FOUND");
      }
      const record = await tx.orm.public.CulturalHeritage.where({ id }).update(changes);
      if (!record) throw new Error("HERITAGE_NOT_FOUND");
      await tx.orm.public.AuditLog.create({
        userId, villageId: before.villageId, action: "UPDATE", entityType: "CulturalHeritage",
        entityId: id,
        oldValue: { name: before.name, category: before.category, description: before.description, sourceId: before.sourceId },
        newValue: { name: record.name, category: record.category, description: record.description, sourceId: record.sourceId }
      });
      // A child-record mutation invalidates the parent village approval atomically.
      // The audit record explains why the status was reopened.
      const impactedVillageIds = [before.villageId];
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
              reason: "Dependent cultural-heritage record changed"
            }
          });
        }
      }

      return record;
    });
  },

  async delete(id: number, userId: number) {
    return db.transaction(async (tx) => {
      const before = await tx.orm.public.CulturalHeritage.where({ id }).first();
      if (!before) throw new Error("HERITAGE_NOT_FOUND");
      await tx.orm.public.AuditLog.create({
        userId, villageId: before.villageId, action: "DELETE", entityType: "CulturalHeritage",
        entityId: id,
        oldValue: { name: before.name, category: before.category, description: before.description, sourceId: before.sourceId }
      });
      await tx.orm.public.CulturalHeritage.where({ id }).delete();
      // A child-record mutation invalidates the parent village approval atomically.
      // The audit record explains why the status was reopened.
      const impactedVillageIds = [before.villageId];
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
              reason: "Dependent cultural-heritage record changed"
            }
          });
        }
      }

      return before;
    });
  }
};
