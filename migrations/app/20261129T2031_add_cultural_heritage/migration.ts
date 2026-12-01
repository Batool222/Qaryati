#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3977df0daf3a0faf0c44e1934be64c209574a50cf8a9f404f3dd2a1399bab47b/contract';
import startContract from '../../snapshots/3977df0daf3a0faf0c44e1934be64c209574a50cf8a9f404f3dd2a1399bab47b/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/dc5292b402db9e45935376417f21e0f98ef72a2941dc09bbce464155f51ef65b/contract';
import endContract from '../../snapshots/dc5292b402db9e45935376417f21e0f98ef72a2941dc09bbce464155f51ef65b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'CulturalHeritage',
        columns: [
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sourceId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('villageId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CulturalHeritage',
        index: 'CulturalHeritage_sourceId_idx_d92a2571',
        columns: ['sourceId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CulturalHeritage',
        index: 'CulturalHeritage_villageId_category_idx_99d183c1',
        columns: ['villageId', 'category'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CulturalHeritage',
        index: 'CulturalHeritage_villageId_idx_1a08682c',
        columns: ['villageId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CulturalHeritage',
        foreignKey: {
          name: 'CulturalHeritage_villageId_fkey',
          columns: ['villageId'],
          references: { schema: 'public', table: 'Village', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CulturalHeritage',
        foreignKey: {
          name: 'CulturalHeritage_sourceId_fkey',
          columns: ['sourceId'],
          references: { schema: 'public', table: 'Source', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
