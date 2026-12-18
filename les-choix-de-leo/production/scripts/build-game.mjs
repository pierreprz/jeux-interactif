// Construit l'application de jeu (dossier les-choix-de-leo/) :
//   assets/jeu.js + assets/jeu.css  ← game/*.ts (esbuild, un seul fichier, fonctionne en file://)
//   assets/sfx/*.mp3, assets/music/*.mp3 ← public/sfx, public/music (ffmpeg)
// Les voix (tools/ui_voice.py) et les personnages (tools/trim_sprites.py) sont produits à part.
//
// Usage : node scripts/build-game.mjs [--watch]
import {build, context} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAME = path.resolve(ROOT, '..');
const ASSETS = path.join(GAME, 'assets');

const SFX = ['applause', 'bell', 'blip', 'coin', 'ding', 'jingle', 'levelup', 'magic', 'pop', 'sparkle', 'success', 'tick', 'tock', 'whoosh', 'whoosh-down'];
const MUSIC = ['theme', 'calm', 'triumph'];

const fresh = (src, dst) => existsSync(dst) && statSync(dst).mtimeMs >= statSync(src).mtimeMs;

function audio() {
  for (const [dir, names, args] of [
    ['sfx', SFX, ['-ac', '1', '-b:a', '96k']],
    ['music', MUSIC, ['-ac', '2', '-b:a', '128k']],
  ]) {
    mkdirSync(path.join(ASSETS, dir), {recursive: true});
    for (const n of names) {
      const src = path.join(ROOT, 'public', dir, `${n}.wav`);
      const dst = path.join(ASSETS, dir, `${n}.mp3`);
      if (fresh(src, dst)) continue;
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-codec:a', 'libmp3lame', ...args, dst]);
      console.log(`  ${dir}/${n}.mp3`);
    }
  }
}

const options = {
  entryPoints: {jeu: path.join(ROOT, 'game/main.ts')},
  bundle: true,
  format: 'iife',
  target: 'es2019',
  minify: !process.argv.includes('--dev'),
  sourcemap: false,
  outdir: ASSETS,
  loader: {'.woff2': 'dataurl', '.png': 'file', '.svg': 'text'},
  legalComments: 'none',
  logLevel: 'info',
  charset: 'utf8',
};

audio();
if (process.argv.includes('--watch')) {
  const ctx = await context({...options, minify: false});
  await ctx.watch();
  console.log('Surveillance de game/… (Ctrl+C pour arrêter)');
} else {
  await build(options);
}
