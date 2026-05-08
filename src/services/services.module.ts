import { Module } from '@nestjs/common';
import { ServicesController } from './services.controller';
import { ServicesService } from './services.service';
import { HealthCheckService } from './services.health-check.service';

@Module({
  controllers: [ServicesController],
  providers: [ServicesService, HealthCheckService],
})
export class ServicesModule {}
