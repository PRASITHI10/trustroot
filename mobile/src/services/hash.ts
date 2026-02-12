import * as FileSystem from 'expo-file-system';
import CryptoJS from 'crypto-js';

export interface ReportData {
    projectId: string;
    reporterId: string;
    imageUri: string;
    gps: { lat: number; lng: number };
    carbonEstimate?: number;
    timestamp: number;
}

export const hashService = {
    // Compute SHA-256 hash of report data
    async computeDataHash(data: ReportData): Promise<string> {
        const dataString = JSON.stringify({
            projectId: data.projectId,
            gps: data.gps,
            carbonEstimate: data.carbonEstimate,
            timestamp: data.timestamp,
        });

        return CryptoJS.SHA256(dataString).toString();
    },

    // Compute hash of image file
    async computeImageHash(imageUri: string): Promise<string> {
        try {
            const base64 = await FileSystem.readAsStringAsync(imageUri, {
                encoding: FileSystem.EncodingType.Base64,
            });
            return CryptoJS.SHA256(base64).toString();
        } catch (error) {
            console.error('Error computing image hash:', error);
            throw error;
        }
    },

    // Verify data integrity
    verifyHash(data: string, expectedHash: string): boolean {
        const computedHash = CryptoJS.SHA256(data).toString();
        return computedHash === expectedHash;
    },
};
