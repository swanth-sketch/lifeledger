#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6743f06899eb58b0bb3b9c04dbd1980a95a2d4b25b281cdd5f16fc0d1d740e36/contract';
import endContract from '../../snapshots/6743f06899eb58b0bb3b9c04dbd1980a95a2d4b25b281cdd5f16fc0d1d740e36/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/92e27432624a96540949d13b4e0315f5cfac519e61f7c1ccbc22e1fe3405fa5a/contract';
import startContract from '../../snapshots/92e27432624a96540949d13b4e0315f5cfac519e61f7c1ccbc22e1fe3405fa5a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Record',
        column: col('deletedAt', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Record',
        column: col('isDeleted', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
