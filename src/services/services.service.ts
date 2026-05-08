import { Injectable, NotFoundException } from '@nestjs/common';
import { Service, ServiceWithStatus } from './services.types';
import { HealthCheckService } from './services.health-check.service';
import { CreateServiceDto } from './dto/create-service.dto';

@Injectable()
export class ServicesService {
  constructor(private readonly healthCheckService: HealthCheckService) {}
  private readonly services: Service[] = [
    {
      id: 'svc-001',
      name: 'auth-service',
      description: 'Handles Authentication',
    },
    {
      id: 'svc-002',
      name: 'pricing-service',
      description: 'Computes pricing for listings',
    },
    {
      id: 'svc-003',
      name: 'search-service',
      description: 'Powers the search experience',
    },
    {
      id: 'svc-004',
      name: 'checkout-service',
      description: 'Handles purchase transactions',
    },
    {
      id: 'svc-005',
      name: 'notifications-service',
      description: 'Sends emails and push notifications',
    },
  ];
  private readonly ignoredServiceIds: Set<string> = new Set();

  async findAll(): Promise<Service[]> {
    await this.simulateDbDelay();
    return this.services.filter(
      (service) => !this.ignoredServiceIds.has(service.id),
    );
  }

  async findAllWithStatus(): Promise<ServiceWithStatus[]> {
    const services = await this.findAll();
    const healthChecks = await Promise.all(
      services.map((service) =>
        this.healthCheckService.checkHealth(service.id),
      ),
    );
    return services.map((service, index) => ({
      service,
      health: healthChecks[index],
    }));
  }

  async findOne(id: string): Promise<Service> {
    await this.simulateDbDelay();
    const service = this.services.find((s) => s.id === id);
    if (!service) {
      throw new NotFoundException(`Service with ${id} was not found.`);
    }
    return service;
  }

  async ignore(id: string): Promise<void> {
    await this.findOne(id);
    this.ignoredServiceIds.add(id);
  }

  async unignore(id: string): Promise<void> {
    await this.findOne(id);
    this.ignoredServiceIds.delete(id);
  }

  async create(dto: CreateServiceDto): Promise<Service> {
    await this.simulateDbDelay();
    const newService: Service = {
      id: `svc-${(this.services.length + 1).toString().padStart(3, '0')}`,
      name: dto.name,
      description: dto.description,
    };
    this.services.push(newService);
    return newService;
  }

  private simulateDbDelay(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 20));
  }
}
