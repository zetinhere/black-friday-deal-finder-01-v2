// Deal Score — hand-in program for the Black Friday deal finder.
// It copies app/ and screenshots/ from beside this file to the output
// directory and writes /output/dossier.json, the summary the judge reads
// (the screenshots, the first load's files and bytes, and the source),
// with the vendored buildDossier from vendor/makefun-frontend.ts.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output tree is written with plain files (0644) and plain
// directories (0755) so the grader, which runs as another user, can
// read it; the output root itself is never re-permissioned.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });

cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Normalise modes below the output root (never the root itself):
// files 0644, directories 0755, so the grader can read everything.
function normaliseModes(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      chmodSync(p, 0o755);
      normaliseModes(p);
    } else if (st.isFile()) {
      chmodSync(p, 0o644);
    }
  }
}
normaliseModes(out);

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`wrote ${out} (app + screenshots + dossier.json)`);
