import { Injectable } from '@nestjs/common';
import { ServiceHealthCheck, ServiceStatus } from './services.types';

@Injectable()
export class HealthCheckService {
  async checkHealth(serviceId: string): Promise<ServiceHealthCheck> {
    const responseTimeMs = await this.simulateNetworkCall();
    return {
      serviceId,
      status: this.randomStatus(),
      lastChecked: new Date(),
      responseTimeMs,
    };
  }

  private async simulateNetworkCall(): Promise<number> {
    const delayMs = 50 + Math.floor(Math.random() * 100);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return delayMs;
  }

  private randomStatus(): ServiceStatus {
    const statuses: ServiceStatus[] = [
      'healthy',
      'degraded',
      'unhealthy',
      'unknown',
    ];
    const weights = [0.7, 0.15, 0.1, 0.05];

    const random = Math.random();
    let cumulative = 0;
    for (let i = 0; i < statuses.length; i++) {
      cumulative += weights[i];
      if (random < cumulative) {
        return statuses[i];
      }
    }
    return 'unknown';
  }
}
