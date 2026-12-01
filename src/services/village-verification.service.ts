import { db } from "../../prisma/db";
import type { VerificationDecision } from "../validation/verification.validation";

/** Decisions and evidence history are committed in the same database transaction. */
export const villageVerificationService = {
  async decide(villageId: number, decision: VerificationDecision, userId: number) {
    return db.transaction(async (tx) => {
      const previous = await tx.orm.public.Village.where({ id: villageId }).first();
      if (!previous) throw new Error("VILLAGE_NOT_FOUND");
      if (previous.verificationStatus === decision.status) throw new Error("STATUS_UNCHANGED");

      const village = await tx.orm.public.Village.where({ id: villageId }).update({
        verificationStatus: decision.status
      });
      if (!village) throw new Error("VILLAGE_NOT_FOUND");

      await tx.orm.public.AuditLog.create({
        userId,
        villageId,
        action: "VERIFY",
        entityType: "Village",
        entityId: villageId,
        oldValue: { verificationStatus: previous.verificationStatus },
        newValue: { verificationStatus: decision.status, reason: decision.reason }
      });
      return village;
    });
  }
};
