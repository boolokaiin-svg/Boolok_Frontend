const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const ts = require('typescript');

function load(file, globals = {}) {
  const context = { exports: {}, setTimeout, clearTimeout, ...globals };
  vm.runInNewContext(ts.transpileModule(
    fs.readFileSync(path.join(__dirname, '..', file), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } },
  ).outputText, context);
  return context.exports;
}

const { createOptionalUpdatePrompt, PLAY_STORE_APP_URL, PLAY_STORE_WEB_URL } = load('lib/optionalAppUpdate.ts');
const available = { packageName: 'com.boolokgpt', updateAvailable: true, availableVersionCode: 12 };
const flush = () => new Promise(resolve => setImmediate(resolve));

function fixture(options = {}) {
  const alerts = [], links = [];
  let active = options.active ?? true;
  let checks = 0;
  let time = 0;
  const prompt = createOptionalUpdatePrompt({
    checkForUpdate: async () => { checks++; return options.check ? options.check() : available; },
    openURL: async url => { links.push(url); if (options.open) await options.open(url); },
    showAlert: (title, message, buttons, settings) => alerts.push({ title, message, buttons, settings }),
    isActive: () => active,
    now: () => time,
  });
  return { prompt, alerts, links, checks: () => checks, advance: delta => { time += delta; }, activate: () => { active = true; prompt.onForeground(); } };
}

test('available updates show a dismissible alert without starting an update or opening the store', async () => {
  const f = fixture(); await f.prompt.check();
  assert.equal(f.alerts.length, 1);
  assert.equal(f.alerts[0].title, 'Update available');
  assert.equal(f.alerts[0].settings.cancelable, true);
  assert.equal(f.alerts[0].buttons[0].text, 'Later');
  assert.equal(f.alerts[0].buttons[0].style, 'cancel');
  assert.equal(f.alerts[0].buttons[0].onPress, undefined);
  assert.equal(f.links.length, 0);
  f.activate(); await f.prompt.check();
  assert.equal(f.alerts.length, 1);
  assert.equal(f.checks(), 1);
});

test('choosing Update opens the correct Google Play app listing', async () => {
  const f = fixture(); await f.prompt.check();
  f.alerts[0].buttons[1].onPress(); await flush();
  assert.deepEqual(f.links, [PLAY_STORE_APP_URL]);
});

test('the web Play listing is a fallback when the Google Play app cannot open', async () => {
  const f = fixture({ open: async url => { if (url.startsWith('market:')) throw Error('No handler'); } });
  await f.prompt.check(); f.alerts[0].buttons[1].onPress(); await flush();
  assert.deepEqual(f.links, [PLAY_STORE_APP_URL, PLAY_STORE_WEB_URL]);
});

test('store failures are handled and the current app remains usable', async () => {
  const f = fixture({ open: async () => { throw Error('Unavailable'); } });
  await f.prompt.check(); f.alerts[0].buttons[1].onPress(); await flush();
  assert.equal(f.alerts[1].title, 'Unable to open Google Play');
  assert.match(f.alerts[1].message, /keep using BoolokOne/);
  assert.equal(f.alerts[1].settings.cancelable, true);
});

test('current versions, malformed results and other package names never prompt', async () => {
  for (const value of [null, {}, { ...available, updateAvailable: false },
    { ...available, availableVersionCode: 0 }, { ...available, availableVersionCode: '12' },
    { ...available, availableVersionCode: 1.5 }, { ...available, packageName: 'other.app' }]) {
    const f = fixture({ check: async () => value }); await f.prompt.check();
    assert.equal(f.alerts.length, 0); assert.equal(f.links.length, 0);
  }
});

test('offline or rejected checks do not prompt or interrupt startup', async () => {
  const f = fixture({ check: async () => { throw Error('Offline'); } });
  await f.prompt.check(); assert.equal(f.alerts.length, 0);
});

test('a background result waits for the foreground and never repeats after dismissal', async () => {
  const f = fixture({ active: false }); await f.prompt.check();
  assert.equal(f.alerts.length, 0); f.activate(); assert.equal(f.alerts.length, 1);
  f.activate(); assert.equal(f.alerts.length, 1);
});

test('unmounting cancels a pending prompt and ignores late availability results', async () => {
  let resolve;
  const f = fixture({ check: () => new Promise(done => { resolve = done; }) });
  const pending = f.prompt.check(); f.prompt.dispose(); resolve(available); await pending;
  f.activate(); assert.equal(f.alerts.length, 0);
});

test('concurrent startup checks only query Google Play once', async () => {
  const f = fixture(); await Promise.all([f.prompt.check(), f.prompt.check()]);
  assert.equal(f.checks(), 1); assert.equal(f.alerts.length, 1);
});

test('a failed startup check retries on foreground after the cooldown', async () => {
  let online = false;
  const f = fixture({ check: async () => { if (!online) throw Error('Offline'); return available; } });
  await f.prompt.check();
  online = true;
  f.activate(); await flush(); assert.equal(f.checks(), 1);
  f.advance(60000); f.activate(); await flush();
  assert.equal(f.checks(), 2); assert.equal(f.alerts.length, 1);
});

test('a previously unavailable update is discovered on a later foreground transition', async () => {
  let published = false;
  const f = fixture({ check: async () => published ? available : null });
  await f.prompt.check(); assert.equal(f.alerts.length, 0);
  published = true; f.advance(60000); f.activate(); await flush();
  assert.equal(f.alerts.length, 1);
  f.advance(60000); f.activate(); await flush();
  assert.equal(f.checks(), 2); assert.equal(f.alerts.length, 1);
});

test('disposed update checks never restart on foreground', async () => {
  const f = fixture({ check: async () => null });
  await f.prompt.check(); f.prompt.dispose(); f.advance(60000); f.activate(); await flush();
  assert.equal(f.checks(), 1);
});

function bridge(options = {}) {
  const timers = [];
  let calls = 0;
  const nativeModule = options.missing ? null : { checkForUpdate: async () => {
    calls++; return options.check ? options.check() : available;
  } };
  const result = load('lib/playStoreUpdates.ts', {
    __DEV__: options.dev ?? false,
    require: name => {
      if (name === 'react-native') return { Platform: { OS: options.platform || 'android' } };
      if (name === 'expo-constants') return { executionEnvironment: options.expoGo ? 'storeClient' : 'standalone' };
      if (name === 'expo-modules-core') return { requireOptionalNativeModule: () => nativeModule };
      throw Error(`Unexpected module ${name}`);
    },
    setTimeout: callback => { timers.push(callback); return timers.length; },
    clearTimeout() {},
  });
  return { ...result, timers, calls: () => calls };
}

test('the bridge skips web, iOS, development, Expo Go and missing native modules', async () => {
  for (const options of [{ platform: 'web' }, { platform: 'ios' }, { dev: true }, { expoGo: true }, { missing: true }]) {
    const b = bridge(options); assert.equal(await b.checkPlayStoreUpdate(), null); assert.equal(b.calls(), 0);
  }
});

test('the bridge returns Play availability and safely handles native failures', async () => {
  assert.deepEqual(await bridge().checkPlayStoreUpdate(), available);
  const b = bridge({ check: async () => { throw Error('Play unavailable'); } });
  assert.equal(await b.checkPlayStoreUpdate(), null);
});

test('a slow Google Play service times out without delaying access to the app', async () => {
  const b = bridge({ check: () => new Promise(() => {}) });
  const pending = b.checkPlayStoreUpdate(); b.timers[0]();
  assert.equal(await pending, null);
});
