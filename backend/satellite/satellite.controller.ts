import { Controller, Get, Post, Body, Param, Query, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { SatelliteService, HealthCheckRequest, NDVIResult, HealthStatus } from './satellite.service';

// DTOs for API documentation
class HealthCheckDto {
    plotId: number;
    latitude: number;
    longitude: number;
    dateFrom?: string;
    dateTo?: string;
}

class BatchHealthCheckDto {
    plots: HealthCheckDto[];
}

class NDVIResultDto {
    ndvi: number;
    ndviScaled: number;
    date: string;
    satellite: string;
    imageId: string;
    status: string;
    cloudCover: number;
}

@ApiTags('Satellite')
@Controller('satellite')
export class SatelliteController {
    private readonly logger = new Logger(SatelliteController.name);

    constructor(private readonly satelliteService: SatelliteService) {}

    /**
     * Health check for the satellite service
     */
    @Get('status')
    @ApiOperation({ summary: 'Check satellite service status' })
    @ApiResponse({ status: 200, description: 'Service status' })
    getStatus() {
        return {
            service: 'Satellite Service',
            operational: this.satelliteService.isOperational(),
            provider: 'Google Earth Engine',
            satellite: 'Sentinel-2',
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Trigger NDVI health check for a specific plot
     */
    @Post('check')
    @ApiOperation({ summary: 'Trigger NDVI health check for a plot' })
    @ApiResponse({ status: 200, description: 'NDVI result', type: NDVIResultDto })
    async checkHealth(@Body() dto: HealthCheckDto): Promise<NDVIResult> {
        this.logger.log(`Health check requested for Plot ${dto.plotId}`);
        
        const result = await this.satelliteService.getNDVIData({
            plotId: dto.plotId,
            latitude: dto.latitude,
            longitude: dto.longitude,
            dateFrom: dto.dateFrom,
            dateTo: dto.dateTo,
        });

        this.logger.log(`Plot ${dto.plotId} NDVI: ${result.ndvi} (${result.status})`);
        
        return result;
    }

    /**
     * Batch health check for multiple plots
     */
    @Post('check/batch')
    @ApiOperation({ summary: 'Batch NDVI health check for multiple plots' })
    @ApiResponse({ status: 200, description: 'Map of plot IDs to NDVI results' })
    async batchCheckHealth(@Body() dto: BatchHealthCheckDto) {
        this.logger.log(`Batch health check for ${dto.plots.length} plots`);

        const requests: HealthCheckRequest[] = dto.plots.map(plot => ({
            plotId: plot.plotId,
            latitude: plot.latitude,
            longitude: plot.longitude,
            dateFrom: plot.dateFrom,
            dateTo: plot.dateTo,
        }));

        const results = await this.satelliteService.batchHealthCheck(requests);
        
        // Convert Map to object for JSON response
        const resultObj: Record<number, NDVIResult> = {};
        results.forEach((value, key) => {
            resultObj[key] = value;
        });

        return {
            count: results.size,
            results: resultObj,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Get NDVI trend for a location
     */
    @Get('trend')
    @ApiOperation({ summary: 'Get NDVI trend over time' })
    @ApiQuery({ name: 'lat', type: Number, description: 'Latitude' })
    @ApiQuery({ name: 'lng', type: Number, description: 'Longitude' })
    @ApiQuery({ name: 'months', type: Number, required: false, description: 'Number of months (default: 6)' })
    @ApiResponse({ status: 200, description: 'NDVI trend data' })
    async getNDVITrend(
        @Query('lat') lat: string,
        @Query('lng') lng: string,
        @Query('months') months?: string,
    ) {
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lng);
        const numMonths = months ? parseInt(months, 10) : 6;

        if (isNaN(latitude) || isNaN(longitude)) {
            return { error: 'Invalid coordinates' };
        }

        const trend = await this.satelliteService.getNDVITrend(latitude, longitude, numMonths);

        return {
            latitude,
            longitude,
            months: numMonths,
            trend,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Quick check for a single coordinate (GET request)
     */
    @Get('check/:lat/:lng')
    @ApiOperation({ summary: 'Quick NDVI check by coordinates' })
    @ApiResponse({ status: 200, description: 'NDVI result' })
    async quickCheck(
        @Param('lat') lat: string,
        @Param('lng') lng: string,
    ): Promise<NDVIResult> {
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lng);

        if (isNaN(latitude) || isNaN(longitude)) {
            throw new Error('Invalid coordinates');
        }

        return await this.satelliteService.getNDVIData({
            plotId: 0, // Temporary ID for ad-hoc checks
            latitude,
            longitude,
        });
    }
}
