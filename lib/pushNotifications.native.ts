import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import Constants from 'expo-constants';
import { API_BASE_URL } from './api';
import { getPushChatTarget } from './pushNotificationData';

const INSTALLATION_KEY = 'push_installation_id';
let generation = 0;
let serverWrite: Promise<Response> | undefined;
let activeUser: string | undefined;
let activeConversation: string | undefined;

async function pushRequest(method: 'PUT' | 'DELETE', authToken: string, body: object) {
  // React Native 0.81 provides AbortController, but not AbortSignal.timeout.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    return await fetch(`${API_BASE_URL}/api/push/device`, {
      method, headers: { Authorization: `Bearer ${authToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: controller.signal,
    });
  } finally { clearTimeout(timer); }
}

export function setPushContext(userId?: string, conversationId?: string) {
  activeUser = userId;
  activeConversation = conversationId;
}

Notifications.setNotificationHandler({
  handleNotification: async notification => {
    const data = notification.request.content.data;
    const show = Boolean(getPushChatTarget(data, activeUser)) && data.conversationId !== activeConversation;
    return { shouldShowBanner: show, shouldShowList: show, shouldPlaySound: show, shouldSetBadge: false };
  },
});

export function cancelPushRegistration() { generation++; }

export async function unregisterPushDevice(authToken: string | null) {
  if (Platform.OS !== 'android') return;
  generation++;
  // Wait for any registration HTTP write so logout removes the resulting record.
  await serverWrite?.catch(() => undefined);
  const installationId = await SecureStore.getItemAsync(INSTALLATION_KEY);
  if (authToken && installationId) {
    const result = await pushRequest('DELETE', authToken, { installationId });
    if (!result.ok && result.status !== 401 && result.status !== 403) throw new Error('Could not unregister notifications.');
  }
  await Notifications.dismissAllNotificationsAsync();
}

export async function registerPushDevice(authToken: string, askPermission: boolean) {
  if (Platform.OS !== 'android' || !Device.isDevice || Constants.appOwnership === 'expo') return;
  const startedGeneration = generation;
  await Notifications.setNotificationChannelAsync('messages', {
    name: 'Messages', importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250], lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
    sound: 'default',
  });
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && askPermission && permission.canAskAgain) permission = await Notifications.requestPermissionsAsync();
  if (startedGeneration !== generation) return;
  if (!permission.granted) {
    await unregisterPushDevice(authToken);
    return;
  }
  const projectId = Constants.easConfig?.projectId || Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) throw new Error('Notification project ID is missing.');
  const pushToken = await Notifications.getExpoPushTokenAsync({ projectId });
  if (startedGeneration !== generation) return;
  let installationId = await SecureStore.getItemAsync(INSTALLATION_KEY);
  if (!installationId) {
    installationId = Crypto.randomUUID();
    await SecureStore.setItemAsync(INSTALLATION_KEY, installationId);
  }
  if (startedGeneration !== generation) return;
  serverWrite = pushRequest('PUT', authToken, { installationId, token: pushToken.data });
  const result = await serverWrite;
  if (!result.ok) throw new Error(`Notification registration returned HTTP ${result.status}.`);
}
