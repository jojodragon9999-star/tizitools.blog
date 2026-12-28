import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const outDir = path.join(root, 'public', 'images');
fs.mkdirSync(outDir, { recursive: true });

async function main() {
  const heroSvg = fs.readFileSync(path.join(root, 'src', 'assets', 'hero', 'analog-network-meter.svg'));
  const logoSvg = fs.readFileSync(path.join(root, 'src', 'assets', 'brand', 'logo-mark.svg'));

  await sharp(heroSvg).resize(880, 660).webp({ quality: 90 }).toFile(path.join(outDir, 'hero-meter-880.webp'));
  await sharp(heroSvg).resize(880, 660).png({ compressionLevel: 9 }).toFile(path.join(outDir, 'hero-meter-880.png'));
  await sharp(heroSvg).resize(520, 390).webp({ quality: 88 }).toFile(path.join(outDir, 'hero-meter-520.webp'));
  await sharp(logoSvg).resize(192, 192).png().toFile(path.join(outDir, 'logo-192.png'));

  // OG Share Image (1200x630) on warm cream background
  const ogSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#FCF9F4"/>
    <rect x="72" y="72" width="84" height="84" rx="22" fill="#FFD134"/>
    <g transform="translate(82 82) scale(1.0) rotate(14 32 32)" stroke="#23231F" stroke-width="5.6" stroke-linecap="round">
      <line x1="22" y1="12" x2="22" y2="52"/><line x1="42" y1="12" x2="42" y2="52"/>
      <line x1="22" y1="22" x2="42" y2="22"/><line x1="22" y1="32" x2="42" y2="32"/><line x1="22" y1="42" x2="42" y2="42"/>
    </g>
    <text x="180" y="114" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="36" font-weight="800" fill="#23231F">梯子工具 TiZi Tools</text>
    <text x="180" y="150" font-family="Consolas, monospace" font-size="22" fill="#686862">tizitools.blog</text>
    <rect x="72" y="295" width="470" height="34" rx="10" fill="#FFD134"/>
    <text x="72" y="255" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="64" font-weight="800" fill="#23231F">算清流量，选对工具。</text>
    <text x="72" y="330" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="34" font-weight="700" fill="#23231F">流量倍率计算 · 套餐成本对比 · 客户端适配</text>
    <text x="72" y="420" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="26" fill="#686862">34 家机场结构化事实库 · 28 款客户端档案 · 12 项本地离线计算工具</text>
  </svg>`);

  await sharp(ogSvg).png().toFile(path.join(outDir, 'og-default.png'));
  console.log('Generated responsive hero WebP/PNG, logo-192.png, and og-default.png in public/images/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
