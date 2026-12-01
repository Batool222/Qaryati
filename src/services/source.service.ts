
import { db } from "../../prisma/db";

export type SourceChanges = {
  title?: string;
  url?: string | null;
  author?: string | null;
  publisher?: string | null;
  publishedYear?: number | null;
};

export const sourceService = {

  // GET all sources
  async getAll() {
    return await db.orm.public.Source.all();
  },

  // GET source by ID
  async getById(id: number) {
    return await db.orm.public.Source
      .where({ id })
      .first();
  },

  // CREATE source + Audit Log
  async create(
    title: string,
    userId: number,
    url?: string,
    author?: string,
    publisher?: string,
    publishedYear?: number
  ) {
    return await db.transaction(async (tx) => {
      const source = await tx.orm.public.Source.create({
        title,
        ...(url !== undefined ? { url } : {}),
        ...(author !== undefined ? { author } : {}),
        ...(publisher !== undefined ? { publisher } : {}),
        ...(publishedYear !== undefined ? { publishedYear } : {})
      });

      await tx.orm.public.AuditLog.create({
        userId,
        action: "CREATE",
        entityType: "Source",
        entityId: source.id,
        newValue: {
          title: source.title,
          url: source.url,
          author: source.author,
          publisher: source.publisher,
          publishedYear: source.publishedYear
        }
      });

      return source;
    });
  },

  // UPDATE source + Audit Log
  async update(
    id: number,
    changes: SourceChanges,
    userId: number
  ) {
    return await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Source
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("SOURCE_NOT_FOUND");
      }

      const source = await tx.orm.public.Source
        .where({ id })
        .update(changes);

      if (!source) {
        throw new Error("SOURCE_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        action: "UPDATE",
        entityType: "Source",
        entityId: id,
        oldValue: {
          title: existing.title,
          url: existing.url,
          author: existing.author,
          publisher: existing.publisher,
          publishedYear: existing.publishedYear
        },
        newValue: {
          title: source.title,
          url: source.url,
          author: source.author,
          publisher: source.publisher,
          publishedYear: source.publishedYear
        }
      });

      return source;
    });
  },

  // DELETE source + Audit Log
  async delete(id: number, userId: number) {
    return await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Source
        .where({ id })
        .first();

      if (!existing) {
        throw new Error("SOURCE_NOT_FOUND");
      }

      await tx.orm.public.AuditLog.create({
        userId,
        action: "DELETE",
        entityType: "Source",
        entityId: id,
        oldValue: {
          title: existing.title,
          url: existing.url,
          author: existing.author,
          publisher: existing.publisher,
          publishedYear: existing.publishedYear
        }
      });

      await tx.orm.public.Source
        .where({ id })
        .delete();

      return existing;
    });
  }
};
