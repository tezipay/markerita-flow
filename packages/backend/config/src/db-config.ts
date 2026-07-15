import { Env } from '@mflow/decorators';
import { z } from 'zod';

const databaseDialect = z.union([z.literal('postgres')])
export type DatabaseDialect = z.infer<typeof databaseDialect>

export class DbConfig {
  @Env(databaseDialect, {
    default:
      'postgres', name: "DB_DIALECT", required: true
  })
  readonly dialect!: DatabaseDialect

  @Env(z.string().min(1), { default: "postgresql://postgres:postgres@localhost:5432/mflow?sslmode=disable", name: 'DB_URL', required: true })
  readonly dbUrl!: string;

  @Env(z.coerce.number().int().positive(), {
    default: 10,
    name: 'DB_MAX_CONNECTIONS',
  })
  readonly maxConnections!: number;
}
