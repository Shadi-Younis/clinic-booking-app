#!/usr/bin/env node
/**
 * Builds two self-contained demo files anyone can open in a browser (no server):
 *   demo/mira-patient-app.html      — the patient app (web build, demo backend)
 *   demo/mira-clinic-dashboard.html — the clinic dashboard (demo backend)
 * Usage: node scripts/build-demo-html.mjs
 */
import { execSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'demo');
mkdirSync(out, { recursive: true });
const inlineScript = (js) => js.replaceAll('</script', '<\\/script');

/**
 * Opened from a file, the page has no real URL to route on. Browsers refuse
 * history URLs there, so keep the state changes and drop the URL.
 */
const HISTORY_SHIM = `(function(){['pushState','replaceState'].forEach(function(k){var o=history[k].bind(history);history[k]=function(s,t,u){try{o(s,t,u)}catch(e){o(s,t)}}})})();`;

function buildPatientApp() {
  const app = join(root, 'apps/mobile');
  const configPath = join(app, 'app.json');
  const original = readFileSync(configPath, 'utf8');
  const config = JSON.parse(original);
  // One bundle instead of per-route chunks, so it can be inlined.
  config.expo.plugins = config.expo.plugins.map((p) =>
    p === 'expo-router' ? ['expo-router', { asyncRoutes: false }] : p,
  );
  const dist = mkdtempSync(join(tmpdir(), 'patient-web-'));
  try {
    writeFileSync(configPath, JSON.stringify(config, null, 2));
    execSync(`npx expo export --platform web --output-dir "${dist}"`, {
      cwd: app,
      stdio: 'inherit',
      env: { ...process.env, CI: '1', EXPO_PUBLIC_DATA_BACKEND: 'memory' },
    });
  } finally {
    writeFileSync(configPath, original);
  }
  const jsDir = join(dist, '_expo/static/js/web');
  const entry = readdirSync(jsDir).find((f) => f.startsWith('entry-') && f.endsWith('.js'));
  let js = readFileSync(join(jsDir, entry), 'utf8');
  // Inline the fonts the app loads (see apps/mobile/src/theme/typography.ts).
  const used =
    /(ReadexPro_(500Medium|600SemiBold)|IBMPlexSans(Arabic|Hebrew)_(400Regular|500Medium|600SemiBold))\./;
  js = js.replace(/"(\/assets\/[^"]+\.ttf)"/g, (match, path) =>
    used.test(path)
      ? `"data:font/ttf;base64,${readFileSync(join(dist, path)).toString('base64')}"`
      : match,
  );
  const html = `<!doctype html>
<html lang="ar">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
<title>Mira Clinic – demo</title>
<style>html,body{height:100%;margin:0;background:#F5F6F5;color-scheme:light}body{overflow:hidden}#root{display:flex;height:100%;flex:1}</style>
</head>
<body>
<div id="root"></div>
<script>${HISTORY_SHIM}</script>
<script>${inlineScript(js)}</script>
</body>
</html>
`;
  writeFileSync(join(out, 'mira-patient-app.html'), html);
}

function buildDashboard() {
  const app = join(root, 'apps/clinic');
  execSync('npx vite build', {
    cwd: app,
    stdio: 'inherit',
    env: { ...process.env, VITE_DATA_BACKEND: 'memory' },
  });
  const dist = join(app, 'dist');
  const assets = readdirSync(join(dist, 'assets'));
  const js = readFileSync(
    join(
      dist,
      'assets',
      assets.find((f) => /^index-.*\.js$/.test(f)),
    ),
    'utf8',
  );
  const css = readFileSync(
    join(
      dist,
      'assets',
      assets.find((f) => /^index-.*\.css$/.test(f)),
    ),
    'utf8',
  );
  let html = readFileSync(join(dist, 'index.html'), 'utf8');
  html = html
    .replace(/<script type="module"[^>]*><\/script>/, '')
    .replace(/<link rel="stylesheet" crossorigin[^>]*>/, () => `<style>${css}</style>`)
    .replace('</body>', () => `<script type="module">${inlineScript(js)}</script>\n</body>`);
  writeFileSync(join(out, 'mira-clinic-dashboard.html'), html);
}

buildPatientApp();
buildDashboard();
console.log(`Demo files written to ${out}`);
