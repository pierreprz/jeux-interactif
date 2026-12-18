// Exporte le scénario (story.ts) en JSON pour l'outil de synthèse vocale :
//  - build/script.json : les 18 vidéos (tools/tts.py) ;
//  - build/ui-voice.json : les phrases lues à voix haute par l'application
//    (réponses A/B/C, questions de réflexion, affirmations du quiz → tools/ui_voice.py).
import {writeFileSync, mkdirSync} from 'node:fs';
import {ALL_VIDEOS, CHAPTERS} from '../src/story/story.ts';

mkdirSync('build', {recursive: true});
writeFileSync('build/script.json', JSON.stringify(ALL_VIDEOS, null, 2));
const n = ALL_VIDEOS.reduce((a, v) => a + v.segs.length, 0);
const words = ALL_VIDEOS.reduce((a, v) => a + v.segs.reduce((b, s) => b + s.text.split(/\s+/).length, 0), 0);
console.log(`${ALL_VIDEOS.length} vidéos, ${n} segments, ${words} mots`);

/** Aide à la prononciation (mêmes astuces que dans les vidéos). */
const say = (t: string) =>
  t
    .replace(/\bpuffs?\b/gi, 'peufe')
    .replace(/\b6e\b/g, 'sixième')
    .replace(/\b25 cl\b/g, 'vingt-cinq centilitres')
    .replace(/[«»]/g, '');

const clips: {name: string; text: string}[] = [];
for (const ch of CHAPTERS) {
  for (const c of ch.choices) {
    const title = c.title.replace(/[«»\u202F]/g, ' ').replace(/[.!?…\s]+$/, '').replace(/\s+/g, ' ').trim();
    clips.push({name: `${ch.id}-${c.key}`, text: say(`Réponse ${c.key}. ${title}. ${c.label}`)});
    clips.push({name: `${ch.id}-${c.key}-q`, text: say([c.reflection.question, c.reflection.followUp].filter(Boolean).join(' '))});
  }
  ch.quiz.forEach((q, i) => clips.push({name: `${ch.id}-quiz${i + 1}`, text: say(q.statement)}));
}
writeFileSync('build/ui-voice.json', JSON.stringify(clips, null, 2));
console.log(`${clips.length} phrases pour l'application`);
