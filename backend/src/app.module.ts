import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { EnergyController } from './energy.controller';
import { EnergyService } from './energy.service';
@Module({ controllers: [HealthController, EnergyController], providers: [EnergyService] })
export class AppModule {}
