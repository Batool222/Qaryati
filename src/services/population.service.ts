
import { db } from "../../prisma/db";

export const populationService = {

  // GET population history for a village
  async getByVillage(villageId: number) {
    const records = await db.orm.public.PopulationRecord
      .where({ villageId })
      .all();

    return records.sort((a, b) => a.year - b.year);
  },

  // GET population record by ID
  async getById(id: number) {
    return await db.orm.public.PopulationRecord
      .where({ id })
      .first();
  },

  // CREATE population record + Audit Log
  async create(
    villageId: number,
    year: number,
    population: number,
    sourceId: number,
    userId: number,
    notes?: string
  ) {
    return await db.transaction(async (tx) => {

      const village = await tx.orm.public.Village
        .where({ id: villageId })
        .first();

      if (!village) {
        throw new Error("VILLAGE_NOT_FOUND");
      }

      const source = await tx.orm.public.Source
        .where({ id: sourceId })
        .first();

      if (!source) {
        throw new Error("SOURCE_NOT_FOUND");
      }

      const record = await tx.orm.public.PopulationRecord.create({
        villageId,
        year,
        population,
        sourceId,
        ...(notes !== undefined ? { notes } : {})
      });

      await tx.orm.public.AuditLog.create({
        userId,
        villageId,
        action: "CREATE",
        entityType: "PopulationRecord",
        entityId: record.id,
        newValue: {
          year: record.year,
          population: record.population,
          sourceId: record.sourceId,
          notes: record.notes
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
              reason: "Dependent population record changed"
            }
          });
        }
      }

      return record;
    });
  },

  // UPDATE population record + Audit Log
  async update(
    id: number,
    population: number,
    userId: number
  ) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.PopulationRecord
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("POPULATION_NOT_FOUND");
      }

      const record = await tx.orm.public.PopulationRecord
        .where({ id })
        .update({ population });

      if (!record) {
        throw new Error("POPULATION_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "UPDATE",
        entityType: "PopulationRecord",
        entityId: id,
        oldValue: {
          population: existing.population
        },
        newValue: {
          population: record.population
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
              reason: "Dependent population record changed"
            }
          });
        }
      }

      return record;
    });
  },

  // DELETE population record + Audit Log
  async delete(id: number, userId: number) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.PopulationRecord
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("POPULATION_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "DELETE",
        entityType: "PopulationRecord",
        entityId: id,
        oldValue: {
          year: existing.year,
          population: existing.population,
          sourceId: existing.sourceId,
          notes: existing.notes
        }
      });

      await tx.orm.public.PopulationRecord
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
              reason: "Dependent population record changed"
            }
          });
        }
      }

      return existing;
    });
  }
};
