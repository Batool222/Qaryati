
import { db } from "../../prisma/db";

export type FacilityChanges = {
  name?: string;
  type?: string;
  description?: string | null;
};

export const facilityService = {
  // GET all facilities for a village
  async getByVillage(villageId: number) {
    return await db.orm.public.Facility
      .where({ villageId })
      .all();
  },

  // GET facility by ID
  async getById(id: number) {
    return await db.orm.public.Facility
      .where({ id })
      .first();
  },

  // CREATE facility + Audit Log
  async create(
    villageId: number,
    name: string,
    type: string,
    userId: number,
    description?: string
  ) {
    return await db.transaction(async (tx) => {
      const village = await tx.orm.public.Village
        .where({ id: villageId })
        .first();

      if (!village) {
        throw new Error("VILLAGE_NOT_FOUND");
      }

      const facility = await tx.orm.public.Facility.create({
        villageId,
        name,
        type,
        ...(description !== undefined ? { description } : {})
      });

      await tx.orm.public.AuditLog.create({
        userId,
        villageId,
        action: "CREATE",
        entityType: "Facility",
        entityId: facility.id,
        newValue: {
          name: facility.name,
          type: facility.type,
          description: facility.description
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
              reason: "Dependent facility record changed"
            }
          });
        }
      }

      return facility;
    });
  },

  // UPDATE facility + Audit Log
  async update(
    id: number,
    changes: FacilityChanges,
    userId: number
  ) {
    return await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Facility
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("FACILITY_NOT_FOUND");
      }

      const facility = await tx.orm.public.Facility
        .where({ id })
        .update(changes);

      if (!facility) {
        throw new Error("FACILITY_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "UPDATE",
        entityType: "Facility",
        entityId: id,
        oldValue: {
          name: existing.name,
          type: existing.type,
          description: existing.description
        },
        newValue: {
          name: facility.name,
          type: facility.type,
          description: facility.description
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
              reason: "Dependent facility record changed"
            }
          });
        }
      }

      return facility;
    });
  },

  // DELETE facility + Audit Log
  async delete(id: number, userId: number) {
    return await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Facility
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("FACILITY_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "DELETE",
        entityType: "Facility",
        entityId: id,
        oldValue: {
          name: existing.name,
          type: existing.type,
          description: existing.description
        }
      });

      await tx.orm.public.Facility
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
              reason: "Dependent facility record changed"
            }
          });
        }
      }

      return existing;
    });
  }
};
