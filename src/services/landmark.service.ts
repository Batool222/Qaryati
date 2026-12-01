
import { db } from "../../prisma/db";

export const landmarkService = {

  // GET landmarks for a village
  async getByVillage(villageId: number) {
    return await db.orm.public.Landmark
      .where({ villageId })
      .all();
  },

  // GET landmark by ID
  async getById(id: number) {
    return await db.orm.public.Landmark
      .where({ id })
      .first();
  },

  // CREATE landmark + Audit Log
  async create(
    villageId: number,
    name: string,
    type: string,
    userId: number,
    description?: string,
    latitude?: number,
    longitude?: number,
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

      const landmark = await tx.orm.public.Landmark.create({
        villageId,
        name,
        type,
        ...(description !== undefined ? { description } : {}),
        ...(latitude !== undefined ? { latitude } : {}),
        ...(longitude !== undefined ? { longitude } : {}),
        ...(sourceId !== undefined ? { sourceId } : {})
      });

      await tx.orm.public.AuditLog.create({
        userId,
        villageId,
        action: "CREATE",
        entityType: "Landmark",
        entityId: landmark.id,
        newValue: {
          name: landmark.name,
          type: landmark.type,
          description: landmark.description,
          latitude: landmark.latitude,
          longitude: landmark.longitude,
          sourceId: landmark.sourceId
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
              reason: "Dependent landmark record changed"
            }
          });
        }
      }

      return landmark;
    });
  },

  // UPDATE landmark + Audit Log
  async update(
    id: number,
    name: string,
    type: string,
    userId: number,
    description?: string
  ) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.Landmark
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("LANDMARK_NOT_FOUND");
      }

      const landmark = await tx.orm.public.Landmark
        .where({ id })
        .update({
          name,
          type,
          ...(description !== undefined ? { description } : {})
        });

      if (!landmark) {
        throw new Error("LANDMARK_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "UPDATE",
        entityType: "Landmark",
        entityId: id,
        oldValue: {
          name: existing.name,
          type: existing.type,
          description: existing.description
        },
        newValue: {
          name: landmark.name,
          type: landmark.type,
          description: landmark.description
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
              reason: "Dependent landmark record changed"
            }
          });
        }
      }

      return landmark;
    });
  },

  // DELETE landmark + Audit Log
  async delete(id: number, userId: number) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.Landmark
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("LANDMARK_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "DELETE",
        entityType: "Landmark",
        entityId: id,
        oldValue: {
          name: existing.name,
          type: existing.type,
          description: existing.description,
          latitude: existing.latitude,
          longitude: existing.longitude,
          sourceId: existing.sourceId
        }
      });

      await tx.orm.public.Landmark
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
              reason: "Dependent landmark record changed"
            }
          });
        }
      }

      return existing;
    });
  }
};
