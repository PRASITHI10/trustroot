import { Controller, Get, Post, Param, Body, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthOracleService } from './health-oracle.service';

class ManualCheckDto {
    plotId: number;
    latitude: number;
    longitude: number;
    name?: string;
}

@ApiTags('Health Oracle')
@Controller('oracle')
export class HealthOracleController {
    private readonly logger = new Logger(HealthOracleController.name);

    constructor(private readonly oracleService: HealthOracleService) {}

    /**
     * Get oracle service status
     */
    @Get('status')
    @ApiOperation({ summary: 'Get health oracle status' })
    @ApiResponse({ status: 200, description: 'Oracle status' })
    getStatus() {
        return this.oracleService.getStatus();
    }

    /**
     * Check if a specific plot is healthy
     */
    @Get('healthy/:plotId')
    @ApiOperation({ summary: 'Check if a plot is healthy on-chain' })
    @ApiResponse({ status: 200, description: 'Health status' })
    async isPlotHealthy(@Param('plotId') plotId: string) {
        const id = parseInt(plotId, 10);
        const isHealthy = await this.oracleService.isPlotHealthy(id);
        const ndvi = await this.oracleService.getLatestNDVI(id);

        return {
            plotId: id,
            isHealthy,
            latestNDVI: ndvi / 1000, // Convert back to 0-1 scale
            latestNDVIScaled: ndvi,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Manually trigger health check for a single plot
     */
    @Post('check')
    @ApiOperation({ summary: 'Manually trigger health check for a plot' })
    @ApiResponse({ status: 200, description: 'Health check result with transaction' })
    async manualCheck(@Body() dto: ManualCheckDto) {
        this.logger.log(`Manual health check requested for Plot ${dto.plotId}`);

        const result = await this.oracleService.checkAndRecordPlotHealth({
            id: dto.plotId,
            latitude: dto.latitude,
            longitude: dto.longitude,
            guardianAddress: '', // Not needed for check
            name: dto.name || `Plot ${dto.plotId}`,
        });

        return {
            ...result,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Trigger health check for all registered plots
     */
    @Post('check/all')
    @ApiOperation({ summary: 'Trigger health check for all plots' })
    @ApiResponse({ status: 200, description: 'Batch health check results' })
    async checkAllPlots() {
        this.logger.log('Batch health check triggered for all plots');

        const results = await this.oracleService.manualHealthCheckAll();

        const summary = {
            total: results.length,
            healthy: results.filter(r => r.status === 'HEALTHY').length,
            moderate: results.filter(r => r.status === 'MODERATE').length,
            atRisk: results.filter(r => r.status === 'AT_RISK').length,
            failed: results.filter(r => r.error).length,
        };

        return {
            summary,
            results,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Get all plots from blockchain
     */
    @Get('plots')
    @ApiOperation({ summary: 'Get all registered plots from blockchain' })
    @ApiResponse({ status: 200, description: 'List of plots' })
    async getAllPlots() {
        const plots = await this.oracleService.getAllPlotsFromChain();

        return {
            count: plots.length,
            plots,
            timestamp: new Date().toISOString(),
        };
    }
}
