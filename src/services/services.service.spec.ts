import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ServicesService } from './services.service';
import { HealthCheckService } from './services.health-check.service';
import { ServiceHealthCheck } from './services.types';

describe('ServicesService', () => {
  let service: ServicesService;
  let healthCheckService: jest.Mocked<HealthCheckService>;

  beforeEach(async () => {
    const mockHealthCheck: jest.Mocked<HealthCheckService> = {
      checkHealth: jest.fn(),
    } as unknown as jest.Mocked<HealthCheckService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ServicesService,
        { provide: HealthCheckService, useValue: mockHealthCheck },
      ],
    }).compile();

    service = module.get<ServicesService>(ServicesService);
    healthCheckService = module.get(HealthCheckService);
  });

  describe('findAll', () => {
    it('returns all services when none are ignored', async () => {
      const result = await service.findAll();
      expect(result).toHaveLength(5);
      expect(result.map((s) => s.id)).toEqual([
        'svc-001',
        'svc-002',
        'svc-003',
        'svc-004',
        'svc-005',
      ]);
    });

    it('excludes ignored services', async () => {
      await service.ignore('svc-002');
      const result = await service.findAll();
      expect(result).toHaveLength(4);
      expect(result.map((s) => s.id)).toEqual([
        'svc-001',
        'svc-003',
        'svc-004',
        'svc-005',
      ]);
    });
  });

  describe('findOne', () => {
    it('returns the service when the id is valid', async () => {
      const result = await service.findOne('svc-001');
      expect(result.name).toBe('auth-service');
    });

    it('throws NonFoundException when id is invalid', async () => {
      await expect(service.findOne('svc-099')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('ignore', () => {
    it('marks a service as ignored', async () => {
      await service.ignore('svc-003');
      const all = await service.findAll();
      expect(all.map((s) => s.id)).not.toContain('svc-003');
    });

    it('throws NotFoundException when the id is unknown', async () => {
      await expect(service.ignore('svc-999')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('unignore', () => {
    it('marks a service as unignored', async () => {
      await service.ignore('svc-001');
      await service.unignore('svc-001');
      const all = await service.findAll();
      expect(all.map((s) => s.id)).toContain('svc-001');
    });
  });

  describe('findAllWithStatus', () => {
    it('returns all services with their healths', async () => {
      const mockHealth: ServiceHealthCheck = {
        serviceId: 'svc-001',
        status: 'healthy',
        lastChecked: new Date(),
        responseTimeMs: 42,
      };
      healthCheckService.checkHealth.mockResolvedValue(mockHealth);

      const result = await service.findAllWithStatus();

      expect(result).toHaveLength(5);
      expect(result[0].service.id).toBe('svc-001');
      expect(result[0].health).toEqual(mockHealth);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(healthCheckService.checkHealth).toHaveBeenCalledTimes(5);
    });
  });
});
