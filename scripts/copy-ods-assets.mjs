import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'node_modules', '@ongov', 'ontario-design-system-component-library-react', 'dist', 'assets', 'fonts');
const target = path.join(root, 'public', 'assets', 'fonts');
const imageSource = path.join(root, 'node_modules', '@ongov', 'ontario-design-system-component-library-react', 'dist', 'assets', 'images');
const imageTarget = path.join(root, 'public', 'assets');

if (!fs.existsSync(source)) {
  throw new Error('Ontario Design System assets are missing. Run npm install first.');
}

let copied = 0;
for (const item of fs.readdirSync(source, { withFileTypes: true })) {
  if (!item.isDirectory()) continue;
  const from = path.join(source, item.name);
  const to = path.join(target, item.name);
  fs.mkdirSync(to, { recursive: true });
  for (const file of fs.readdirSync(from)) {
    fs.copyFileSync(path.join(from, file), path.join(to, file));
    copied += 1;
  }
}
fs.mkdirSync(imageTarget, { recursive: true });
fs.copyFileSync(
  path.join(imageSource, 'ontario-material-dropdown-arrow-48px.svg'),
  path.join(imageTarget, 'ontario-material-dropdown-arrow-48px.svg'),
);
console.log(`Prepared ${copied} Ontario Design System font files and the dropdown icon.`);
