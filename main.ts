import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, readGameTree } from './vendor/makefun-game.ts';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

const entryRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const srcGameDir = join(entryRoot, 'game');
const srcShotsDir = join(entryRoot, 'screenshots');
const outGameDir = join(outDir, 'game');
const outShotsDir = join(outDir, 'screenshots');

mkdirSync(outDir, { recursive: true });

if (existsSync(srcGameDir)) {
  cpSync(srcGameDir, outGameDir, { recursive: true, force: true });
}

if (existsSync(srcShotsDir)) {
  cpSync(srcShotsDir, outShotsDir, { recursive: true, force: true });
} else {
  mkdirSync(outShotsDir, { recursive: true });
}

interface ScreenshotReport {
  count: number;
  lines: string[];
  warnings: string[];
}

function validateScreenshots(shotsDir: string): ScreenshotReport {
  const lines: string[] = [];
  const warnings: string[] = [];
  const maxBytes = DOSSIER_CAPS.screenshots.max_bytes;

  if (!existsSync(shotsDir)) {
    warnings.push('screenshots/ directory is missing.');
    return { count: 0, lines, warnings };
  }

  const entries = readdirSync(shotsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  for (const name of entries) {
    const size = lstatSync(join(shotsDir, name)).size;
    lines.push(`  - ${name}: ${size} bytes`);
    if (size > maxBytes) {
      warnings.push(`WARNING: screenshots/${name} is ${size} bytes (exceeds ${maxBytes}-byte cap).`);
    }
    if (!/\.(?:png|jpg)$/i.test(name)) {
      warnings.push(`WARNING: screenshots/${name} is not a .png or .jpg file.`);
    }
  }

  if (entries.length > DOSSIER_CAPS.screenshots.max) {
    warnings.push(`WARNING: screenshots/ has ${entries.length} files (exceeds max ${DOSSIER_CAPS.screenshots.max}).`);
  }

  return { count: entries.length, lines, warnings };
}

function printScreenshotSummary(report: ScreenshotReport): void {
  console.log(`Screenshots (${report.count}):`);
  if (report.lines.length === 0) {
    console.log('  (none found)');
  } else {
    for (const line of report.lines) console.log(line);
  }
  for (const warn of report.warnings) console.warn(warn);
}

const shotReport = validateScreenshots(outShotsDir);

try {
  const tree = readGameTree(outGameDir, DOSSIER_CAPS);
  const dossierBytes = buildDossier(outDir, DOSSIER_CAPS);
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);
  console.log(
    `Built Twinlight Atelier dossier: ${tree.files.length} game files (${tree.totalBytes} bytes), dossier.json (${dossierBytes.length} bytes).`,
  );
  printScreenshotSummary(shotReport);
} catch (err: unknown) {
  if (err instanceof DossierError) {
    printScreenshotSummary(shotReport);
    const capInfo = err.limit ? ` [limit: ${err.limit}]` : '';
    console.error(`Dossier refused${capInfo}: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
