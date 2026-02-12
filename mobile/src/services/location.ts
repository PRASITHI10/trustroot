import * as Location from 'expo-location';

export interface GPSCoordinates {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
}

export const locationService = {
    async requestPermissions(): Promise<boolean> {
        const { status } = await Location.requestForegroundPermissionsAsync();
        return status === 'granted';
    },

    async getCurrentLocation(): Promise<GPSCoordinates | null> {
        try {
            const hasPermission = await this.requestPermissions();
            if (!hasPermission) {
                throw new Error('Location permission denied');
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            return {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                accuracy: location.coords.accuracy || 0,
                timestamp: location.timestamp,
            };
        } catch (error) {
            console.error('Error getting location:', error);
            return null;
        }
    },

    async isLocationEnabled(): Promise<boolean> {
        return await Location.hasServicesEnabledAsync();
    },

    // Check if coordinates are within project boundary (simplified)
    isWithinBoundary(
        coords: { lat: number; lng: number },
        boundary: any
    ): boolean {
        // For MVP, always return true
        // In production, implement proper polygon containment check
        return true;
    },
};
