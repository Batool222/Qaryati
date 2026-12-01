
import { db } from "../../prisma/db";

export const historyService = {

  // GET all historical events for a village
  async getByVillage(villageId: number) {
    const events = await db.orm.public.HistoricalEvent
      .where({ villageId })
      .all();

    return events.sort(
      (a, b) => (a.eventYear ?? 0) - (b.eventYear ?? 0)
    );
  },

  // GET historical event by ID
  async getById(id: number) {
    return await db.orm.public.HistoricalEvent
      .where({ id })
      .first();
  },

  // CREATE historical event + Audit Log
  async create(
    villageId: number,
    title: string,
    description: string,
    userId: number,
    eventYear?: number,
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

      const event = await tx.orm.public.HistoricalEvent.create({
        villageId,
        title,
        description,
        ...(eventYear !== undefined ? { eventYear } : {}),
        ...(sourceId !== undefined ? { sourceId } : {})
      });

      await tx.orm.public.AuditLog.create({
        userId,
        villageId,
        action: "CREATE",
        entityType: "HistoricalEvent",
        entityId: event.id,
        newValue: {
          title: event.title,
          description: event.description,
          eventYear: event.eventYear,
          sourceId: event.sourceId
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
              reason: "Dependent history record changed"
            }
          });
        }
      }

      return event;
    });
  },

  // UPDATE historical event + Audit Log
  async update(
    id: number,
    title: string,
    description: string,
    userId: number
  ) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.HistoricalEvent
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("HISTORY_NOT_FOUND");
      }

      const event = await tx.orm.public.HistoricalEvent
        .where({ id })
        .update({
          title,
          description
        });

      if (!event) {
        throw new Error("HISTORY_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "UPDATE",
        entityType: "HistoricalEvent",
        entityId: id,
        oldValue: {
          title: existing.title,
          description: existing.description
        },
        newValue: {
          title: event.title,
          description: event.description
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
              reason: "Dependent history record changed"
            }
          });
        }
      }

      return event;
    });
  },

  // DELETE historical event + Audit Log
  async delete(id: number, userId: number) {
    return await db.transaction(async (tx) => {

      const existing = await tx.orm.public.HistoricalEvent
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("HISTORY_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        villageId: existing.villageId,
        action: "DELETE",
        entityType: "HistoricalEvent",
        entityId: id,
        oldValue: {
          title: existing.title,
          description: existing.description,
          eventYear: existing.eventYear,
          sourceId: existing.sourceId
        }
      });

      await tx.orm.public.HistoricalEvent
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
              reason: "Dependent history record changed"
            }
          });
        }
      }

      return existing;
    });
  }
};
