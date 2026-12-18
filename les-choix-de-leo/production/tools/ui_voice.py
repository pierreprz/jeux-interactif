#!/usr/bin/env python3
"""
Phrases de la narratrice pour l'application de jeu, en MP3 :
 - courtes consignes (compte à rebours du vote, respiration, quiz…) ;
 - lecture à voix haute des réponses A/B/C, des questions de réflexion
   et des affirmations du quiz (build/ui-voice.json, produit par
   scripts/export-script.ts).

Usage : /opt/tts/venv/bin/python -I tools/ui_voice.py ../assets/voix
"""
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tts  # noqa: E402
from piper import PiperVoice  # noqa: E402

CLIPS = {
    'trois': 'Trois !',
    'deux': 'Deux !',
    'un': 'Un !',
    'votez': 'Votez !',
    'inspirez': 'Inspirez par le nez…',
    'soufflez': 'Soufflez doucement…',
    'vrai-ou-faux': 'Vrai ou faux ?',
    'pouvoir': 'Nouveau super-pouvoir !',
    'parole': 'Qui veut expliquer son choix ?',
    'bravo': 'Bravo à toute la classe !',
    'respiration-intro': 'On va respirer tous ensemble, comme Léo. Asseyez-vous bien, le dos droit, et posez une main sur votre ventre.',
    'respiration-fin': 'Bravo. Votre corps est plus calme. Vous pouvez utiliser cette respiration avant un contrôle, ou chaque fois que vous êtes stressés.',
}


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    voices = {
        'siwis': PiperVoice.load(os.path.join(tts.MODELS, 'fr_FR-siwis-medium.onnx')),
        'tom': PiperVoice.load(os.path.join(tts.MODELS, 'fr_FR-tom-medium.onnx')),
    }
    clips = dict(CLIPS)
    extra = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build', 'ui-voice.json')
    if os.path.exists(extra):
        with open(extra, encoding='utf-8') as fh:
            clips.update({c['name']: c['text'] for c in json.load(fh)})
    only = set(sys.argv[2:])
    for name, text in clips.items():
        if only and name not in only:
            continue
        audio = tts.process({'who': 'narr', 'text': text}, voices)
        wav = os.path.join(out, name + '.wav')
        tts.write_wav(wav, audio)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '96k',
                        os.path.join(out, name + '.mp3')], check=True)
        os.remove(wav)
        print(f'{name:14s} {len(audio) / tts.OUT_SR:4.1f} s  {text}')


if __name__ == '__main__':
    main()
