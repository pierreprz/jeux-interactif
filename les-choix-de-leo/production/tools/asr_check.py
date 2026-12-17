#!/usr/bin/env python3
"""
Contrôle qualité de la voix off : transcrit chaque segment (Whisper large-v3-turbo),
calcule le taux d'erreur de mots par rapport au texte attendu, et enregistre
les horodatages mot à mot (sous-titres « karaoké » du jeu).

Sortie : build/asr-report.txt et src/story/words.json
Usage : /opt/tts/venv/bin/python -I tools/asr_check.py
"""
import json
import os
import re
import subprocess
import unicodedata

import numpy as np
from faster_whisper import WhisperModel

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

NUM = {'0': 'zéro', '1': 'un', '2': 'deux', '3': 'trois', '4': 'quatre', '5': 'cinq', '6': 'six',
       '7': 'sept', '8': 'huit', '9': 'neuf', '10': 'dix', '11': 'onze', '12': 'douze', '16': 'seize',
       '21': 'vingt et un', '22': 'vingt-deux', '23': 'vingt-trois', '30': 'trente'}


def norm(s: str):
    s = s.lower().replace('œ', 'oe').replace('’', "'")
    s = re.sub(r'\b(\d+)\s*h\b', lambda m: NUM.get(m.group(1), m.group(1)) + ' heures', s)
    s = re.sub(r'\b\d+\b', lambda m: NUM.get(m.group(0), m.group(0)), s)
    s = s.replace('-', ' ')
    s = re.sub(r"[^\w' ]+", ' ', s)
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')
    return s.split()


def wer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    d = np.zeros((len(r) + 1, len(h) + 1), dtype=int)
    d[:, 0] = range(len(r) + 1)
    d[0, :] = range(len(h) + 1)
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            d[i, j] = min(d[i - 1, j] + 1, d[i, j - 1] + 1, d[i - 1, j - 1] + (r[i - 1] != h[j - 1]))
    return d[-1, -1] / max(1, len(r))


def load16(f):
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                         capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def main():
    import sys
    only = set(a for a in sys.argv[1:] if '/' in a)
    script = json.load(open(os.path.join(ROOT, 'build', 'script.json')))
    words_path = os.path.join(ROOT, 'src', 'story', 'words.json')
    prev = json.load(open(words_path)) if (only and os.path.exists(words_path)) else {}
    model = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=4)
    words_out = {}
    lines = []
    bad = 0
    for video in script:
        words_out[video['id']] = dict(prev.get(video['id'], {}))
        for seg in video['segs']:
            if only and f"{video['id']}/{seg['id']}" not in only:
                continue
            f = os.path.join(ROOT, 'public', 'voice', video['id'], f"{seg['id']}.wav")
            segs, _ = model.transcribe(load16(f), language='fr', beam_size=5, word_timestamps=True,
                                       condition_on_previous_text=False)
            segs = list(segs)
            hyp = ' '.join(s.text.strip() for s in segs)
            ref = seg.get('say') or seg['text']
            w = wer(ref, hyp)
            words = [{'w': x.word.strip(), 's': round(x.start, 2), 'e': round(x.end, 2)}
                     for s in segs for x in (s.words or [])]
            words_out[video['id']][seg['id']] = words
            flag = '  <-- À VÉRIFIER' if w > 0.2 else ''
            if flag:
                bad += 1
            lines.append(f"{video['id']}/{seg['id']} [{seg['who']}] WER={w:.2f}{flag}\n   attendu : {seg['text']}\n   entendu : {hyp}")
        if not only:
            print(video['id'], 'ok')
    report = '\n'.join(lines)
    open(os.path.join(ROOT, 'build', 'asr-report' + ('-partial' if only else '') + '.txt'), 'w').write(report)
    json.dump(words_out, open(words_path, 'w'), ensure_ascii=False)
    if only:
        print(report)
    print(f'{bad} segment(s) à vérifier sur {sum(len(v["segs"]) for v in script)}')


if __name__ == '__main__':
    main()
