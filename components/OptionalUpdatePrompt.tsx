import { useEffect, useRef } from 'react';
import { Alert, AppState, Linking, Platform } from 'react-native';
import { usePathname } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { checkPlayStoreUpdate } from '../lib/playStoreUpdates';
import { createOptionalUpdatePrompt } from '../lib/optionalAppUpdate';

export default function OptionalUpdatePrompt() {
  const { loading } = useAuth();
  const pathname = usePathname();
  const prompted = useRef(false);
  const ready = !loading && pathname !== '/' && !pathname.endsWith('auth-callback');

  useEffect(() => {
    if (!ready || prompted.current || Platform.OS !== 'android' || __DEV__) return;
    const prompt = createOptionalUpdatePrompt({
      checkForUpdate: checkPlayStoreUpdate,
      openURL: url => Linking.openURL(url),
      showAlert: (title, message, buttons, options) => {
        if (title === 'Update available') prompted.current = true;
        Alert.alert(title, message, buttons, options);
      },
      isActive: () => AppState.currentState === 'active',
    });
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') prompt.onForeground();
    });
    void prompt.check();
    return () => { prompt.dispose(); subscription.remove(); };
  }, [ready]);

  return null;
}
