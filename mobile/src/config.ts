// API Configuration
export const API_BASE_URL = __DEV__
    ? 'http://localhost:5000'
    : 'https://api.trustroot.io';

// App Configuration
export const APP_CONFIG = {
    name: 'TrustRoot Guardian',
    version: '1.0.0',
    offlineMode: true,
    maxPhotoSize: 5 * 1024 * 1024, // 5MB
    gpsAccuracy: 10, // meters
};

// Storage Keys
export const STORAGE_KEYS = {
    USER_TOKEN: 'user_token',
    USER_DATA: 'user_data',
    PENDING_REPORTS: 'pending_reports',
    PROJECTS: 'projects',
    GUARDIAN_DATA: 'guardian_data',
};

// Report Status
export const REPORT_STATUS = {
    DRAFT: 'DRAFT',
    PENDING_UPLOAD: 'PENDING_UPLOAD',
    UPLOADED: 'UPLOADED',
    VERIFIED: 'VERIFIED',
    REJECTED: 'REJECTED',
};

// Health Status
export const HEALTH_STATUS = {
    HEALTHY: 'HEALTHY',
    DEGRADED: 'DEGRADED', 
    CRITICAL: 'CRITICAL',
};
