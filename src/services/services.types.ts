export type ServiceStatus = 'healthy' | 'degraded' | 'unhealthy' | 'unknown';

export interface Service {
  id: string;
  name: string;
  description: string;
}

export interface ServiceWithStatus {
  service: Service;
  health: ServiceHealthCheck;
}

export interface ServiceHealthCheck {
  serviceId: string;
  status: ServiceStatus;
  lastChecked: Date;
  responseTimeMs: number;
}
