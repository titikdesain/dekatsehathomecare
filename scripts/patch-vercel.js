import fs from 'node:fs';
import path from 'node:path';

// 1. Patch Astro Vercel Adapter for modern Node runtimes
const adapterPath = path.resolve(process.cwd(), 'node_modules/@astrojs/vercel/dist/serverless/adapter.js');

if (fs.existsSync(adapterPath)) {
  let content = fs.readFileSync(adapterPath, 'utf-8');
  content = content.replaceAll("return 'nodejs18.x';", "return `nodejs${major}.x`;");
  content = content.replace(
    "20: { status: 'default' },",
    "20: { status: 'default' }, 22: { status: 'default' }, 26: { status: 'default' },"
  );
  fs.writeFileSync(adapterPath, content, 'utf-8');
  console.log('[patch-vercel] Successfully patched @astrojs/vercel for Node 26 and modern runtimes.');
} else {
  console.log('[patch-vercel] Adapter file not found, skipping patch.');
}

// 2. Patch Rollup on Windows to prevent concurrent mkdir EPERM race condition
const rollupFile = path.resolve(process.cwd(), 'node_modules/rollup/dist/es/shared/node-entry.js');
if (fs.existsSync(rollupFile)) {
  let rollupContent = fs.readFileSync(rollupFile, 'utf-8');
  if (rollupContent.includes('await mkdir(dirname(fileName), { recursive: true });') && !rollupContent.includes('for (let i = 0; i < 5; i++)')) {
    rollupContent = rollupContent.replace(
      'await mkdir(dirname(fileName), { recursive: true });',
      'for (let i = 0; i < 5; i++) { try { await mkdir(dirname(fileName), { recursive: true }); break; } catch (err) { if (err.code === "EEXIST") break; if (i === 4) throw err; await new Promise((res) => setTimeout(res, 30)); } }'
    );
    fs.writeFileSync(rollupFile, rollupContent, 'utf-8');
    console.log('[patch-vercel] Successfully patched rollup Windows mkdir race condition.');
  }
}
