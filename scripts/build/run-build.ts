import { spawnSync } from 'node:child_process';

const mode = process.argv[2] === 'production' ? 'production' : 'preview';
const env = { ...process.env, TIZI_BUILD_MODE: mode };
const res = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['astro', 'build'], {
  stdio: 'inherit',
  env,
  shell: process.platform === 'win32',
});
process.exit(res.status ?? 1);
