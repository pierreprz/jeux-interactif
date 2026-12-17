// Exporte le scénario (story.ts) en JSON pour l'outil de synthèse vocale.
import {writeFileSync, mkdirSync} from 'node:fs';
import {ALL_VIDEOS} from '../src/story/story.ts';

mkdirSync('build', {recursive: true});
writeFileSync('build/script.json', JSON.stringify(ALL_VIDEOS, null, 2));
const n = ALL_VIDEOS.reduce((a, v) => a + v.segs.length, 0);
const words = ALL_VIDEOS.reduce((a, v) => a + v.segs.reduce((b, s) => b + s.text.split(/\s+/).length, 0), 0);
console.log(`${ALL_VIDEOS.length} vidéos, ${n} segments, ${words} mots`);
