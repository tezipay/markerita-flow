import { createClient, type RedisClientType } from 'redis';
import { RedisConfig } from '@mflow/config';
import { Logger } from '@mflow/logger';
import { Inject } from '@piplup/di3';

export class Redis {
  // Use optional chaining since it will be lazily instantiated
  private client?: RedisClientType;

  @Inject(RedisConfig)
  accessor redisConfig!: RedisConfig;

  @Inject(Logger)
  accessor logger!: Logger;

  /**
   * Ensures the client is created and connected before executing commands.
   * We initialize here to ensure injected accessors are ready.
   */
  private async ensureConnection() {
    if (!this.client) {
      this.client = createClient({
        socket: {
          host: this.redisConfig.redisHost,
          port: this.redisConfig.redisPort,
        },
        password: this.redisConfig.redisPassword,
      });

      // Bind the injected logger to the Redis client error events
      this.client.on('error', (err) => {
        this.logger.error(`Redis Client Error: ${err.message}`, err);
      });
    }

    if (!this.client.isOpen) {
      await this.client.connect();
      this.logger.info(
        `Redis connected to ${this.redisConfig.redisHost}:${this.redisConfig.redisPort}`,
      );
    }
  }

  async set(key: string, value: string, options?: any) {
    await this.ensureConnection();
    return this.client!.set(key, value, options);
  }

  async get(key: string): Promise<string | null> {
    await this.ensureConnection();
    return this.client!.get(key);
  }

  /**
   * Integrates with the DI container's lifecycle management.
   * Automatically cleanly closes the connection when container.dispose() is called.
   */
  async [Symbol.dispose]() {
    if (this.client?.isOpen) {
      await this.client.quit();
      this.logger.info('Redis Connection closed gracefully.');
    }
  }
}
