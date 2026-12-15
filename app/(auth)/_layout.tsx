import { Redirect, Stack, useSegments } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';

export default function AuthLayout() {
  const { isAuthenticated } = useAuth();
  const segments = useSegments();

  // The legal, terms, and forgot-password pages are accessible without forced redirect
  const lastSegment = segments[segments.length - 1];
  const isBypassRedirectPage = lastSegment === 'legal' || lastSegment === 'terms' || lastSegment === 'forgot-password';

  if (isAuthenticated && !isBypassRedirectPage) {
    return <Redirect href="/(app)/insights" />;
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: '#F4F4F6' }}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: {
            backgroundColor: '#F4F4F6',
          },
        }}
      />
    </SafeAreaView>
  );
}
