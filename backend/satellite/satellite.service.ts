import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Google Earth Engine Satellite Service
 * 
 * Fetches NDVI (Normalized Difference Vegetation Index) data from Sentinel-2
 * satellite imagery to monitor mangrove/seagrass health.
 * 
 * NDVI Scale:
 * - 0.75 - 1.00: Healthy vegetation
 * - 0.50 - 0.75: Moderate vegetation
 * - 0.00 - 0.50: Sparse/stressed vegetation
 * - -1.00 - 0.00: Water/non-vegetation
 */

export interface NDVIResult {
    ndvi: number;           // NDVI value (0-1)
    ndviScaled: number;     // NDVI * 1000 for smart contract (0-1000)
    date: string;           // ISO date of satellite image
    satellite: string;      // Satellite source
    imageId: string;        // Unique image identifier
    status: HealthStatus;   // Health classification
    cloudCover: number;     // Cloud cover percentage
}

export interface HealthCheckRequest {
    plotId: number;
    latitude: number;
    longitude: number;
    dateFrom?: string;      // ISO date string
    dateTo?: string;        // ISO date string
}

export enum HealthStatus {
    HEALTHY = 'HEALTHY',
    MODERATE = 'MODERATE',
    AT_RISK = 'AT_RISK',
    UNKNOWN = 'UNKNOWN',
}

@Injectable()
export class SatelliteService implements OnModuleInit {
    private readonly logger = new Logger(SatelliteService.name);
    private ee: any; // Google Earth Engine module
    private isInitialized = false;

    constructor(private configService: ConfigService) {}

    async onModuleInit() {
        await this.initializeEarthEngine();
    }

    /**
     * Initialize Google Earth Engine with service account credentials
     */
    private async initializeEarthEngine(): Promise<void> {
        try {
            // Dynamic import for Earth Engine (ESM compatibility)
            const eeModule = await import('@google/earthengine');
            this.ee = eeModule.default || eeModule;

            const serviceAccount = this.configService.get<string>('GEE_SERVICE_ACCOUNT');
            const privateKey = this.configService.get<string>('GEE_PRIVATE_KEY');

            if (serviceAccount && privateKey) {
                // Service account authentication (for production)
                await new Promise<void>((resolve, reject) => {
                    this.ee.data.authenticateViaPrivateKey(
                        {
                            client_email: serviceAccount,
                            private_key: privateKey.replace(/\\n/g, '\n'),
                        },
                        () => {
                            this.ee.initialize(null, null, () => {
                                this.logger.log('✅ Google Earth Engine initialized with service account');
                                this.isInitialized = true;
                                resolve();
                            }, (err: Error) => reject(err));
                        },
                        (err: Error) => reject(err)
                    );
                });
            } else {
                // Try default authentication (for local development)
                this.logger.warn('⚠️ GEE credentials not set. Using mock data for development.');
                this.isInitialized = false;
            }
        } catch (error) {
            this.logger.warn(`⚠️ Earth Engine initialization failed: ${error.message}`);
            this.logger.warn('   Satellite service will return mock data');
            this.isInitialized = false;
        }
    }

    /**
     * Fetch NDVI data for a specific location
     */
    async getNDVIData(request: HealthCheckRequest): Promise<NDVIResult> {
        const { plotId, latitude, longitude, dateFrom, dateTo } = request;

        this.logger.log(`📡 Fetching NDVI for Plot ${plotId} at (${latitude}, ${longitude})`);

        // Use mock data if GEE not initialized
        if (!this.isInitialized) {
            return this.getMockNDVIData(plotId, latitude, longitude);
        }

        try {
            return await this.fetchRealNDVIData(latitude, longitude, dateFrom, dateTo);
        } catch (error) {
            this.logger.error(`GEE Error: ${error.message}`);
            // Fallback to mock data on error
            return this.getMockNDVIData(plotId, latitude, longitude);
        }
    }

    /**
     * Fetch real NDVI data from Google Earth Engine
     */
    private async fetchRealNDVIData(
        latitude: number,
        longitude: number,
        dateFrom?: string,
        dateTo?: string,
    ): Promise<NDVIResult> {
        // Date range: Default to last 30 days
        const endDate = dateTo || new Date().toISOString().split('T')[0];
        const startDate = dateFrom || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
            .toISOString().split('T')[0];

        // Create point geometry with 100m buffer for ROI
        const point = this.ee.Geometry.Point([longitude, latitude]);
        const roi = point.buffer(100);

        // Load Sentinel-2 Surface Reflectance collection
        const collection = this.ee.ImageCollection('COPERNICUS/S2_SR')
            .filterDate(startDate, endDate)
            .filterBounds(roi)
            .filter(this.ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
            .sort('system:time_start', false); // Most recent first

        // Get the most recent image
        const image = collection.first();

        // Check if we have data
        const count = await new Promise<number>((resolve) => {
            collection.size().evaluate((result: number) => resolve(result));
        });

        if (count === 0) {
            throw new Error('No satellite data available for this location/period');
        }

        // Calculate NDVI: (NIR - Red) / (NIR + Red)
        // Sentinel-2: NIR = Band 8 (B8), Red = Band 4 (B4)
        const ndvi = image.normalizedDifference(['B8', 'B4']).rename('NDVI');

        // Get mean NDVI for the region
        const stats = await new Promise<any>((resolve) => {
            ndvi.reduceRegion({
                reducer: this.ee.Reducer.mean(),
                geometry: roi,
                scale: 10,
                maxPixels: 1e9,
            }).evaluate((result: any) => resolve(result));
        });

        // Get image metadata
        const metadata = await new Promise<any>((resolve) => {
            image.toDictionary(['system:time_start', 'system:index', 'CLOUDY_PIXEL_PERCENTAGE'])
                .evaluate((result: any) => resolve(result));
        });

        const ndviValue = stats.NDVI || 0;
        const timestamp = metadata['system:time_start'];
        const imageDate = new Date(timestamp).toISOString();
        const cloudCover = metadata['CLOUDY_PIXEL_PERCENTAGE'] || 0;

        return {
            ndvi: parseFloat(ndviValue.toFixed(3)),
            ndviScaled: Math.round(ndviValue * 1000),
            date: imageDate,
            satellite: 'Sentinel-2',
            imageId: metadata['system:index'],
            status: this.evaluateHealth(ndviValue),
            cloudCover: parseFloat(cloudCover.toFixed(1)),
        };
    }

    /**
     * Generate mock NDVI data for development/testing
     */
    private getMockNDVIData(plotId: number, lat: number, lon: number): NDVIResult {
        // Generate somewhat realistic mock data based on location
        // Pichavaram mangroves (lat ~11.4, lon ~79.8) should have high NDVI
        const baseNDVI = 0.65;
        const variance = (Math.sin(plotId * 123.456) + 1) * 0.15; // 0-0.3 variance
        const ndvi = Math.min(0.95, Math.max(0.3, baseNDVI + variance));

        this.logger.log(`🔧 Using mock NDVI data: ${ndvi.toFixed(3)}`);

        return {
            ndvi: parseFloat(ndvi.toFixed(3)),
            ndviScaled: Math.round(ndvi * 1000),
            date: new Date().toISOString(),
            satellite: 'MOCK-Sentinel-2',
            imageId: `MOCK_${Date.now()}`,
            status: this.evaluateHealth(ndvi),
            cloudCover: 5.0,
        };
    }

    /**
     * Evaluate health status based on NDVI score
     */
    private evaluateHealth(ndvi: number): HealthStatus {
        if (ndvi >= 0.75) return HealthStatus.HEALTHY;
        if (ndvi >= 0.50) return HealthStatus.MODERATE;
        if (ndvi > 0) return HealthStatus.AT_RISK;
        return HealthStatus.UNKNOWN;
    }

    /**
     * Batch check multiple plots
     */
    async batchHealthCheck(requests: HealthCheckRequest[]): Promise<Map<number, NDVIResult>> {
        const results = new Map<number, NDVIResult>();

        for (const request of requests) {
            try {
                const result = await this.getNDVIData(request);
                results.set(request.plotId, result);
            } catch (error) {
                this.logger.error(`Failed to check Plot ${request.plotId}: ${error.message}`);
            }
        }

        return results;
    }

    /**
     * Get historical NDVI trend for a plot
     */
    async getNDVITrend(
        latitude: number,
        longitude: number,
        months: number = 6,
    ): Promise<{ date: string; ndvi: number }[]> {
        if (!this.isInitialized) {
            // Return mock trend data
            return this.getMockNDVITrend(months);
        }

        try {
            const results: { date: string; ndvi: number }[] = [];
            const now = new Date();

            for (let i = months - 1; i >= 0; i--) {
                const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

                try {
                    const data = await this.fetchRealNDVIData(
                        latitude,
                        longitude,
                        monthStart.toISOString().split('T')[0],
                        monthEnd.toISOString().split('T')[0],
                    );
                    results.push({ date: monthStart.toISOString().split('T')[0], ndvi: data.ndvi });
                } catch {
                    // Skip months with no data
                }
            }

            return results;
        } catch (error) {
            this.logger.error(`Trend fetch failed: ${error.message}`);
            return this.getMockNDVITrend(months);
        }
    }

    /**
     * Generate mock NDVI trend data
     */
    private getMockNDVITrend(months: number): { date: string; ndvi: number }[] {
        const results: { date: string; ndvi: number }[] = [];
        const now = new Date();

        for (let i = months - 1; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 15);
            // Simulate seasonal variation
            const seasonalFactor = Math.sin((date.getMonth() / 12) * Math.PI * 2) * 0.1;
            const ndvi = 0.72 + seasonalFactor + (Math.random() - 0.5) * 0.1;

            results.push({
                date: date.toISOString().split('T')[0],
                ndvi: parseFloat(ndvi.toFixed(3)),
            });
        }

        return results;
    }

    /**
     * Check if service is operational
     */
    isOperational(): boolean {
        return this.isInitialized;
    }
}
