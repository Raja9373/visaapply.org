import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const tsxBin = path.join(rootDir, 'node_modules', '.bin', 'tsx');
const targetScript = path.join(__dirname, 'generateStaticSitemaps.ts');

const result = spawnSync(tsxBin, [targetScript, ...process.argv.slice(2)], {
  cwd: rootDir,
  stdio: 'inherit',
});

process.exit(result.status ?? 1);
