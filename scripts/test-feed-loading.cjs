const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function fixture({ fail = false, focusedPostId, pauseFeed = false } = {}) {
  let releaseFeed;
  const feedGate = new Promise(resolve => { releaseFeed = resolve; });
  const source = fs.readFileSync(path.join(__dirname, '../app/(app)/feed.tsx'), 'utf8');
  const start = source.indexOf('const fetchPostsAndNews = useCallback');
  const end = source.indexOf('  useSafetyRefresh(', start);
  const state = { posts: [{ _id: 'existing' }], requests: [] };
  const context = {
    focusedPostId, API_BASE_URL: 'https://api.test',
    useCallback: callback => callback, getToken: async () => 'token',
    _applyLikeCache: posts => posts, Platform: { OS: 'web' },
    localStorage: { setItem() {} }, console: { error() {} },
    axios: { get: async (url, options) => {
      state.requests.push({ url, options });
      if (url.includes('/api/feed?')) {
        if (pauseFeed) await feedGate;
        if (fail) throw { response: { data: { message: 'Feed unavailable' } } };
        // A response taking 18 seconds must fit within the request timeout.
        assert(options.timeout > 18000);
        return { data: { posts: [{ _id: 'loaded' }] } };
      }
      if (url.includes('/api/users/suggested')) return { data: { suggested: [{ id: 'suggested', username: 'member', isFollowing: true }] } };
      if (url.includes('/details')) return { data: { post: { _id: focusedPostId } } };
      return { data: {} };
    } },
  };
  for (const key of ['Posts', 'FeedError', 'Loading', 'Refreshing', 'SharedPostError', 'NewsList', 'SuggestedUsers', 'FollowingMap']) {
    context[`set${key}`] = value => { state[key[0].toLowerCase() + key.slice(1)] = value; };
  }
  const code = ts.transpileModule(source.slice(start, end) + '\nglobalThis.run = fetchPostsAndNews;', {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, context);
  return { state, run: context.run, releaseFeed };
}

test('suggestions display while a slower posts request is still pending', async () => {
  const f = fixture({ pauseFeed: true });
  const request = f.run();
  try {
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(f.state.suggestedUsers[0].id, 'suggested');
    assert.equal(f.state.posts[0]._id, 'existing');
    assert.equal(f.state.followingMap({}).member, true);
  } finally { f.releaseFeed(); await request; }
});

test('feed requests allow slow server responses and display returned posts', async () => {
  const f = fixture(); await f.run();
  assert.equal(f.state.posts[0]._id, 'loaded');
  assert.equal(f.state.feedError, '');
  assert.equal(f.state.loading, false);
});

test('failed refresh preserves existing posts and exposes the API error', async () => {
  const f = fixture({ fail: true }); await f.run();
  assert.equal(f.state.posts[0]._id, 'existing');
  assert.equal(f.state.feedError, 'Feed unavailable');
  assert.equal(f.state.loading, false);
  assert.equal(f.state.refreshing, false);
});

test('shared posts load compact details with a bounded timeout', async () => {
  const f = fixture({ focusedPostId: 'shared' }); await f.run();
  assert.equal(f.state.posts[0]._id, 'shared');
  const details = f.state.requests.find(request => request.url.includes('/details'));
  assert(details.url.endsWith('?compact=1'));
  assert.equal(details.options.timeout, 60000);
});
