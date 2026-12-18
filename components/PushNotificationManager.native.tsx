import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { router, useGlobalSearchParams, usePathname } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../context/AuthContext';
import { cancelPushRegistration, registerPushDevice, setPushContext } from '../lib/pushNotifications.native';
import { getPushChatTarget } from '../lib/pushNotificationData';

export default function PushNotificationManager() {
  const { token, user, loading } = useAuth();
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const handled = useRef<string | null>(null);
  const userId = user?.id || user?._id;

  useEffect(() => {
    setPushContext(userId, pathname.endsWith('/messages') && typeof params.conv === 'string' ? params.conv : undefined);
  }, [userId, pathname, params.conv]);

  useEffect(() => {
    if (Platform.OS !== 'android' || loading || !token || !userId) return;
    let cancelled = false;
    let registering = false;
    const register = async (ask: boolean) => {
      if (cancelled || registering) return;
      registering = true;
      try { await registerPushDevice(token, ask); }
      catch { console.warn('[push] Registration unavailable. Check notification permission and FCM configuration.'); }
      finally { registering = false; }
    };
    const open = (response: Notifications.NotificationResponse | null) => {
      if (!response || cancelled || handled.current === response.notification.request.identifier) return;
      const target = getPushChatTarget(response.notification.request.content.data, userId);
      if (!target) return;
      handled.current = response.notification.request.identifier;
      router.push(target);
      void Notifications.clearLastNotificationResponseAsync();
    };
    void register(true);
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(open);
    const tokenSubscription = Notifications.addPushTokenListener(() => { void register(false); });
    const appSubscription = AppState.addEventListener('change', state => { if (state === 'active') void register(false); });
    void Notifications.getLastNotificationResponseAsync().then(open).catch(() => undefined);
    return () => {
      cancelled = true;
      cancelPushRegistration();
      responseSubscription.remove(); tokenSubscription.remove(); appSubscription.remove();
    };
  }, [token, userId, loading]);
  return null;
}
