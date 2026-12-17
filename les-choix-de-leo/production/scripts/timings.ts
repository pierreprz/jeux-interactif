/**
 * Exporte la chronologie réelle de chaque vidéo (segments + mots, en secondes)
 * pour les sous-titres du jeu. Usage :
 *   node scripts/timings.mjs            -> build/timings.json
 *   node scripts/timings.mjs prologue   -> affiche la chronologie (images)
 */
import {writeFileSync, mkdirSync} from 'node:fs';
import {VIDEO_DEFS} from '../src/videos';
import {timelineOf} from '../src/videos/common';
import {FPS} from '../src/theme';

const only = process.argv[2];
if (only) {
  const def = VIDEO_DEFS.find((d) => d.id === only);
  if (!def) throw new Error('inconnu ' + only);
  const tl = timelineOf(def);
  console.log(`${def.id}: ${tl.duration} images (${(tl.duration / FPS).toFixed(1)} s)`);
  for (const s of tl.segs) {
    console.log(`  ${s.id.padEnd(4)} ${String(s.start).padStart(5)}-${String(s.end).padEnd(5)} ${s.who.padEnd(6)} ${s.text.slice(0, 70)}`);
    console.log('       ' + s.words.map((w) => `${w.w}@${w.s}`).join(' '));
  }
} else {
  const out: Record<string, unknown> = {};
  for (const def of VIDEO_DEFS) {
    const tl = timelineOf(def);
    out[def.id] = {
      duration: +(tl.duration / FPS).toFixed(3),
      segs: tl.segs.map((s) => ({
        id: s.id,
        who: s.who,
        kind: s.kind ?? null,
        start: +(s.start / FPS).toFixed(3),
        end: +(s.end / FPS).toFixed(3),
        text: s.text,
        words: s.words.map((w) => [w.w, +(w.s / FPS).toFixed(3), +(w.e / FPS).toFixed(3)]),
      })),
      poster: def.poster ? +(def.poster(tl) / FPS).toFixed(3) : null,
    };
  }
  mkdirSync('build', {recursive: true});
  writeFileSync('build/timings.json', JSON.stringify(out));
  console.log('build/timings.json :', Object.keys(out).length, 'vidéos');
}

// Vérifie que tous les mots-repères utilisés par les plans existent (sinon exception).
for (const def of VIDEO_DEFS) {
  const tl = timelineOf(def);
  def.shots(tl);
  def.music(tl);
  def.sfx?.(tl);
  def.poster?.(tl);
}
