import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HealthController } from './health.controller';
import { EnergyController } from './energy.controller';
import { EnergyService } from './energy.service';
@Module({
  imports: [MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/energy')],
  controllers: [HealthController, EnergyController],
  providers: [EnergyService],
})
export class AppModule {}
