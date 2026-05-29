const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const requiredFiles = [
  path.join(rootDir, 'desktop', 'main.cjs'),
  path.join(rootDir, 'desktop', 'preload.cjs'),
  path.join(rootDir, 'backend', 'dist', 'src', 'main.js'),
  path.join(rootDir, 'backend', 'dist', 'generated', 'desktop-prisma', 'index.js'),
  path.join(rootDir, 'frontend', 'dist', 'index.html')
];

const missingFiles = requiredFiles.filter((filePath) => !fs.existsSync(filePath));

if (missingFiles.length > 0) {
  console.error('Desktop build kontrolu basarisiz. Eksik dosyalar:');
  for (const filePath of missingFiles) {
    console.error(`- ${path.relative(rootDir, filePath)}`);
  }
  console.error('Once frontend build alin: npm run build --prefix frontend');
  process.exit(1);
}

console.log('Desktop dosyalari kontrol edildi. Paketleme icin hazir.');
