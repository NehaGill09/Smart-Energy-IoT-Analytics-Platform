import { Controller, Get, Query } from '@nestjs/common';
import { EnergyService } from './energy.service';
@Controller('api/energy')
export class EnergyController {
  constructor(private readonly energy: EnergyService) {}
  @Get('summary') summary() { return this.energy.summary(); }
  @Get('devices') devices() { return this.energy.devices(); }
  @Get('readings') readings(@Query('limit') limit?: string) { return this.energy.readings(limit); }
}
