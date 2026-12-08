const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const source = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../components/WorkspaceSearch.tsx'), 'utf8'), {
  compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function fixture({ mode = 'profiles', query = 'member', request = async () => ({ data: { results: [{ id: 'member-id' }] } }) } = {}) {
  const states = []; const effects = []; const timers = []; const calls = []; const routes = [];
  let index = 0;
  const react = { createElement: (type, props, ...children) => ({ type, props, children }),
    useState: initial => { const key = index++; states[key] = key === 0 ? query : initial; return [states[key], value => { states[key] = value; }]; },
    useEffect: callback => effects.push(callback),
  }; react.default = react;
  const context = { exports: {}, AbortController,
    setTimeout: callback => { timers.push(callback); return timers.length; }, clearTimeout() {},
    require: name => {
      if (name === 'react') return react;
      if (name === 'react-native') return { ...Object.fromEntries(['View', 'Text', 'TextInput', 'Pressable', 'Image', 'ActivityIndicator'].map(key => [key, key])), StyleSheet: { create: value => value }, Keyboard: { dismiss() {} } };
      if (name === 'expo-router') return { router: { push: route => routes.push(route) } };
      if (name === 'axios') return { default: { get: async (...args) => { calls.push(args); return request(...args); } } };
      if (name.endsWith('/AuthContext')) return { useAuth: () => ({ token: 'test-token' }) };
      if (name.endsWith('/ThemeContext')) return { useTheme: () => ({ theme: {} }) };
      if (name.endsWith('/safetyEvents')) return { useSafetyRefresh() {} };
      if (name.endsWith('/api')) return { API_BASE_URL: 'https://api.test', resolveImageUrl: value => value };
      return { MaterialIcons: 'Icon' };
    },
  };
  vm.runInNewContext(source, context);
  const tree = context.exports.default({ mode });
  const cleanup = effects[0]();
  return { states, calls, routes, tree, run: () => timers[0]?.(), cleanup };
}

function buttons(node) {
  if (!node || typeof node !== 'object') return [];
  if (Array.isArray(node)) return node.flatMap(buttons);
  return [...(node.type === 'Pressable' ? [node] : []), ...buttons(node.children)];
}

test('profile searches use the authenticated compact endpoint and return actual users', async () => {
  const f = fixture(); await f.run();
  assert(JSON.stringify(f.tree).includes('Searching profiles'));
  assert(!JSON.stringify(f.tree).includes('No profiles found'));
  assert.equal(f.calls[0][1].params.q, 'member');
  assert.equal(f.calls[0][1].params.compact, '1');
  assert.equal(f.calls[0][1].headers.Authorization, 'Bearer test-token');
  assert.equal(f.states[1][0].id, 'member-id'); assert.equal(f.states[2], false);
});

test('short profile queries do not send requests', async () => {
  const f = fixture({ query: 'm' }); await f.run(); assert.equal(f.calls.length, 0);
});

test('cancelled search responses cannot repopulate cleared results', async () => {
  let resolve;
  const f = fixture({ request: () => new Promise(done => { resolve = done; }) });
  const pending = f.run(); f.cleanup();
  resolve({ data: { results: [{ id: 'stale' }] } }); await pending;
  assert.equal(f.states[1].length, 0); assert.equal(f.calls[0][1].signal.aborted, true);
});

test('tool searches work without a network request and navigate to the matching feature', async () => {
  for (const [query, route] of [['floor plan', '/(app)/blueprint'], ['BlueprintGeneration', '/(app)/blueprint'], ['legal', '/(app)/legal'], ['market', '/(app)/predictions']]) {
    const f = fixture({ mode: 'tools', query }); await f.run();
    assert.equal(f.calls.length, 0);
    const result = buttons(f.tree).find(button => button.props.key);
    assert(result); result.props.onPress(); assert.equal(f.routes[0], route);
  }
});

test('failed profile searches offer a useful error and stop loading', async () => {
  const f = fixture({ request: async () => { throw Error('Offline'); } }); await f.run();
  assert.match(f.states[3], /Could not search profiles/); assert.equal(f.states[2], false);
});
