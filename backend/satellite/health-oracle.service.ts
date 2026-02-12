import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ethers } from 'ethers';
import { SatelliteService, HealthStatus } from './satellite.service';

/**
 * Health Oracle Service
 * 
 * This service acts as an oracle that:
 * 1. Fetches satellite NDVI data periodically
 * 2. Records health checks on the blockchain
 * 3. Manages the automated health verification workflow
 */

export interface PlotInfo {
    id: number;
    latitude: number;
    longitude: number;
    guardianAddress: string;
    name: string;
}

// BlueCarbon contract ABI (health-related functions)
const BLUE_CARBON_ABI = [
    // Health verification
    "function recordHealthCheck(uint256 _plotId, uint256 _ndviScore, string calldata _ipfsImageHash, string calldata _satelliteSource) external",
    "function isPlotHealthy(uint256 _plotId) external view returns (bool)",
    "function getLatestNDVI(uint256 _plotId) external view returns (uint256)",
    "function getHealthHistory(uint256 _plotId) external view returns (tuple(uint256 checkId, uint256 plotId, uint256 ndviScore, uint256 timestamp, string ipfsImageHash, string satelliteSource, uint8 status)[])",
    
    // Plot info
    "function plots(uint256) external view returns (uint256 id, address guardian, int256 latitude, int256 longitude, string memory locationName, uint8 status, uint256 createdAt, uint256 lastHealthCheck)",
    "function getAllPlots() external view returns (uint256[])",
    
    // Payment (for reference)
    "function releasePayment(uint256 _plotId) external",
    
    // Events
    "event HealthCheckRecorded(uint256 indexed plotId, uint256 ndviScore, uint8 status, string ipfsHash, uint256 timestamp)",
    "event PaymentReleased(address indexed guardian, uint256 indexed plotId, uint256 amount, uint8 reason, uint256 timestamp)",
];

@Injectable()
export class HealthOracleService {
    private readonly logger = new Logger(HealthOracleService.name);
    private provider: ethers.JsonRpcProvider;
    private wallet: ethers.Wallet;
    private contract: ethers.Contract;
    private isInitialized = false;

    constructor(
        private configService: ConfigService,
        private satelliteService: SatelliteService,
    ) {
        this.initializeBlockchain();
    }

    private initializeBlockchain() {
        try {
            const rpcUrl = this.configService.get<string>('POLYGON_RPC_URL') || 
                           this.configService.get<string>('POLYGON_AMOY_RPC_URL');
            const privateKey = this.configService.get<string>('ORACLE_PRIVATE_KEY') ||
                              this.configService.get<string>('WALLET_PRIVATE_KEY');
            const contractAddress = this.configService.get<string>('BLUE_CARBON_CONTRACT_ADDRESS');

            // Check for missing or placeholder values
            if (!rpcUrl || !privateKey || !contractAddress ||
                privateKey === 'your_private_key_here' ||
                privateKey.includes('your_') ||
                contractAddress === '0x...') {
                this.logger.warn('⚠️ Health Oracle not configured. Set environment variables:');
                this.logger.warn('   POLYGON_RPC_URL, ORACLE_PRIVATE_KEY, BLUE_CARBON_CONTRACT_ADDRESS');
                return;
            }

            // Validate private key format (should be 64 hex chars, optionally with 0x prefix)
            const cleanKey = privateKey.startsWith('0x') ? privateKey.slice(2) : privateKey;
            if (!/^[a-fA-F0-9]{64}$/.test(cleanKey)) {
                this.logger.warn('⚠️ Invalid private key format. Must be 64 hex characters.');
                return;
            }

            this.provider = new ethers.JsonRpcProvider(rpcUrl);
            this.wallet = new ethers.Wallet(privateKey, this.provider);
            this.contract = new ethers.Contract(contractAddress, BLUE_CARBON_ABI, this.wallet);

            this.isInitialized = true;
            this.logger.log('✅ Health Oracle initialized');
            this.logger.log(`   Oracle Wallet: ${this.wallet.address}`);
            this.logger.log(`   Contract: ${contractAddress}`);
        } catch (error) {
            this.logger.error(`Failed to initialize Health Oracle: ${error.message}`);
        }
    }

    /**
     * Record a health check on the blockchain
     */
    async recordHealthCheckOnChain(
        plotId: number,
        ndviScaled: number,
        ipfsHash: string,
        satelliteSource: string,
    ): Promise<{ txHash: string; blockNumber: number }> {
        if (!this.isInitialized) {
            throw new Error('Health Oracle not initialized');
        }

        this.logger.log(`📝 Recording health check for Plot ${plotId} (NDVI: ${ndviScaled / 1000})`);

        try {
            const tx = await this.contract.recordHealthCheck(
                plotId,
                ndviScaled,
                ipfsHash,
                satelliteSource,
            );

            const receipt = await tx.wait();

            this.logger.log(`✅ Health check recorded - TX: ${receipt.hash}`);

            return {
                txHash: receipt.hash,
                blockNumber: receipt.blockNumber,
            };
        } catch (error) {
            this.logger.error(`Failed to record health check: ${error.message}`);
            throw error;
        }
    }

    /**
     * Check health for a single plot and record on-chain
     */
    async checkAndRecordPlotHealth(plot: PlotInfo): Promise<{
        plotId: number;
        ndvi: number;
        status: HealthStatus;
        txHash?: string;
        error?: string;
    }> {
        try {
            // 1. Fetch satellite data
            const ndviResult = await this.satelliteService.getNDVIData({
                plotId: plot.id,
                latitude: plot.latitude,
                longitude: plot.longitude,
            });

            // 2. Record on blockchain (if initialized)
            let txHash: string | undefined;
            if (this.isInitialized) {
                const result = await this.recordHealthCheckOnChain(
                    plot.id,
                    ndviResult.ndviScaled,
                    ndviResult.imageId, // Using imageId as IPFS hash placeholder
                    ndviResult.satellite,
                );
                txHash = result.txHash;
            }

            return {
                plotId: plot.id,
                ndvi: ndviResult.ndvi,
                status: ndviResult.status,
                txHash,
            };
        } catch (error) {
            this.logger.error(`Health check failed for Plot ${plot.id}: ${error.message}`);
            return {
                plotId: plot.id,
                ndvi: 0,
                status: HealthStatus.UNKNOWN,
                error: error.message,
            };
        }
    }

    /**
     * Get all plots from the blockchain
     */
    async getAllPlotsFromChain(): Promise<PlotInfo[]> {
        if (!this.isInitialized) {
            this.logger.warn('Oracle not initialized - returning empty plot list');
            return [];
        }

        try {
            const plotIds: bigint[] = await this.contract.getAllPlots();
            const plots: PlotInfo[] = [];

            for (const plotId of plotIds) {
                const plot = await this.contract.plots(plotId);
                plots.push({
                    id: Number(plotId),
                    latitude: Number(plot.latitude) / 1e6, // Convert back from scaled
                    longitude: Number(plot.longitude) / 1e6,
                    guardianAddress: plot.guardian,
                    name: plot.locationName,
                });
            }

            return plots;
        } catch (error) {
            this.logger.error(`Failed to fetch plots: ${error.message}`);
            return [];
        }
    }

    /**
     * Check if a plot is healthy
     */
    async isPlotHealthy(plotId: number): Promise<boolean> {
        if (!this.isInitialized) {
            return false;
        }

        try {
            return await this.contract.isPlotHealthy(plotId);
        } catch (error) {
            this.logger.error(`Failed to check plot health: ${error.message}`);
            return false;
        }
    }

    /**
     * Get latest NDVI for a plot
     */
    async getLatestNDVI(plotId: number): Promise<number> {
        if (!this.isInitialized) {
            return 0;
        }

        try {
            const ndvi = await this.contract.getLatestNDVI(plotId);
            return Number(ndvi);
        } catch (error) {
            this.logger.error(`Failed to get NDVI: ${error.message}`);
            return 0;
        }
    }

    /**
     * Scheduled job: Run health checks for all plots
     * Runs daily at 6 AM
     */
    @Cron(CronExpression.EVERY_DAY_AT_6AM)
    async scheduledHealthCheck() {
        this.logger.log('🕐 Starting scheduled health check for all plots...');

        const plots = await this.getAllPlotsFromChain();
        
        if (plots.length === 0) {
            this.logger.log('No plots to check');
            return;
        }

        const results = [];
        for (const plot of plots) {
            const result = await this.checkAndRecordPlotHealth(plot);
            results.push(result);
            
            // Small delay between checks to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 2000));
        }

        const healthy = results.filter(r => r.status === HealthStatus.HEALTHY).length;
        const atRisk = results.filter(r => r.status === HealthStatus.AT_RISK).length;
        const failed = results.filter(r => r.error).length;

        this.logger.log(`📊 Health check complete: ${healthy} healthy, ${atRisk} at risk, ${failed} failed`);
    }

    /**
     * Manual trigger for health check (for testing/admin)
     */
    async manualHealthCheckAll(): Promise<any[]> {
        this.logger.log('🔄 Manual health check triggered');
        
        const plots = await this.getAllPlotsFromChain();
        const results = [];

        for (const plot of plots) {
            const result = await this.checkAndRecordPlotHealth(plot);
            results.push(result);
        }

        return results;
    }

    /**
     * Get oracle status
     */
    getStatus() {
        return {
            initialized: this.isInitialized,
            walletAddress: this.wallet?.address || null,
            contractAddress: this.configService.get<string>('BLUE_CARBON_CONTRACT_ADDRESS') || null,
            network: this.configService.get<string>('POLYGON_RPC_URL') || 'Not configured',
        };
    }
}
