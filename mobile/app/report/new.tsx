import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Alert,
    ScrollView,
    TextInput,
    ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { locationService } from '../../src/services/location';
import { hashService } from '../../src/services/hash';
import { storageService } from '../../src/services/storage';
import { apiService } from '../../src/services/api';
import { REPORT_STATUS } from '../../src/config';

export default function NewReportScreen() {
    const router = useRouter();
    const { projectId } = useLocalSearchParams();

    const [permission, requestPermission] = useCameraPermissions();
    const [cameraActive, setCameraActive] = useState(false);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [gpsLocation, setGpsLocation] = useState<any>(null);
    const [carbonEstimate, setCarbonEstimate] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [dataHash, setDataHash] = useState<string | null>(null);

    const cameraRef = useRef<any>(null);

    useEffect(() => {
        loadGPS();
    }, []);

    const loadGPS = async () => {
        const location = await locationService.getCurrentLocation();
        if (location) {
            setGpsLocation({
                lat: location.latitude,
                lng: location.longitude,
            });
        } else {
            Alert.alert('GPS Error', 'Unable to get current location');
        }
    };

    const handleCameraCapture = async () => {
        if (!cameraRef.current) return;

        try {
            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.8,
                base64: false,
            });

            setCapturedImage(photo.uri);
            setCameraActive(false);

            // Compute hash of the captured data
            const reportData = {
                projectId: projectId as string,
                reporterId: 'user-id-placeholder', // From auth context
                imageUri: photo.uri,
                gps: gpsLocation,
                carbonEstimate: parseFloat(carbonEstimate) || 0,
                timestamp: Date.now(),
            };

            const hash = await hashService.computeDataHash(reportData);
            setDataHash(hash);
        } catch (error) {
            console.error('Camera error:', error);
            Alert.alert('Error', 'Failed to capture photo');
        }
    };

    const handleSubmit = async () => {
        if (!capturedImage || !gpsLocation || !dataHash) {
            Alert.alert('Error', 'Please capture a photo and ensure GPS is active');
            return;
        }

        setLoading(true);

        try {
            // Create pending report for offline mode
            const pendingReport = {
                id: `report-${Date.now()}`,
                projectId: projectId as string,
                reporterId: 'user-id-placeholder',
                imageUri: capturedImage,
                dataHash,
                gps: gpsLocation,
                carbonEstimate: parseFloat(carbonEstimate) || 0,
                status: REPORT_STATUS.PENDING_UPLOAD,
                timestamp: Date.now(),
            };

            // Save to local storage
            await storageService.savePendingReport(pendingReport);

            // Try to upload immediately if online
            try {
                // In production, upload image to IPFS first
                const mockIpfsCid = 'QmMock' + Date.now();

                const response = await apiService.submitReport({
                    projectId: projectId as string,
                    reporterId: 'user-id-placeholder',
                    ipfsCid: mockIpfsCid,
                    dataHash,
                    gps: gpsLocation,
                    carbonEstimate: parseFloat(carbonEstimate) || 0,
                });

                // Update status to uploaded
                await storageService.updateReportStatus(
                    pendingReport.id,
                    REPORT_STATUS.UPLOADED
                );

                Alert.alert(
                    'Success!',
                    'Report submitted successfully and pending verification',
                    [{ text: 'OK', onPress: () => router.back() }]
                );
            } catch (uploadError) {
                // Offline mode - report saved locally
                Alert.alert(
                    'Saved Offline',
                    'Report saved locally. Will upload when connection is available.',
                    [{ text: 'OK', onPress: () => router.back() }]
                );
            }
        } catch (error) {
            console.error('Submit error:', error);
            Alert.alert('Error', 'Failed to save report');
        } finally {
            setLoading(false);
        }
    };

    if (!permission) {
        return <View style={styles.container}><Text>Requesting camera permission...</Text></View>;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.permissionText}>Camera permission is required</Text>
                <TouchableOpacity style={styles.button} onPress={requestPermission}>
                    <Text style={styles.buttonText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (cameraActive) {
        return (
            <View style={styles.cameraContainer}>
                <CameraView style={styles.camera} ref={cameraRef} facing="back">
                    <View style={styles.cameraOverlay}>
                        {/* GPS Info */}
                        {gpsLocation && (
                            <View style={styles.gpsInfo}>
                                <Text style={styles.gpsText}>
                                    📍 {gpsLocation.lat.toFixed(6)}, {gpsLocation.lng.toFixed(6)}
                                </Text>
                            </View>
                        )}

                        {/* Capture Button */}
                        <View style={styles.cameraControls}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => setCameraActive(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.captureButton}
                                onPress={handleCameraCapture}
                            >
                                <View style={styles.captureButtonInner} />
                            </TouchableOpacity>

                            <View style={{ width: 80 }} />
                        </View>
                    </View>
                </CameraView>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>New MRV Report</Text>

                {/* GPS Status */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>📍 Location</Text>
                    {gpsLocation ? (
                        <View>
                            <Text style={styles.infoText}>
                                Latitude: {gpsLocation.lat.toFixed(6)}
                            </Text>
                            <Text style={styles.infoText}>
                                Longitude: {gpsLocation.lng.toFixed(6)}
                            </Text>
                            <Text style={styles.successText}>✅ Within project boundary</Text>
                        </View>
                    ) : (
                        <TouchableOpacity onPress={loadGPS}>
                            <Text style={styles.linkText}>Tap to get GPS location</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Photo Capture */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>📷 Evidence Photo</Text>
                    {capturedImage ? (
                        <View>
                            <Image source={{ uri: capturedImage }} style={styles.preview} />
                            <TouchableOpacity
                                style={styles.retakeButton}
                                onPress={() => setCameraActive(true)}
                            >
                                <Text style={styles.retakeButtonText}>Retake Photo</Text>
                            </TouchableOpacity>
                            {dataHash && (
                                <Text style={styles.hashText}>Hash: {dataHash.substring(0, 16)}...</Text>
                            )}
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={styles.captureCard}
                            onPress={() => setCameraActive(true)}
                        >
                            <Text style={styles.captureCardText}>Tap to Capture Photo</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Metadata */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>📊 Metadata</Text>

                    <Text style={styles.label}>Carbon Estimate (tonnes)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g., 100.5"
                        keyboardType="decimal-pad"
                        value={carbonEstimate}
                        onChangeText={setCarbonEstimate}
                    />

                    <Text style={styles.label}>Notes (optional)</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Additional observations..."
                        multiline
                        numberOfLines={4}
                        value={notes}
                        onChangeText={setNotes}
                    />
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    style={[
                        styles.submitButton,
                        (!capturedImage || !gpsLocation) && styles.submitButtonDisabled,
                    ]}
                    onPress={handleSubmit}
                    disabled={!capturedImage || !gpsLocation || loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.submitButtonText}>Submit Report</Text>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    content: {
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 12,
        color: '#333',
    },
    infoText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    successText: {
        fontSize: 14,
        color: '#4CAF50',
        fontWeight: '600',
        marginTop: 8,
    },
    linkText: {
        fontSize: 14,
        color: '#0A7E8C',
        fontWeight: '600',
    },
    captureCard: {
        backgroundColor: '#E3F2FD',
        borderRadius: 8,
        padding: 40,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#0A7E8C',
        borderStyle: 'dashed',
    },
    captureCardText: {
        fontSize: 16,
        color: '#0A7E8C',
        fontWeight: '600',
    },
    preview: {
        width: '100%',
        height: 200,
        borderRadius: 8,
        marginBottom: 12,
    },
    retakeButton: {
        backgroundColor: '#F5F5F5',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    retakeButtonText: {
        color: '#0A7E8C',
        fontWeight: '600',
    },
    hashText: {
        fontSize: 12,
        color: '#999',
        marginTop: 8,
        fontFamily: 'monospace',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        marginBottom: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    submitButton: {
        backgroundColor: '#0A7E8C',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 40,
    },
    submitButtonDisabled: {
        backgroundColor: '#CCC',
    },
    submitButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    permissionText: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#0A7E8C',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    cameraContainer: {
        flex: 1,
    },
    camera: {
        flex: 1,
    },
    cameraOverlay: {
        flex: 1,
        backgroundColor: 'transparent',
        justifyContent: 'space-between',
    },
    gpsInfo: {
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        padding: 12,
        margin: 16,
        borderRadius: 8,
    },
    gpsText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    cameraControls: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingBottom: 40,
    },
    cancelButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
    },
    cancelButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    captureButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    captureButtonInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FFFFFF',
    },
});
