import { spawnSync } from 'node:child_process';

const mode = process.argv[2] === 'production' ? 'production' : 'preview';
if (mode === 'production') {
  console.error('Production build is BLOCKED until explicit deployment/indexing authorization and human review are completed.');
  process.exit(1);
}

const env = { ...process.env, TIZI_BUILD_MODE: 'preview' };
const res = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['astro', 'build'], {
  stdio: 'inherit',
  env,
  shell: process.platform === 'win32',
});
process.exit(res.status ?? 1);
