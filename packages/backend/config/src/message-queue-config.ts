import { Env } from '@mflow/decorators';
import { z } from 'zod';

export class MessageQueueConfig {
  @Env(z.coerce.number(), {
    default: 5672,
    required: false
  })
  brokerPort!: number

  @Env(z.coerce.number(), {
    default: 15672,
    required: false
  })
  brokerManagementPort!: number

  @Env(z.string(), {
    default: "guest",
    required: false
  })
  brokerUser!: string

  @Env(z.string(), {
    default: "guest",
    required: false
  })
  brokerPassword!: string
}
