const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const context = { exports: {} };
vm.runInNewContext(ts.transpileModule(
  fs.readFileSync(path.join(__dirname, '../lib/profileDetails.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText, context);
const { profileDetails } = context.exports;

test('empty profiles prompt the owner and tell other visitors that details are absent', () => {
  assert.match(profileDetails({}, true).bio, /Add your professional bio/);
  assert.equal(profileDetails({}, false).bio, 'No bio added yet.');
  assert.equal(profileDetails({}, false).location, 'No location added');
});

test('legacy app defaults do not become professional credentials', () => {
  const result = profileDetails({
    headline: 'Real Estate Professional & BoolokOne Member',
    location: 'Global Real Estate Network',
    bio: 'Real estate professional and advisor on the BoolokOne network.',
  }, false);
  assert.equal(result.headline, 'No headline added');
  assert.equal(result.location, 'No location added');
  assert.equal(result.bio, 'No bio added yet.');
});

test('member-authored profile details remain visible without changing stored values', () => {
  const profile = { headline: ' Buyer ', location: ' Chennai ', bio: ' Looking for my first home. ' };
  const result = profileDetails(profile, false);
  assert.equal(result.headline, 'Buyer');
  assert.equal(result.location, 'Chennai');
  assert.equal(result.bio, 'Looking for my first home.');
  assert.equal(profile.bio, ' Looking for my first home. ');
});
