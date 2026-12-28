import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright-core';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist-preview');
const SHOT_DIR = path.join(ROOT, 'private/reports/screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

function findBrowserExecutable(): string | undefined {
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function startServer(): Promise<{ server: http.Server; url: string }> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST, decodeURIComponent(reqPath));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        const notFound = path.join(DIST, '404.html');
        res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : '404');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address() as { port: number };
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function main() {
  const executablePath = findBrowserExecutable();
  if (!executablePath) {
    console.error('test:e2e BLOCKED: No Chromium/Edge/Chrome executable found.');
    process.exit(1);
  }
  const { server, url } = await startServer();
  const browser = await chromium.launch({ executablePath, headless: true });
  const consoleErrors: string[] = [];
  const overflows: string[] = [];

  try {
    const page = await browser.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });

    // 5 required viewport widths (Section 34)
    const widths = [360, 390, 768, 1280, 1440];
    for (const w of widths) {
      await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
      await page.goto(`${url}/`, { waitUntil: 'networkidle' });
      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
      if (hasOverflow) overflows.push(`/ @ ${w}px`);
      if (w === 1440) await page.screenshot({ path: path.join(SHOT_DIR, 'home-1440.png'), fullPage: false });
      if (w === 390) await page.screenshot({ path: path.join(SHOT_DIR, 'home-390.png'), fullPage: false });
    }

    // Check interactive workbench on desktop
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${url}/`, { waitUntil: 'networkidle' });
    const defaultRes = await page.locator('#wb-mult-result').innerText();
    if (!defaultRes.includes('120 GB')) throw new Error(`Expected 120 GB default, got ${defaultRes}`);
    await page.locator('#wb-already-billed').check();
    const billedRes = await page.locator('#wb-mult-result').innerText();
    if (!billedRes.includes('80 GB')) throw new Error(`Expected 80 GB when already-billed checked, got ${billedRes}`);

    // Capture key routes
    const routes: Array<[string, string]> = [
      ['/traffic/', 'pillar-traffic.png'],
      ['/plans/payment-cycle/', 'level2-payment-cycle.png'],
      ['/fix/subscription/import-failed/', 'level3-import-failed.png'],
      ['/brands/kexinyun/', 'brand-kexinyun.png'],
      ['/tools/mixed-multiplier/', 'tool-mixed-multiplier.png'],
      ['/research/client-delivery/', 'research-r01.png'],
    ];
    for (const [route, shot] of routes) {
      await page.goto(`${url}${route}`, { waitUntil: 'networkidle' });
      await page.screenshot({ path: path.join(SHOT_DIR, shot), fullPage: false });
    }

    // Check intentional 404 AFTER recording normal page console errors
    const normalConsoleErrors = [...consoleErrors];
    consoleErrors.length = 0;

    // Real 404 check
    const res404 = await page.goto(`${url}/this-page-does-not-exist-check/`, { waitUntil: 'networkidle' });
    if (!res404 || res404.status() !== 404) throw new Error(`Expected 404 status, got ${res404?.status()}`);
    await page.screenshot({ path: path.join(SHOT_DIR, '404-page.png'), fullPage: false });

    // Pagefind live search modal test
    await page.goto(`${url}/`, { waitUntil: 'networkidle' });
    await page.keyboard.press('/');
    await page.locator('#tizi-search-input').fill('小火箭');
    await page.waitForTimeout(600);
    const searchCount = await page.locator('[data-search-result]').count();
    await page.screenshot({ path: path.join(SHOT_DIR, 'search-modal.png'), fullPage: false });

    console.log(JSON.stringify({
      status: overflows.length === 0 && normalConsoleErrors.length === 0 && searchCount > 0 ? 'PASS' : 'WARN',
      browserExecutable: executablePath,
      overflows,
      consoleErrors: normalConsoleErrors,
      searchResultsForXiaoHuoJian: searchCount,
      screenshotsSavedTo: SHOT_DIR,
    }, null, 2));

    if (overflows.length > 0) process.exit(1);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('test:e2e FAILED:', err);
  process.exit(1);
});
