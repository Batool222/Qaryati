
import { db } from "../../prisma/db";

export const villageRelationshipService = {
  // GET all incoming and outgoing relationships
  async getByVillage(villageId: number) {
    const village = await db.orm.public.Village
      .where({ id: villageId })
      .first();

    if (!village) {
      throw new Error("VILLAGE_NOT_FOUND");
    }

    const outgoing = await db.orm.public.VillageRelationship
      .where({ fromVillageId: villageId })
      .all();

    const incoming = await db.orm.public.VillageRelationship
      .where({ toVillageId: villageId })
      .all();

    return [
      ...outgoing.map((item) => ({
        ...item,
        direction: "OUTGOING"
      })),
      ...incoming.map((item) => ({
        ...item,
        direction: "INCOMING"
      }))
    ];
  },

  // GET relationship by ID
  async getById(id: number) {
    return await db.orm.public.VillageRelationship
      .where({ id })
      .first();
  },

  // CREATE relationship + AuditLog
  async create(
    fromVillageId: number,
    toVillageId: number,
    type: string,
    userId: number,
    description?: string
  ) {
    if (fromVillageId === toVillageId) {
      throw new Error("SAME_VILLAGE");
    }

    return await db.transaction(async (tx) => {
      const fromVillage = await tx.orm.public.Village
        .where({ id: fromVillageId })
        .first();

      const toVillage = await tx.orm.public.Village
        .where({ id: toVillageId })
        .first();

      if (!fromVillage || !toVillage) {
        throw new Error("VILLAGE_NOT_FOUND");
      }

      const existing = await tx.orm.public.VillageRelationship
        .where({ fromVillageId, toVillageId, type })
        .first();

      if (existing) {
        throw new Error("RELATIONSHIP_ALREADY_EXISTS");
      }

      const record = await tx.orm.public.VillageRelationship.create({
        fromVillageId,
        toVillageId,
        type,
        ...(description !== undefined ? { description } : {})
      });

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: fromVillageId,
        action: "CREATE",
        entityType: "VillageRelationship",
        entityId: record.id,
        newValue: {
          fromVillageId: record.fromVillageId,
          toVillageId: record.toVillageId,
          type: record.type,
          description: record.description
        }
      });

      // A child-record mutation invalidates the parent village approval atomically.
      // The audit record explains why the status was reopened.
      const impactedVillageIds = Array.from(new Set([fromVillageId, toVillageId]));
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
              reason: "Dependent village-relationship record changed"
            }
          });
        }
      }

      return record;
    });
  },

  // UPDATE relationship + AuditLog
  async update(
    id: number,
    type: string,
    userId: number,
    description?: string
  ) {
    return await db.transaction(async (tx) => {
      const existing = await tx.orm.public.VillageRelationship
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("RELATIONSHIP_NOT_FOUND");
      }

      const duplicate = await tx.orm.public.VillageRelationship
        .where({
          fromVillageId: existing.fromVillageId,
          toVillageId: existing.toVillageId,
          type
        })
        .first();

      if (duplicate && duplicate.id !== id) {
        throw new Error("RELATIONSHIP_ALREADY_EXISTS");
      }

      const record = await tx.orm.public.VillageRelationship
        .where({ id })
        .update({
          type,
          ...(description !== undefined ? { description } : {})
        });

      if (!record) {
        throw new Error("RELATIONSHIP_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.fromVillageId,
        action: "UPDATE",
        entityType: "VillageRelationship",
        entityId: id,
        oldValue: {
          type: existing.type,
          description: existing.description
        },
        newValue: {
          type: record.type,
          description: record.description
        }
      });

      // A child-record mutation invalidates the parent village approval atomically.
      // The audit record explains why the status was reopened.
      const impactedVillageIds = Array.from(new Set([existing.fromVillageId, existing.toVillageId]));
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
              reason: "Dependent village-relationship record changed"
            }
          });
        }
      }

      return record;
    });
  },

  // DELETE relationship + AuditLog
  async delete(id: number, userId: number) {
    return await db.transaction(async (tx) => {
      const existing = await tx.orm.public.VillageRelationship
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("RELATIONSHIP_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.fromVillageId,
        action: "DELETE",
        entityType: "VillageRelationship",
        entityId: id,
        oldValue: {
          fromVillageId: existing.fromVillageId,
          toVillageId: existing.toVillageId,
          type: existing.type,
          description: existing.description
        }
      });

      await tx.orm.public.VillageRelationship
        .where({ id })
        .delete();

      // A child-record mutation invalidates the parent village approval atomically.
      // The audit record explains why the status was reopened.
      const impactedVillageIds = Array.from(new Set([existing.fromVillageId, existing.toVillageId]));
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
              reason: "Dependent village-relationship record changed"
            }
          });
        }
      }

      return existing;
    });
  }
};
