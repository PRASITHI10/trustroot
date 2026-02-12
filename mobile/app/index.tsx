import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiService, Project } from '../services/api';
import { storageService } from '../services/storage';

export default function HomeScreen() {
    const router = useRouter();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [pendingCount, setPendingCount] = useState(0);
    const [userName, setUserName] = useState('Ranger');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            // Load user data
            const userData = await storageService.getUserData();
            if (userData?.fullName) {
                setUserName(userData.fullName);
            }

            // Load projects
            const projectsData = await apiService.getProjects();
            setProjects(projectsData);

            // Load pending reports count
            const pending = await storageService.getPendingReports();
            setPendingCount(pending.length);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderProject = ({ item }: { item: Project }) => (
        <TouchableOpacity
            style={styles.projectCard}
            onPress={() => router.push(`/report/new?projectId=${item.id}`)}
        >
            <Text style={styles.projectName}>{item.name}</Text>
            {item.description && (
                <Text style={styles.projectDescription}>{item.description}</Text>
            )}
            <View style={styles.projectFooter}>
                <Text style={styles.projectStatus}>Active</Text>
                <Text style={styles.projectAction}>Start Report →</Text>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0A7E8C" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.greeting}>Welcome, {userName}</Text>
                <Text style={styles.subtitle}>Blue Carbon MRV Field App</Text>
            </View>

            {/* Pending Reports Banner */}
            {pendingCount > 0 && (
                <TouchableOpacity
                    style={styles.pendingBanner}
                    onPress={() => router.push('/reports/pending')}
                >
                    <Text style={styles.pendingText}>
                        📤 {pendingCount} report{pendingCount > 1 ? 's' : ''} pending upload
                    </Text>
                    <Text style={styles.pendingAction}>Sync Now →</Text>
                </TouchableOpacity>
            )}

            {/* Projects List */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Active Projects</Text>
                <FlatList
                    data={projects}
                    renderItem={renderProject}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No projects available</Text>
                    }
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        backgroundColor: '#0A7E8C',
        padding: 20,
        paddingTop: 60,
    },
    greeting: {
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
    pendingBanner: {
        backgroundColor: '#FFA500',
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    pendingText: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
    pendingAction: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    section: {
        flex: 1,
        padding: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 12,
        color: '#333',
    },
    listContent: {
        paddingBottom: 20,
    },
    projectCard: {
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
    projectName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    projectDescription: {
        fontSize: 14,
        color: '#666',
        marginBottom: 12,
    },
    projectFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    projectStatus: {
        fontSize: 12,
        color: '#4CAF50',
        fontWeight: '600',
    },
    projectAction: {
        fontSize: 14,
        color: '#0A7E8C',
        fontWeight: '600',
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
        marginTop: 40,
    },
});
