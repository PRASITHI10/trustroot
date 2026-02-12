import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS, REPORT_STATUS } from '../config';

export interface PendingReport {
    id: string;
    projectId: string;
    reporterId: string;
    imageUri: string;
    dataHash: string;
    gps: { lat: number; lng: number };
    carbonEstimate?: number;
    status: string;
    timestamp: number;
}

export const storageService = {
    // Save pending report for offline mode
    async savePendingReport(report: PendingReport): Promise<void> {
        try {
            const existing = await this.getPendingReports();
            const updated = [...existing, report];
            await AsyncStorage.setItem(
                STORAGE_KEYS.PENDING_REPORTS,
                JSON.stringify(updated)
            );
        } catch (error) {
            console.error('Error saving pending report:', error);
            throw error;
        }
    },

    // Get all pending reports
    async getPendingReports(): Promise<PendingReport[]> {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.PENDING_REPORTS);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting pending reports:', error);
            return [];
        }
    },

    // Remove report from pending queue
    async removePendingReport(reportId: string): Promise<void> {
        try {
            const existing = await this.getPendingReports();
            const updated = existing.filter((r) => r.id !== reportId);
            await AsyncStorage.setItem(
                STORAGE_KEYS.PENDING_REPORTS,
                JSON.stringify(updated)
            );
        } catch (error) {
            console.error('Error removing pending report:', error);
            throw error;
        }
    },

    // Update report status
    async updateReportStatus(reportId: string, status: string): Promise<void> {
        try {
            const existing = await this.getPendingReports();
            const updated = existing.map((r) =>
                r.id === reportId ? { ...r, status } : r
            );
            await AsyncStorage.setItem(
                STORAGE_KEYS.PENDING_REPORTS,
                JSON.stringify(updated)
            );
        } catch (error) {
            console.error('Error updating report status:', error);
            throw error;
        }
    },

    // Save user data
    async saveUserData(userData: any): Promise<void> {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
    },

    // Get user data
    async getUserData(): Promise<any> {
        const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
        return data ? JSON.parse(data) : null;
    },

    // Clear all data
    async clearAll(): Promise<void> {
        await AsyncStorage.clear();
    },
};
