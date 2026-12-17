/**
 * Rendu par l'API Node de Remotion (un seul bundle pour tout).
 *   node scripts/render.mjs stills <id> <dossier> f1 f2 ...   images de contrôle
 *   node scripts/render.mjs video <id|all> [...]              MP4 + affiche dans ../videos
 */
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import os from 'node:os';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOCAL_SHELL = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = existsSync(LOCAL_SHELL) ? LOCAL_SHELL : null;
const chromiumOptions = {gl: 'swangle'};

const [cmd, ...args] = process.argv.slice(2);

const t0 = Date.now();
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), rspack: true, enableCaching: true});
console.log(`bundle ${((Date.now() - t0) / 1000).toFixed(1)} s`);

const comp = async (id) =>
  selectComposition({serveUrl, id, inputProps: {id}, browserExecutable, chromiumOptions, logLevel: 'error'});

if (cmd === 'stills') {
  const [id, outDir, ...frames] = args;
  mkdirSync(outDir, {recursive: true});
  const composition = await comp(id);
  for (const fr of frames) {
    const frame = Math.min(composition.durationInFrames - 1, Number(fr));
    const out = path.join(outDir, `${id}-${String(frame).padStart(5, '0')}.jpg`);
    const t = Date.now();
    await renderStill({serveUrl, composition, frame, output: out, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.5, inputProps: {id}, browserExecutable, chromiumOptions, logLevel: 'error'});
    console.log(`${out} (${Date.now() - t} ms)`);
  }
} else if (cmd === 'video') {
  const timings = JSON.parse(readFileSync(path.join(root, 'build/timings.json'), 'utf8'));
  const ids = args[0] === 'all' ? Object.keys(timings) : args;
  const outDir = path.join(root, '..', 'videos');
  mkdirSync(outDir, {recursive: true});
  for (const id of ids) {
    const composition = await comp(id);
    const t = Date.now();
    let last = 0;
    await renderMedia({
      serveUrl,
      composition,
      codec: 'h264',
      crf: 25,
      x264Preset: 'medium',
      pixelFormat: 'yuv420p',
      audioCodec: 'aac',
      audioBitrate: '160k',
      outputLocation: path.join(outDir, `${id}.mp4`),
      inputProps: {id},
      concurrency: Math.max(2, os.cpus().length),
      imageFormat: 'jpeg',
      jpegQuality: 92,
      browserExecutable,
      chromiumOptions,
      logLevel: 'error',
      onProgress: ({progress}) => {
        const p = Math.floor(progress * 10);
        if (p > last) {
          last = p;
          process.stdout.write(`${id} ${p * 10}% `);
        }
      },
    });
    const posterAt = timings[id]?.poster ?? 3;
    await renderStill({
      serveUrl,
      composition,
      frame: Math.min(composition.durationInFrames - 1, Math.round(posterAt * 30)),
      output: path.join(outDir, `${id}.jpg`),
      imageFormat: 'jpeg',
      jpegQuality: 82,
      scale: 0.5,
      inputProps: {id},
      browserExecutable,
      chromiumOptions,
      logLevel: 'error',
    });
    console.log(`\n${id} : ${((Date.now() - t) / 1000).toFixed(0)} s`);
  }
} else if (cmd === 'test') {
  // node scripts/render.mjs test <id> <from> <to> <crf> <out.mp4>
  const [id, a, b, crf, out] = args;
  const composition = await comp(id);
  const t = Date.now();
  await renderMedia({serveUrl, composition, codec: 'h264', crf: Number(crf), x264Preset: 'medium', pixelFormat: 'yuv420p', audioCodec: 'aac', audioBitrate: '160k', outputLocation: out, inputProps: {id}, frameRange: [Number(a), Number(b)], concurrency: os.cpus().length, imageFormat: 'jpeg', jpegQuality: 92, browserExecutable, chromiumOptions, logLevel: 'error'});
  console.log(`test ${((Date.now() - t) / 1000).toFixed(0)} s`);
} else {
  console.log('usage: stills <id> <dir> frames... | video <id|all> | test <id> <from> <to> <crf> <out>');
}
