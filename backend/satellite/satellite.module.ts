import { Module } from '@nestjs/common';
import { SatelliteService } from './satellite.service';
import { SatelliteController } from './satellite.controller';
import { HealthOracleService } from './health-oracle.service';
import { HealthOracleController } from './health-oracle.controller';

@Module({
    providers: [SatelliteService, HealthOracleService],
    controllers: [SatelliteController, HealthOracleController],
    exports: [SatelliteService, HealthOracleService],
})
export class SatelliteModule {}
