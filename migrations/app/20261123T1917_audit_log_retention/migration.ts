#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4f9d0ffaab90b3b357c134b3b4cc853d31e886e4bd5a4c89f9179ea0d010fbed/contract';
import endContract from '../../snapshots/4f9d0ffaab90b3b357c134b3b4cc853d31e886e4bd5a4c89f9179ea0d010fbed/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/dd4a3f98be0830d79c8ec0e493c1e43b21725adc51ae7dffdb32e857251b2d18/contract';
import startContract from '../../snapshots/dd4a3f98be0830d79c8ec0e493c1e43b21725adc51ae7dffdb32e857251b2d18/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'AuditLog',
        constraint: 'AuditLog_villageId_fkey',
        kind: 'foreignKey',
      }),
      this.createIndex({
        schema: 'public',
        table: 'AuditLog',
        index: 'AuditLog_entityType_entityId_idx_ea0fa809',
        columns: ['entityType', 'entityId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AuditLog',
        index: 'AuditLog_userId_createdAt_idx_f726f04a',
        columns: ['userId', 'createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AuditLog',
        foreignKey: {
          name: 'AuditLog_villageId_fkey',
          columns: ['villageId'],
          references: { schema: 'public', table: 'Village', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
