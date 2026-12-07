// Pip and the Midnight Bell — hand-in program (Node 22, standard library only).
//
// What this program does, in three steps:
//   1. Works out where the repository lives from this file's own location
//      (never from the working directory: the grader starts it with cwd=/).
//   2. Copies the game's static files (game/) and its screenshots
//      (screenshots/) from the repository into the output directory.
//   3. Writes dossier.json there, built by the kit's vendored library.
//
// The output directory is a mount point owned by root in the grader, so
// this program never deletes, recreates or re-permissions that directory
// itself. It only clears what is inside it, entry by entry, and only
// creates the directory when it does not exist yet. Every copied file is
// given mode 0644 and every copied directory mode 0755, because the
// repository is mounted read-only (0444/0555) in the grader and the files
// handed in must be readable and writable like ordinary files.
//
// Nothing here touches the network, the clock, or any random source, and
// nothing is written anywhere except inside the output directory, so two
// runs over the same repository produce byte-identical output.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The folder this file sits in is the repository root; that is where
// game/, screenshots/ and vendor/ live, whatever the working directory is.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps the scorer itself applies: the text budget for the dossier,
// at most 4 screenshots of at most 256 KiB each, and game/ at most
// 993 entries / 48 MiB with paths of at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Remove every entry inside `dir`, leaving `dir` itself exactly as it
// is. Deleting the directory itself is forbidden here: in the grader it
// is a mount point, and removing it is refused with EPERM.
function clearContents(dir: string): void {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch (err) {
    fail(`cannot list the output directory ${dir}: ${(err as Error).message}`);
  }
  for (const entry of entries!) {
    try {
      rmSync(join(dir, entry.name), { recursive: true, force: true });
    } catch (err) {
      fail(`cannot clear ${join(dir, entry.name)} from the output directory: ${(err as Error).message}`);
    }
  }
}

// Walk a copied tree and give every plain file mode 0644 and every
// directory mode 0755. Links and special files are left alone.
function fixModes(root: string): void {
  const stack: string[] = [root];
  while (stack.length > 0) {
    const current = stack.pop()!;
    let stat;
    try {
      stat = lstatSync(current);
    } catch (err) {
      fail(`cannot stat ${current}: ${(err as Error).message}`);
    }
    if (stat.isDirectory()) {
      try {
        chmodSync(current, 0o755);
      } catch (err) {
        fail(`cannot set mode 0755 on directory ${current}: ${(err as Error).message}`);
      }
      let children;
      try {
        children = readdirSync(current, { withFileTypes: true });
      } catch (err) {
        fail(`cannot list ${current}: ${(err as Error).message}`);
      }
      for (const child of children) stack.push(join(current, child.name));
    } else if (stat.isFile()) {
      try {
        chmodSync(current, 0o644);
      } catch (err) {
        fail(`cannot set mode 0644 on file ${current}: ${(err as Error).message}`);
      }
    }
  }
}

function main(): void {
  const gameSource = join(repoRoot, 'game');
  const shotsSource = join(repoRoot, 'screenshots');
  if (!existsSync(gameSource)) fail(`game/ is missing from the repository (${repoRoot})`);
  if (!existsSync(shotsSource)) fail(`screenshots/ is missing from the repository (${repoRoot})`);

  // Make sure the output directory exists, then empty only its contents.
  // Creating it when absent is safe; removing it and making it again is not.
  if (!existsSync(outputDir)) {
    try {
      mkdirSync(outputDir, { recursive: true });
    } catch (err) {
      fail(`cannot create the output directory ${outputDir}: ${(err as Error).message}`);
    }
  } else if (!lstatSync(outputDir).isDirectory()) {
    fail(`the output path ${outputDir} exists but is not a directory`);
  }
  clearContents(outputDir);

  // Copy the game and its screenshots in, then fix the modes of the copies.
  for (const [source, dest] of [[gameSource, join(outputDir, 'game')], [shotsSource, join(outputDir, 'screenshots')]] as const) {
    try {
      cpSync(source, dest, { recursive: true });
    } catch (err) {
      fail(`cannot copy ${source} to ${dest}: ${(err as Error).message}`);
    }
    fixModes(dest);
  }

  // Build the dossier from the files now in the output directory.
  let dossier: Uint8Array;
  try {
    dossier = buildDossier(outputDir, caps);
  } catch (err) {
    if (err instanceof DossierError) fail(`no dossier.json written: ${err.message}`);
    throw err;
  }
  try {
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    // The dossier must be readable by any user too, whatever the umask is.
    chmodSync(join(outputDir, 'dossier.json'), 0o644);
  } catch (err) {
    fail(`cannot write dossier.json in ${outputDir}: ${(err as Error).message}`);
  }
}

main();
