import { Env } from '@mflow/decorators';
import { z } from 'zod';

export class RedisConfig {
  @Env(z.coerce.number().int(), {
    assign: true,
    default: 6379,
    name: 'REDIS_PORT',
    required: false,
  })
  redisPort!: number;

  @Env(z.string(), {
    assign: true,
    default: 'redispassword',
    name: 'REDIS_PASSWORD',
    required: false,
  })
  redisPassword!: string;

  @Env(z.string(), {
    assign: true,
    default: '127.0.0.1',
    name: 'REDIS_HOST',
    required: false,
  })
  redisHost!: string;
}
