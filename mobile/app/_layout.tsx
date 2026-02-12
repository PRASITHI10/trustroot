import { Stack } from 'expo-router';

export default function RootLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: '#0A7E8C',
                },
                headerTintColor: '#FFFFFF',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <Stack.Screen
                name="index"
                options={{
                    title: 'Blue Carbon MRV',
                    headerShown: false,
                }}
            />
            <Stack.Screen
                name="report/new"
                options={{
                    title: 'New Report',
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="reports/pending"
                options={{
                    title: 'Pending Reports',
                    headerShown: false,
                }}
            />
        </Stack>
    );
}
