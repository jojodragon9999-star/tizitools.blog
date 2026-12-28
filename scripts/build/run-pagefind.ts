import { spawnSync } from 'node:child_process';

const mode = process.argv[2] === 'production' ? 'production' : 'preview';
const siteDir = mode === 'production' ? 'dist-production' : 'dist-preview';

const res = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['pagefind', '--site', siteDir, '--output-subdir', 'pagefind'],
  { stdio: 'inherit', shell: process.platform === 'win32' }
);
process.exit(res.status ?? 1);
