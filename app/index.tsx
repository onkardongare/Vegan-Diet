// app/index.tsx
// Entry Point - Redirects to main app

import { Redirect } from 'expo-router';

export default function Index() {
    return <Redirect href="/(tabs)" />;
}
