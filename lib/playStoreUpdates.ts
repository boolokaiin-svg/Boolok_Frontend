import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { requireOptionalNativeModule } from 'expo-modules-core';

type PlayUpdatesModule = { checkForUpdate: () => Promise<unknown> };

export async function checkPlayStoreUpdate(): Promise<unknown> {
  if (Platform.OS !== 'android' || __DEV__ || Constants.executionEnvironment === 'storeClient') return null;

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const nativeModule = requireOptionalNativeModule<PlayUpdatesModule>('BoolokPlayUpdates');
    if (!nativeModule) return null;
    return await Promise.race([
      nativeModule.checkForUpdate(),
      new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), 8000); }),
    ]);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
