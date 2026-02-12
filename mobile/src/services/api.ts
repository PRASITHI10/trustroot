import axios from 'axios';
import { API_BASE_URL } from '../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../config';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.USER_TOKEN);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export interface SubmitReportPayload {
    projectId: string;
    reporterId: string;
    ipfsCid: string;
    dataHash: string;
    gps: { lat: number; lng: number };
    carbonEstimate?: number;
}

export interface Project {
    id: string;
    name: string;
    description?: string;
    boundary?: any;
    ownerId: string;
}

export const apiService = {
    // Submit report to backend
    async submitReport(payload: SubmitReportPayload) {
        const response = await api.post('/reports', payload);
        return response.data;
    },

    // Get all projects
    async getProjects(): Promise<Project[]> {
        const response = await api.get('/reports/projects/all');
        return response.data;
    },

    // Get report by ID
    async getReport(id: string) {
        const response = await api.get(`/reports/${id}`);
        return response.data;
    },

    // Get all reports for a user
    async getUserReports(userId: string) {
        const response = await api.get(`/reports?reporterId=${userId}`);
        return response.data;
    },

    // Health check
    async ping() {
        try {
            const response = await api.get('/health');
            return response.status === 200;
        } catch {
            return false;
        }
    },
};
