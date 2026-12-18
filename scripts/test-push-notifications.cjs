const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const moduleObject = { exports: {} };
vm.runInNewContext(ts.transpileModule(read('lib/pushNotificationData.ts'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, { module: moduleObject, exports: moduleObject.exports });
const { getPushChatTarget } = moduleObject.exports;
const user = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const data = { type: 'message', recipientId: user, senderId: 'bbbbbbbbbbbbbbbbbbbbbbbb', conversationId: 'cccccccccccccccccccccccc' };

test('tapping a message opens only the fixed chat route for the signed-in recipient', () => {
  assert.equal(getPushChatTarget(data, user).pathname, '/(app)/messages');
  assert.equal(getPushChatTarget(data, user).params.userId, data.senderId);
  for (const id of [undefined, 'other-account']) assert.equal(getPushChatTarget(data, id), null);
  assert.equal(getPushChatTarget({ ...data, recipientId: undefined }, undefined), null);
  for (const invalid of [{ ...data, type: 'url' }, { ...data, senderId: 'https://attacker.test' }, { ...data, conversationId: '' }]) {
    assert.equal(getPushChatTarget(invalid, user), null);
  }
});

test('Android configuration uses the existing Firebase application and notification channel', () => {
  const config = JSON.parse(read('app.json')).expo;
  const firebase = JSON.parse(read('google-services.json'));
  assert(firebase.client.some(client => client.client_info.android_client_info.package_name === config.android.package));
  assert.equal(config.android.googleServicesFile, './google-services.json');
  assert(config.plugins.some(plugin => Array.isArray(plugin) && plugin[0] === 'expo-notifications' && plugin[1].defaultChannel === 'messages'));
});

function nativeFixture({ granted = true, delayedToken = false } = {}) {
  const requests = [], storage = new Map();
  let handler, resolveToken;
  const notifications = {
    AndroidImportance: { HIGH: 4 }, AndroidNotificationVisibility: { PRIVATE: 0 },
    setNotificationHandler: value => { handler = value; },
    setNotificationChannelAsync: async () => {},
    getPermissionsAsync: async () => ({ granted, canAskAgain: false }),
    getExpoPushTokenAsync: () => delayedToken ? new Promise(resolve => { resolveToken = resolve; }) : Promise.resolve({ data: 'ExpoPushToken[fixture-token]' }),
    dismissAllNotificationsAsync: async () => {},
  };
  const mocks = {
    'react-native': { Platform: { OS: 'android' } }, 'expo-notifications': notifications,
    'expo-device': { isDevice: true },
    'expo-secure-store': { getItemAsync: async key => storage.get(key), setItemAsync: async (key, value) => storage.set(key, value) },
    'expo-crypto': { randomUUID: () => '11111111-1111-4111-8111-111111111111' },
    'expo-constants': { default: { easConfig: { projectId: 'fixture-project' } } },
    './api': { API_BASE_URL: 'https://api.example.test' }, './pushNotificationData': { getPushChatTarget },
  };
  const module = { exports: {} };
  vm.runInNewContext(ts.transpileModule(read('lib/pushNotifications.native.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports: module.exports, module, require: name => mocks[name],
    AbortController: require('abort-controller').AbortController, setTimeout, clearTimeout,
    fetch: async (url, options) => { requests.push({ url, ...options, body: JSON.parse(options.body) }); return { ok: true }; },
  });
  return { service: module.exports, requests, storage, handler: () => handler,
    release: () => resolveToken({ data: 'ExpoPushToken[fixture-token]' }) };
}

test('Android registers its Expo token with authentication and removes its installation on logout', async () => {
  const f = nativeFixture();
  await f.service.registerPushDevice('session', true);
  assert.equal(f.requests[0].method, 'PUT');
  assert.equal(f.requests[0].headers.Authorization, 'Bearer session');
  assert.equal(f.requests[0].body.token, 'ExpoPushToken[fixture-token]');
  await f.service.unregisterPushDevice('session');
  assert.equal(f.requests[1].method, 'DELETE');
  assert.equal(f.requests[1].body.installationId, f.requests[0].body.installationId);
});

test('permission denial never registers a push token', async () => {
  const f = nativeFixture({ granted: false }); await f.service.registerPushDevice('session', false);
  assert.equal(f.requests.length, 0);
});

test('logout cancels token registration that has not yet reached the server', async () => {
  const f = nativeFixture({ delayedToken: true });
  const registering = f.service.registerPushDevice('session', true);
  await new Promise(setImmediate);
  await f.service.unregisterPushDevice('session');
  f.release(); await registering;
  assert.equal(f.requests.length, 0);
});

test('foreground banners respect account ownership and the currently open chat', async () => {
  const f = nativeFixture();
  const notification = { request: { content: { data } } };
  f.service.setPushContext(user);
  assert.equal((await f.handler().handleNotification(notification)).shouldShowBanner, true);
  f.service.setPushContext(user, data.conversationId);
  assert.equal((await f.handler().handleNotification(notification)).shouldShowBanner, false);
  f.service.setPushContext('different-account');
  assert.equal((await f.handler().handleNotification(notification)).shouldShowBanner, false);
});
