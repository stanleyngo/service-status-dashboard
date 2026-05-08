import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  HttpCode,
  HttpStatus,
  Body,
} from '@nestjs/common';
import { ServicesService } from './services.service';
import type { Service, ServiceWithStatus } from './services.types';
import { CreateServiceDto } from './dto/create-service.dto';

@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  async findAll(): Promise<Service[]> {
    return await this.servicesService.findAll();
  }

  @Get('with-status')
  async findAllWithStatus(): Promise<ServiceWithStatus[]> {
    return await this.servicesService.findAllWithStatus();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Service> {
    return await this.servicesService.findOne(id);
  }

  @Post()
  async create(@Body() dto: CreateServiceDto): Promise<Service> {
    return await this.servicesService.create(dto);
  }

  @Post(':id/ignore')
  @HttpCode(HttpStatus.NO_CONTENT)
  async ignore(@Param('id') id: string): Promise<void> {
    await this.servicesService.ignore(id);
  }

  @Delete(':id/ignore')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unignore(@Param('id') id: string): Promise<void> {
    await this.servicesService.unignore(id);
  }
}
