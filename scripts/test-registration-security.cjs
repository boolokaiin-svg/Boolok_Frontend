const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../app/(auth)/register.tsx'), 'utf8');
const transpile = text => ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;

function verificationFixture({ proof = 'signed-phone-proof' } = {}) {
  const state = {}, calls = [];
  const context = {
    phoneOtp: '123456', API_BASE_URL: 'https://api.example.test',
    getFullPhoneNumber: () => '+919999999999', notify() {}, console: { error() {} },
    setIsVerifyingPhoneOtp: value => { state.loading = value; },
    setPhoneVerificationToken: value => { state.proof = value; },
    setIsPhoneVerified: value => { state.verified = value; },
    axios: { post: async (url, body) => { calls.push({ url, body }); return { data: { phoneVerificationToken: proof } }; } },
  };
  vm.runInNewContext(transpile(source.slice(source.indexOf('  const handleVerifyPhoneOtp'), source.indexOf('  // Send Email OTP'))) + '\nglobalThis.run = handleVerifyPhoneOtp;', context);
  return { state, calls, run: context.run };
}

test('SMS verification retains signed phone proof for registration', async () => {
  const f = verificationFixture(); await f.run();
  assert.equal(f.calls[0].body.otp, '123456');
  assert.equal(f.state.proof, 'signed-phone-proof'); assert.equal(f.state.verified, true); assert.equal(f.state.loading, false);
});

test('web and native send SMS through the backend', async () => {
  const calls = [], state = {};
  const context = {
    phoneNumber: '9999999999', isSendingPhoneOtp: false, isVerifyingPhoneOtp: false, phoneCountdown: 0,
    API_BASE_URL: 'https://api.example.test', getFullPhoneNumber: () => '+919999999999', notify() {},
    setIsSendingPhoneOtp: value => { state.loading = value; }, setPhoneOtp() {},
    setIsPhoneOtpSent: value => { state.sent = value; }, setPhoneCountdown: value => { state.countdown = value; },
    axios: { post: async (url, body) => { calls.push({url, body}); return {data: {success: true}}; } },
  };
  vm.runInNewContext(transpile(source.slice(source.indexOf('  const handleSendPhoneOtp'), source.indexOf('  // Exchange the SMS'))) + '\nglobalThis.run = handleSendPhoneOtp;', context);
  await context.run();
  assert.equal(calls[0].url, 'https://api.example.test/api/auth/send-phone-otp');
  assert.equal(calls[0].body.phoneNumber, '+919999999999');
  assert.equal(state.sent, true); assert.equal(state.countdown, 60); assert.equal(state.loading, false);
});

test('a response without signed proof cannot mark a phone verified', async () => {
  const f = verificationFixture({ proof: null }); await f.run();
  assert.equal(f.state.verified, undefined); assert.equal(f.state.loading, false);
});

test('registration sends the retained proof alongside existing email verification', async () => {
  let submitted;
  const context = { canSubmit: true, isPhoneVerified: true, isEmailVerified: true, emailOtp: '123456', phoneNumber: '9999999999',
    phoneOtp: '123456', fullName: 'Member', username: 'member', email: 'member@example.test', password: 'test-password',
    phoneVerificationToken: 'signed-phone-proof', verificationToken: 'signed-email-proof',
    getFullPhoneNumber: () => '+919999999999', API_BASE_URL: 'https://api.example.test',
    setSubmitState() {}, notify() {}, setTimeout() {}, signIn: async () => {}, console,
    axios: { post: async (_, body) => { submitted = body; return { data: { token: 'session', user: {} } }; } },
  };
  vm.runInNewContext(transpile(source.slice(source.indexOf('  const handleSubmit'), source.indexOf('  const buttonLabel'))) + '\nglobalThis.run = handleSubmit;', context);
  await context.run();
  assert.equal(submitted.phoneVerificationToken, 'signed-phone-proof');
  assert.equal(submitted.verificationToken, 'signed-email-proof');
});

test('store and preview builds require HTTPS while local development retains LAN support', () => {
  const configure = require('../app.config');
  const config = require('../app.json').expo;
  const previous = process.env.EAS_BUILD_PROFILE, previousNode = process.env.NODE_ENV;
  try {
    for (const profile of ['production', 'preview', 'development']) {
      process.env.EAS_BUILD_PROFILE = profile;
      const result = configure({ config });
      assert.equal(result.android.usesCleartextTraffic, profile === 'development');
      assert.equal(result.ios.infoPlist.NSAppTransportSecurity.NSAllowsArbitraryLoads, profile === 'development');
      assert.equal(result.extra.eas.projectId, config.extra.eas.projectId);
      assert.equal(result.ios.bundleIdentifier, config.ios.bundleIdentifier);
    }
    delete process.env.EAS_BUILD_PROFILE; process.env.NODE_ENV = 'development';
    assert.equal(configure({ config }).android.usesCleartextTraffic, true);
    process.env.NODE_ENV = 'production';
    assert.equal(configure({ config }).android.usesCleartextTraffic, false);
  } finally {
    if (previous === undefined) delete process.env.EAS_BUILD_PROFILE; else process.env.EAS_BUILD_PROFILE = previous;
    if (previousNode === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previousNode;
  }
});
