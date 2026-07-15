import { Controller, Get } from '@mflow/decorators';
import { type Context } from 'hono';

@Controller('/')
class HealthController {
  @Get('/')
  status(c: Context) {
    const uptimeSeconds =
      typeof process !== 'undefined' && process.uptime ? process.uptime() : null;

    return c.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: uptimeSeconds,
    });
  }
}

export { HealthController };
