#!/usr/bin/env python3
"""
Génère la voix off de toutes les vidéos à partir de build/script.json.

- Synthèse : Piper (voix françaises « siwis » et « tom », licences libres).
- Chaque personnage a un réglage (débit, hauteur) pour être reconnaissable.
- Post-traitement : hauteur (rubberband), filtre, compression douce,
  normalisation de sonie, 48 kHz.
- Sortie : public/voice/<video>/<segment>.wav + src/story/voice-manifest.json
- Un cache évite de régénérer les segments inchangés.

Usage : /opt/tts/venv/bin/python -I tools/tts.py [--force]
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import wave

import numpy as np
import pyloudnorm as pyln
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.environ.get('PIPER_MODELS', '/opt/tts/models')
OUT_SR = 48000
TARGET_LUFS = -17.0
FORCE = '--force' in sys.argv

# voix, débit (length_scale : >1 = plus lent), hauteur en demi-tons,
# formant ('shifted' rajeunit la voix, 'preserved' garde le timbre)
VOICES = {
    'narr':   dict(model='siwis', ls=1.13, st=0.0, formant='preserved'),
    'leo':    dict(model='siwis', ls=1.05, st=2.0, formant='shifted'),
    'ines':   dict(model='siwis', ls=1.04, st=2.6, formant='shifted'),
    'sami':   dict(model='siwis', ls=1.06, st=1.3, formant='shifted'),
    'jade':   dict(model='siwis', ls=1.04, st=2.4, formant='shifted'),
    'lily':   dict(model='siwis', ls=1.02, st=4.2, formant='shifted'),
    'maman':  dict(model='siwis', ls=1.10, st=-0.9, formant='preserved'),
    'mamie':  dict(model='siwis', ls=1.16, st=-2.0, formant='shifted'),
    'diallo': dict(model='siwis', ls=1.10, st=-1.6, formant='preserved'),
    'hugo':    dict(model='tom', ls=1.00, st=1.6, formant='shifted'),
    'yanis':  dict(model='tom', ls=0.98, st=2.3, formant='shifted'),
    'theo':   dict(model='tom', ls=1.02, st=1.0, formant='shifted'),
    'lucas':  dict(model='tom', ls=1.02, st=1.2, formant='shifted'),
    'fred':   dict(model='tom', ls=1.06, st=-1.2, formant='preserved'),
    'papa':   dict(model='tom', ls=1.10, st=-0.3, formant='preserved'),
    'ad':     dict(model='tom', ls=0.93, st=0.8, formant='preserved'),
}


def clean(text: str) -> str:
    t = text.replace('\u202f', ' ').replace('\u00a0', ' ')
    t = re.sub(r'[«»“”"]', '', t)
    t = t.replace('’', "'").replace('…', '...')
    t = re.sub(r'\s+', ' ', t).strip()
    return t


def synth(voice: PiperVoice, text: str, ls: float) -> tuple[np.ndarray, int]:
    cfg = SynthesisConfig(length_scale=ls, noise_scale=0.7, noise_w_scale=0.85)
    parts = []
    sr = 22050
    for chunk in voice.synthesize(text, syn_config=cfg):
        sr = chunk.sample_rate
        parts.append(chunk.audio_float_array.astype(np.float32))
        parts.append(np.zeros(int(sr * 0.22), dtype=np.float32))
    if parts:
        parts.pop()
    return np.concatenate(parts), sr


def ffmpeg_filter(audio: np.ndarray, sr: int, af: str) -> np.ndarray:
    p = subprocess.run(
        ['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', 'pipe:0',
         '-af', af, '-ar', str(OUT_SR), '-ac', '1', '-f', 'f32le', 'pipe:1'],
        input=audio.tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).copy()


def trim(audio: np.ndarray, sr: int, thr_db=-45.0, pad=0.03) -> np.ndarray:
    thr = 10 ** (thr_db / 20)
    win = int(sr * 0.01)
    env = np.array([np.abs(audio[i:i + win]).max() if i + win <= len(audio) else 0
                    for i in range(0, len(audio), win)])
    idx = np.where(env > thr)[0]
    if len(idx) == 0:
        return audio
    s = max(0, idx[0] * win - int(pad * sr))
    e = min(len(audio), (idx[-1] + 1) * win + int(pad * sr * 2))
    return audio[s:e]


def process(seg: dict, voices: dict) -> np.ndarray:
    who = 'ad' if seg.get('kind') == 'ad' else seg['who']
    cfg = VOICES.get(who, VOICES['narr'])
    text = clean(seg.get('say') or seg['text'])
    raw, sr = synth(voices[cfg['model']], text, cfg['ls'])
    filters = []
    if abs(cfg['st']) > 0.01:
        ratio = 2 ** (cfg['st'] / 12)
        filters.append(f"rubberband=pitch={ratio:.5f}:formant={cfg['formant']}:pitchq=quality")
    filters.append('highpass=f=75')
    filters.append('equalizer=f=3200:t=q:w=1.2:g=2')  # un peu de présence
    if seg.get('kind') == 'ad':
        filters.append('highpass=f=260,lowpass=f=6500,acompressor=threshold=-24dB:ratio=6:attack=5:release=80')
    else:
        filters.append('acompressor=threshold=-22dB:ratio=2.2:attack=8:release=120:makeup=1')
    if seg.get('kind') == 'thought':
        filters.append('aecho=0.8:0.55:90|170:0.32|0.18')
    out = ffmpeg_filter(raw, sr, ','.join(filters))
    out = trim(out, OUT_SR)
    meter = pyln.Meter(OUT_SR, block_size=0.2)
    try:
        lufs = meter.integrated_loudness(out)
        if np.isfinite(lufs):
            out = out * (10 ** ((TARGET_LUFS - lufs) / 20))
    except Exception:
        pass
    peak = np.abs(out).max()
    if peak > 0.89:
        out = out * (0.89 / peak)
    return out


def write_wav(path: str, audio: np.ndarray):
    pcm = np.clip(audio, -1, 1)
    pcm = (pcm * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(OUT_SR)
        w.writeframes(pcm.tobytes())


def main():
    script = json.load(open(os.path.join(ROOT, 'build', 'script.json')))
    voices = {
        'siwis': PiperVoice.load(os.path.join(MODELS, 'fr_FR-siwis-medium.onnx')),
        'tom': PiperVoice.load(os.path.join(MODELS, 'fr_FR-tom-medium.onnx')),
    }
    cache_path = os.path.join(ROOT, 'build', 'tts-cache.json')
    cache = json.load(open(cache_path)) if os.path.exists(cache_path) else {}
    manifest = {}
    n_new = 0
    for video in script:
        vdir = os.path.join(ROOT, 'public', 'voice', video['id'])
        os.makedirs(vdir, exist_ok=True)
        segs = []
        for seg in video['segs']:
            who = 'ad' if seg.get('kind') == 'ad' else seg['who']
            key_src = json.dumps([seg.get('say') or seg['text'], VOICES.get(who), seg.get('kind'), TARGET_LUFS])
            key = hashlib.sha1(key_src.encode()).hexdigest()
            path = os.path.join(vdir, f"{seg['id']}.wav")
            ck = f"{video['id']}/{seg['id']}"
            if FORCE or cache.get(ck, {}).get('key') != key or not os.path.exists(path):
                audio = process(seg, voices)
                write_wav(path, audio)
                cache[ck] = {'key': key, 'dur': len(audio) / OUT_SR}
                n_new += 1
            segs.append({'id': seg['id'], 'who': seg['who'], 'dur': round(cache[ck]['dur'], 3),
                         'pause': seg.get('pause', 0.45 if seg['who'] == 'narr' else 0.35)})
        manifest[video['id']] = segs
        total = sum(s['dur'] + s['pause'] for s in segs)
        print(f"{video['id']:16s} {len(segs):2d} segments  {total:6.1f} s")
    json.dump(cache, open(cache_path, 'w'), indent=1)
    out = os.path.join(ROOT, 'src', 'story', 'voice-manifest.json')
    json.dump(manifest, open(out, 'w'), indent=1, ensure_ascii=False)
    grand = sum(s['dur'] + s['pause'] for v in manifest.values() for s in v)
    print(f'{n_new} segments générés ; durée totale de narration : {grand/60:.1f} min')


if __name__ == '__main__':
    main()
