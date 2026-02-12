import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { storageService, PendingReport } from '../../src/services/storage';
import { apiService } from '../../src/services/api';
import { REPORT_STATUS } from '../../src/config';

export default function PendingReportsScreen() {
    const router = useRouter();
    const [reports, setReports] = useState<PendingReport[]>([]);
    const [syncing, setSyncing] = useState(false);

    useEffect(() => {
        loadReports();
    }, []);

    const loadReports = async () => {
        const pending = await storageService.getPendingReports();
        setReports(pending);
    };

    const syncAll = async () => {
        setSyncing(true);
        let successCount = 0;
        let failCount = 0;

        for (const report of reports) {
            if (report.status === REPORT_STATUS.PENDING_UPLOAD) {
                try {
                    // Mock IPFS upload
                    const mockIpfsCid = 'QmMock' + Date.now();

                    await apiService.submitReport({
                        projectId: report.projectId,
                        reporterId: report.reporterId,
                        ipfsCid: mockIpfsCid,
                        dataHash: report.dataHash,
                        gps: report.gps,
                        carbonEstimate: report.carbonEstimate,
                    });

                    await storageService.updateReportStatus(
                        report.id,
                        REPORT_STATUS.UPLOADED
                    );
                    successCount++;
                } catch (error) {
                    console.error('Sync error:', error);
                    failCount++;
                }
            }
        }

        setSyncing(false);
        await loadReports();

        Alert.alert(
            'Sync Complete',
            `${successCount} reports uploaded successfully${failCount > 0 ? `, ${failCount} failed` : ''}`
        );
    };

    const deleteReport = async (reportId: string) => {
        Alert.alert(
            'Delete Report',
            'Are you sure you want to delete this report?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await storageService.removePendingReport(reportId);
                        await loadReports();
                    },
                },
            ]
        );
    };

    const renderReport = ({ item }: { item: PendingReport }) => (
        <View style={styles.reportCard}>
            <View style={styles.reportHeader}>
                <Text style={styles.reportId}>Report #{item.id.slice(-8)}</Text>
                <View
                    style={[
                        styles.statusBadge,
                        item.status === REPORT_STATUS.UPLOADED && styles.statusUploaded,
                    ]}
                >
                    <Text style={styles.statusText}>
                        {item.status === REPORT_STATUS.UPLOADED ? '✅ Uploaded' : '⏳ Pending'}
                    </Text>
                </View>
            </View>

            <Text style={styles.reportInfo}>
                GPS: {item.gps.lat.toFixed(4)}, {item.gps.lng.toFixed(4)}
            </Text>
            <Text style={styles.reportInfo}>
                Carbon: {item.carbonEstimate || 0} tonnes
            </Text>
            <Text style={styles.reportInfo}>
                Hash: {item.dataHash.substring(0, 16)}...
            </Text>

            <View style={styles.reportActions}>
                <Text style={styles.timestamp}>
                    {new Date(item.timestamp).toLocaleString()}
                </Text>
                <TouchableOpacity onPress={() => deleteReport(item.id)}>
                    <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Pending Reports</Text>
                <Text style={styles.subtitle}>
                    {reports.length} report{reports.length !== 1 ? 's' : ''} in queue
                </Text>
            </View>

            {reports.filter((r) => r.status === REPORT_STATUS.PENDING_UPLOAD).length > 0 && (
                <TouchableOpacity
                    style={styles.syncButton}
                    onPress={syncAll}
                    disabled={syncing}
                >
                    {syncing ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.syncButtonText}>📤 Sync All Reports</Text>
                    )}
                </TouchableOpacity>
            )}

            <FlatList
                data={reports}
                renderItem={renderReport}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No pending reports</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    header: {
        backgroundColor: '#0A7E8C',
        padding: 20,
        paddingTop: 60,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    subtitle: {
        fontSize: 14,
        color: '#FFFFFF',
        opacity: 0.9,
        marginTop: 4,
    },
    syncButton: {
        backgroundColor: '#4CAF50',
        padding: 16,
        margin: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    syncButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    listContent: {
        padding: 16,
    },
    reportCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    reportHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    reportId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    statusBadge: {
        backgroundColor: '#FFA500',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusUploaded: {
        backgroundColor: '#4CAF50',
    },
    statusText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },
    reportInfo: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    reportActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
    },
    timestamp: {
        fontSize: 12,
        color: '#999',
    },
    deleteText: {
        fontSize: 14,
        color: '#F44336',
        fontWeight: '600',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
    },
});
