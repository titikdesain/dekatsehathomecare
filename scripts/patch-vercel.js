import fs from 'node:fs';
import path from 'node:path';

const targetPath = path.resolve(process.cwd(), 'node_modules/@astrojs/vercel/dist/serverless/adapter.js');

if (fs.existsSync(targetPath)) {
  let content = fs.readFileSync(targetPath, 'utf-8');
  content = content.replaceAll("return 'nodejs18.x';", "return `nodejs${major}.x`;");
  content = content.replace(
    "20: { status: 'default' },",
    "20: { status: 'default' }, 22: { status: 'default' }, 26: { status: 'default' },"
  );
  fs.writeFileSync(targetPath, content, 'utf-8');
  console.log('[patch-vercel] Successfully patched @astrojs/vercel for Node 26 and modern runtimes.');
} else {
  console.log('[patch-vercel] Adapter file not found, skipping patch.');
}
