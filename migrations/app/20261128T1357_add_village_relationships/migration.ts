#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3977df0daf3a0faf0c44e1934be64c209574a50cf8a9f404f3dd2a1399bab47b/contract';
import endContract from '../../snapshots/3977df0daf3a0faf0c44e1934be64c209574a50cf8a9f404f3dd2a1399bab47b/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/4f9d0ffaab90b3b357c134b3b4cc853d31e886e4bd5a4c89f9179ea0d010fbed/contract';
import startContract from '../../snapshots/4f9d0ffaab90b3b357c134b3b4cc853d31e886e4bd5a4c89f9179ea0d010fbed/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'VillageRelationship',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('fromVillageId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('toVillageId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.setDefault({
        schema: 'public',
        table: 'User',
        column: col('role', 'text', { default: lit('VIEWER'), codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'VillageRelationship',
        constraint: 'VillageRelationship_fromVillageId_toVillageId_type_key',
        columns: ['fromVillageId', 'toVillageId', 'type'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'VillageRelationship',
        index: 'VillageRelationship_fromVillageId_idx_6ab3e88a',
        columns: ['fromVillageId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'VillageRelationship',
        index: 'VillageRelationship_toVillageId_idx_883bcd9a',
        columns: ['toVillageId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'VillageRelationship',
        foreignKey: {
          name: 'VillageRelationship_fromVillageId_fkey',
          columns: ['fromVillageId'],
          references: { schema: 'public', table: 'Village', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'VillageRelationship',
        foreignKey: {
          name: 'VillageRelationship_toVillageId_fkey',
          columns: ['toVillageId'],
          references: { schema: 'public', table: 'Village', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
