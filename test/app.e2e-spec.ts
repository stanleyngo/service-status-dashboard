import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { Service, ServiceWithStatus } from 'src/services/services.types';

describe('ServicesController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GET /services', () => {
    it('returns all services', () => {
      return request(app.getHttpServer())
        .get('/services')
        .expect(200)
        .expect((res) => {
          const body = res.body as Service[];
          expect(body).toHaveLength(5);
          expect(body[0]).toHaveProperty('id');
          expect(body[0]).toHaveProperty('name');
        });
    });
  });

  describe('GET /services/:id', () => {
    it('returns service when id is valid', () => {
      return request(app.getHttpServer())
        .get('/services/svc-001')
        .expect(200)
        .expect((res) => {
          const body = res.body as Service;
          expect(body.name).toBe('auth-service');
        });
    });

    it('returns 404 when id is invalid', () => {
      return request(app.getHttpServer()).get('/services/svc-999').expect(404);
    });
  });

  describe('POST /services/:id/ignore', () => {
    it('returns 204 and excludes service', async () => {
      await request(app.getHttpServer())
        .post('/services/svc-002/ignore')
        .expect(204);

      return request(app.getHttpServer())
        .get('/services')
        .expect(200)
        .expect((res) => {
          const body = res.body as Service[];
          const ids = body.map((s: { id: string }) => s.id);
          expect(ids).not.toContain('svc-002');
        });
    });

    it('returns 404 when service is not found', async () => {
      await request(app.getHttpServer())
        .post('/services/svc-999/ignore')
        .expect(404);
    });
  });

  describe('DELETE /services/:id/ignore', () => {
    it('returns 204 and reincludes service', async () => {
      await request(app.getHttpServer())
        .post('/services/svc-003/ignore')
        .expect(204);

      await request(app.getHttpServer())
        .delete('/services/svc-003/ignore')
        .expect(204);

      return request(app.getHttpServer())
        .get('/services')
        .expect(200)
        .expect((res) => {
          const body = res.body as Service[];
          const ids = body.map((s: { id: string }) => s.id);
          expect(ids).toContain('svc-003');
        });
    });
  });

  describe('GET /services/with-status', () => {
    it('returns services with health checks', () => {
      return request(app.getHttpServer())
        .get('/services/with-status')
        .expect(200)
        .expect((res) => {
          const body = res.body as ServiceWithStatus[];
          expect(body).toHaveLength(5);
          expect(body[0].service).toBeDefined();
          expect(body[0].health).toBeDefined();
          expect(body[0].health.status).toBeDefined();
          expect(body[0].health.responseTimeMs).toBeDefined();
        });
    });
  });
});
