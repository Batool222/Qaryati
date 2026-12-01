
import { db } from "../../prisma/db";

export type AgricultureChanges = {
  productName?: string;
  category?: string | null;
  description?: string | null;
};

export const agricultureService = {

  // GET agricultural products for a village
  async getByVillage(villageId: number) {
    return await db.orm.public.Agriculture
      .where({ villageId })
      .all();
  },

  // GET agricultural product by ID
  async getById(id: number) {
    return await db.orm.public.Agriculture
      .where({ id })
      .first();
  },

  // CREATE agricultural product + Audit Log
  async create(
    villageId: number,
    productName: string,
    userId: number,
    category?: string,
    description?: string
  ) {
    return await db.transaction(async (tx) => {

      const village = await tx.orm.public.Village
        .where({ id: villageId })
        .first();

      if (!village) {
        throw new Error("VILLAGE_NOT_FOUND");
      }

      const product = await tx.orm.public.Agriculture.create({
        villageId,
        productName,
        ...(category !== undefined ? { category } : {}),
        ...(description !== undefined ? { description } : {})
      });

      await tx.orm.public.AuditLog.create({
        userId,
        villageId,
        action: "CREATE",
        entityType: "Agriculture",
        entityId: product.id,
        newValue: {
          productName: product.productName,
          category: product.category,
          description: product.description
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
              reason: "Dependent agriculture record changed"
            }
          });
        }
      }

      return product;
    });
  },

  // UPDATE agricultural product + Audit Log
  async update(
    id: number,
    changes: AgricultureChanges,
    userId: number
  ) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.Agriculture
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("AGRICULTURE_NOT_FOUND");
      }

      const product = await tx.orm.public.Agriculture
        .where({ id })
        .update(changes);

      if (!product) {
        throw new Error("AGRICULTURE_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "UPDATE",
        entityType: "Agriculture",
        entityId: id,
        oldValue: {
          productName: existing.productName,
          category: existing.category,
          description: existing.description
        },
        newValue: {
          productName: product.productName,
          category: product.category,
          description: product.description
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
              reason: "Dependent agriculture record changed"
            }
          });
        }
      }

      return product;
    });
  },

  // DELETE agricultural product + Audit Log
  async delete(id: number, userId: number) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.Agriculture
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("AGRICULTURE_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "DELETE",
        entityType: "Agriculture",
        entityId: id,
        oldValue: {
          productName: existing.productName,
          category: existing.category,
          description: existing.description
        }
      });

      await tx.orm.public.Agriculture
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
              reason: "Dependent agriculture record changed"
            }
          });
        }
      }

      return existing;
    });
  }
};
