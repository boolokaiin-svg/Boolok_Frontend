export const ANDROID_PACKAGE = 'com.boolokgpt';
export const PLAY_STORE_APP_URL = `market://details?id=${ANDROID_PACKAGE}`;
export const PLAY_STORE_WEB_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;

type Button = { text: string; style?: 'cancel'; onPress?: () => void };
type UpdatePromptServices = {
  checkForUpdate: () => Promise<unknown>;
  openURL: (url: string) => Promise<unknown>;
  showAlert: (title: string, message: string, buttons: Button[], options: { cancelable: boolean }) => void;
  isActive: () => boolean;
  now?: () => number;
};

function updateIsAvailable(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const info = value as Record<string, unknown>;
  return info.packageName === ANDROID_PACKAGE && info.updateAvailable === true
    && typeof info.availableVersionCode === 'number'
    && Number.isSafeInteger(info.availableVersionCode) && info.availableVersionCode > 0;
}

export function createOptionalUpdatePrompt(services: UpdatePromptServices) {
  let checking = false;
  let lastCheckedAt = Number.NEGATIVE_INFINITY;
  let disposed = false;
  let pending = false;
  let prompted = false;
  let openingStore = false;
  const now = services.now || Date.now;

  async function check() {
    if (checking || disposed || prompted || now() - lastCheckedAt < 60000) return;
    checking = true;
    lastCheckedAt = now();
    try {
      const available = updateIsAvailable(await services.checkForUpdate());
      if (disposed) return;
      pending = available;
      onForeground();
    } catch {
      // A later foreground transition may retry; never interrupt normal usage.
    } finally { checking = false; }
  }

  async function openStore() {
    if (disposed || openingStore) return;
    openingStore = true;
    try {
      try {
        await services.openURL(PLAY_STORE_APP_URL);
      } catch {
        await services.openURL(PLAY_STORE_WEB_URL);
      }
    } catch {
      if (!disposed) services.showAlert(
        'Unable to open Google Play',
        'You can keep using BoolokOne and update from Google Play later.',
        [{ text: 'OK' }],
        { cancelable: true },
      );
    } finally {
      openingStore = false;
    }
  }

  function onForeground() {
    if (disposed || prompted || !services.isActive()) return;
    if (!pending) { void check(); return; }
    prompted = true;
    services.showAlert(
      'Update available',
      'A newer version of BoolokOne is available on Google Play. Update now or keep using this version.',
      [{ text: 'Later', style: 'cancel' }, { text: 'Update', onPress: () => { void openStore(); } }],
      { cancelable: true },
    );
  }

  return {
    check,
    onForeground,
    dispose() { disposed = true; pending = false; },
  };
}
