// Builds www/: the same files the local server (server.js) would serve, laid out as a static
// site so Capacitor can bundle them into the Android APK. Run after `npm install`.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const WWW = path.join(ROOT, 'www');
const NM = path.join(ROOT, 'node_modules');

const rmrf = (p) => fs.rmSync(p, { recursive: true, force: true });
const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.cpSync(from, to, { recursive: true }); };
const need = (p) => { if (!fs.existsSync(p)) { console.error(`Missing ${path.relative(ROOT, p)}. Run "npm install" first.`); process.exit(1); } return p; };

// Copy an ES module and every relative module it imports (keeps three.js small: only what is used).
function copyModuleTree(entryRel, pkgRoot, destRoot) {
  const seen = new Set();
  const re = /(?:import|export)\s[^'"`;]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\s*['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g;
  (function walk(rel) {
    rel = path.normalize(rel);
    if (seen.has(rel)) return;
    seen.add(rel);
    const src = need(path.join(pkgRoot, rel));
    copy(src, path.join(destRoot, rel));
    const text = fs.readFileSync(src, 'utf8');
    for (const m of text.matchAll(re)) {
      const spec = m[1] || m[2] || m[3];
      walk(path.join(path.dirname(rel), spec));
    }
  })(entryRel);
}

rmrf(WWW);
fs.mkdirSync(WWW, { recursive: true });

// App
copy(path.join(ROOT, 'index.html'), path.join(WWW, 'index.html'));
copy(path.join(ROOT, 'src'), path.join(WWW, 'src'));
fs.writeFileSync(path.join(WWW, 'config.js'),
  `export default ${JSON.stringify({ version: require('../package.json').version })};\n`);

// Libraries (served by the server as /vendor/...)
const V = path.join(WWW, 'vendor');
const three = need(path.join(NM, 'three'));
copyModuleTree('build/three.module.js', three, path.join(V, 'three'));
copyModuleTree('examples/jsm/controls/OrbitControls.js', three, path.join(V, 'three'));
const gui = need(path.join(NM, 'lil-gui', 'dist'));
copy(path.join(gui, 'lil-gui.esm.js'), path.join(V, 'lil-gui', 'dist', 'lil-gui.esm.js'));
copy(path.join(gui, 'lil-gui.min.css'), path.join(V, 'lil-gui', 'dist', 'lil-gui.min.css'));
const mp = need(path.join(NM, '@mediapipe', 'tasks-vision'));
const mpOut = path.join(V, '@mediapipe', 'tasks-vision');
copy(path.join(mp, 'wasm'), path.join(mpOut, 'wasm'));
copy(path.join(mp, 'vision_bundle.mjs'), path.join(mpOut, 'vision_bundle.mjs'));
// Android's WebView server doesn't know the .mjs type, so serve the same file as .js.
copy(path.join(mp, 'vision_bundle.mjs'), path.join(mpOut, 'vision_bundle.js'));
const html = path.join(WWW, 'index.html');
fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace('vision_bundle.mjs', 'vision_bundle.js'));

// Tracking models (downloaded by `npm install` into models/)
const models = need(path.join(ROOT, 'models'));
const tasks = fs.readdirSync(models).filter((f) => f.endsWith('.task'));
if (!tasks.length) { console.error('No models in models/. Run "npm install" (it downloads them).'); process.exit(1); }
for (const f of tasks) copy(path.join(models, f), path.join(WWW, 'models', f));

console.log(`www/ ready (${tasks.length} models).`);
