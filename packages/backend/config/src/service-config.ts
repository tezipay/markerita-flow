import { Env } from '@mflow/decorators';
import { z } from 'zod';

const nodeEnvSchema = z.enum(['production', 'development', 'test']);

export type NodeEnv = z.infer<typeof nodeEnvSchema>;

export class ServiceConfig {
  @Env(nodeEnvSchema, {
    default: 'development',
    required: false,
  })
  readonly nodeEnv!: NodeEnv;

  @Env(z.coerce.boolean(), {
    default: false,
    required: false,
  })
  readonly ci!: boolean;

  @Env(z.string(), {
    required: true,
  })
  readonly serviceName!: string;

  @Env(z.coerce.number(), {
    default: 3000,
    required: false,
  })
  readonly port!: number;

  @Env(z.string().trim(), {
    assign: true,
    default: 'UTC',
    name: 'TZ',
    required: false,
  })
  readonly timezone!: string;

  get isProduction() {
    return this.nodeEnv === 'production';
  }

  get isDevelopment() {
    return this.nodeEnv === 'development';
  }

  get isTest() {
    return this.nodeEnv === 'test';
  }

  get isCI() {
    return this.ci;
  }
}
