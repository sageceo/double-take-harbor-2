// Double Take Harbor — make.fun entrypoint (Node 22, stdlib only).
// The grader runs this once: hand in the static game plus screenshots and
// the dossier summary, then exit. No server, nothing long-lived.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage the deliverables: game/ is required, screenshots/ copied when present.
mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });

const shotsFrom = join(root, 'screenshots');
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(shotsFrom)) {
  cpSync(shotsFrom, join(outDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate so a local run fails exactly where grading would.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes) to ${outDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`entry refused: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
