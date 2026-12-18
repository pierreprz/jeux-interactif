# Les choix de Léo : atelier de fabrication

Ce dossier sert à fabriquer le jeu : les 18 vidéos et l'application.
**Il n'est pas nécessaire pour jouer.** En classe, il suffit de `../index.html`,
`../assets` et `../videos` (voir `../LISEZMOI.md`).

## Organisation

| Dossier | Contenu |
|---|---|
| `src/story/story.ts` | **Le scénario complet** : chapitres, répliques, choix, questions, quiz, fiches animateur et sources. Tout part de là. |
| `src/kit/` | Le kit d'animation : personnages, décors, accessoires, effets, titres, bulles. |
| `src/videos/` | Les 18 compositions Remotion : prologue, 4 × (situation + 3 suites), épilogue. |
| `game/` | L'application de jeu, en TypeScript sans framework. Elle est compilée dans `../assets/jeu.js` et `../assets/jeu.css`. |
| `tools/` | Les outils Python : voix (Piper), musique (MIDI et FluidSynth), bruitages, alignement des mots, contrôle par transcription, détourage des personnages. |
| `scripts/` | Le rendu des vidéos, l'export du scénario, la chronologie des sous-titres et la construction du jeu. |

## Chaîne de fabrication

```sh
npm install

# 1. Scénario → JSON pour la synthèse vocale
npx esbuild scripts/export-script.ts --bundle --platform=node --format=esm \
  --outfile=build/export-script.mjs && node build/export-script.mjs

# 2. Voix, musiques, bruitages (Python avec piper, mido, numpy ; FluidSynth)
/opt/tts/venv/bin/python -I tools/tts.py         # public/voice/…
/opt/tts/venv/bin/python -I tools/music.py       # public/music/…
/opt/tts/venv/bin/python -I tools/sfx.py         # public/sfx/…
#    Alignement mot à mot (Whisper → src/story/words.json), puis :
/opt/tts/venv/bin/python -I tools/align_words.py # captions.json + envelopes.json
/opt/tts/venv/bin/python -I tools/asr_check.py   # contrôle : la voix dit-elle le bon texte ?

# 3. Vidéos (MP4 H.264 et affiche JPEG dans ../videos)
npm run dev                                      # Remotion Studio, pour prévisualiser
node scripts/render.mjs video all                # ou : video ch2-b ch3-situation …

# 4. Application de jeu
./scripts/tl.sh                                  # build/timings.json (sous-titres)
/opt/tts/venv/bin/python -I tools/ui_voice.py ../assets/voix   # voix de l'interface
node scripts/render.mjs sprites <dossier>        # personnages détourés…
python3 tools/trim_sprites.py <dossier> ../assets/img          # …puis recadrés
node scripts/build-game.mjs                      # ../assets/jeu.js, jeu.css, sfx, musique
node scripts/build-game.mjs --dev --watch        # pendant le développement
```

Vérification des types de tout le projet, vidéos et jeu compris : `npx tsc --noEmit -p .`

## Choix techniques

- **Image** : 1920 × 1080, 30 images par seconde. Le jeu est une scène fixe de
  1920 × 1080, mise à l'échelle de l'écran, pour avoir la même mise en page sur
  tous les vidéoprojecteurs.
- **Encodage des vidéos** : x264 avec `-tune animation`, CRF 28, preset `slow`.
  Chaque vidéo pèse moins de 10 Mo.
- **Sous-titres** : le jeu affiche la narration en « karaoké » à partir de
  `build/timings.json`. Les répliques des personnages sont déjà écrites dans
  les bulles des vidéos.
- **Hors ligne** : le jeu est un seul script IIFE, avec les polices intégrées.
  Il fonctionne en `file://`, sans serveur ni connexion.
- **Compatibilité** : pas de `color-mix()` ni de `:has()`, pour fonctionner sur
  les navigateurs un peu anciens des salles de classe.
- **Données** : la progression est gardée dans le `localStorage`, sous la clé
  `les-choix-de-leo/v1`. Le jeu ne fait aucun envoi réseau.
