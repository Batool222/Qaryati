
import { db } from "../../prisma/db";

type AuditAction = "CREATE" | "UPDATE" | "DELETE";

interface AuditInput {
  userId: number;
  villageId?: number;
  action: AuditAction;
  entityType: string;
  entityId: number;
  oldValue?: unknown;
  newValue?: unknown;
}

export const auditService = {
  async log(input: AuditInput) {
    return db.orm.public.AuditLog.create({
      userId: input.userId,
      villageId: input.villageId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      ...(input.oldValue !== undefined
        ? { oldValue: input.oldValue as any }
        : {}),
      ...(input.newValue !== undefined
        ? { newValue: input.newValue as any }
        : {})
    });
  }
};
