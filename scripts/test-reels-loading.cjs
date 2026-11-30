const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function fixture(request) {
  const source = fs.readFileSync(path.join(__dirname, '../app/(app)/insights.tsx'), 'utf8');
  const start = source.indexOf('  const fetchReels = async () =>');
  const end = source.indexOf('  const handleUploaded', start);
  const state = {};
  const context = { API_BASE_URL: 'https://api.test', Platform: { OS: 'web' },
    localStorage: { getItem: () => null, setItem() {} }, getLocalUploadedReels: () => [],
    axios: { get: request }, console: { warn() {} },
    setReelsLoading: value => { state.loading = value; },
    setReelsError: value => { state.error = value; }, setVideos: value => { state.videos = value; },
  };
  vm.runInNewContext(ts.transpileModule(source.slice(start, end) + '\nglobalThis.run = fetchReels;', { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText, context);
  return { state, run: context.run };
}

test('pending reels requests show loading until an empty response is confirmed', async () => {
  let resolve;
  const f = fixture(() => new Promise(done => { resolve = done; }));
  const pending = f.run();
  assert.equal(f.state.loading, true); assert.equal(f.state.videos, undefined);
  resolve({ data: [] }); await pending;
  assert.equal(f.state.loading, false); assert.equal(f.state.videos.length, 0); assert.equal(f.state.error, '');
});

test('failed or malformed responses show an error instead of an empty feed', async () => {
  for (const request of [async () => { throw Error('Offline'); }, async () => ({ data: {} })]) {
    const f = fixture(request); await f.run();
    assert.equal(f.state.loading, false); assert.match(f.state.error, /Could not load reels/);
    assert.equal(f.state.videos, undefined);
  }
});
