#!/usr/bin/env python3
"""
Bruitages synthétisés (numpy) et petits jingles (FluidSynth + FluidR3_GM, MIT).
Sortie : public/sfx/<nom>.wav (48 kHz)
Usage : /opt/tts/venv/bin/python -I tools/sfx.py
"""
import os
import subprocess
import wave

import mido
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'sfx')
BUILD = os.path.join(ROOT, 'build', 'sfx')
SR = 48000
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=0.2, curve=4.0):
    x = np.arange(n) / SR
    att = np.clip(x / max(a, 1e-4), 0, 1)
    dec = np.exp(-curve * np.clip(x - a, 0, None) / max(r, 1e-4))
    return att * dec


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def bandpass_sweep(noise, f0, f1, q=2.0):
    """Filtre passe-bande (biquad) dont la fréquence glisse de f0 à f1."""
    n = len(noise)
    f = np.geomspace(f0, f1, n)
    y = np.zeros(n)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(n):
        w = 2 * np.pi * f[i] / SR
        alpha = np.sin(w) / (2 * q)
        b0, b1, b2 = alpha, 0.0, -alpha
        a0, a1, a2 = 1 + alpha, -2 * np.cos(w), 1 - alpha
        out = (b0 * noise[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
        x2, x1 = x1, noise[i]
        y2, y1 = y1, out
        y[i] = out
    return y


def norm(x, peak=0.8):
    m = np.abs(x).max()
    return x * (peak / m) if m > 0 else x


def save(name, x, peak=0.8):
    os.makedirs(OUT, exist_ok=True)
    x = norm(np.asarray(x, dtype=np.float64), peak)
    fade = min(len(x), int(SR * 0.01))
    x[-fade:] *= np.linspace(1, 0, fade)
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f'{name:12s} {len(x) / SR:4.2f} s')


def gm_render(name, notes, program, bpm=120, drum=False, gain=0.7, tail=1.2, peak=0.8):
    """notes: (temps, durée, hauteur, vélocité)"""
    os.makedirs(BUILD, exist_ok=True)
    mid = mido.MidiFile(ticks_per_beat=480)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    ch = 9 if drum else 0
    tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(bpm)))
    if not drum:
        tr.append(mido.Message('program_change', channel=ch, program=program))
    tr.append(mido.Message('control_change', channel=ch, control=91, value=60))
    ev = []
    for (tt, d, p, v) in notes:
        ev.append((int(tt * 480), mido.Message('note_on', channel=ch, note=p, velocity=v)))
        ev.append((int((tt + d) * 480), mido.Message('note_off', channel=ch, note=p, velocity=0)))
    ev.sort(key=lambda e: e[0])
    last = 0
    for tick, m in ev:
        tr.append(m.copy(time=tick - last))
        last = tick
    end = max(tt + d for (tt, d, _, _) in notes)
    tr.append(mido.MetaMessage('end_of_track', time=int(tail * bpm / 60 * 480)))
    midp = os.path.join(BUILD, name + '.mid')
    rawp = os.path.join(BUILD, name + '.wav')
    mid.save(midp)
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', str(gain), '-r', str(SR), '-R', '1', '-F', rawp, SF2, midp],
                   check=True)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', rawp, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    dur = end * 60 / bpm + tail
    x = x[: int(dur * SR)]
    # coupe le silence de début
    nz = np.where(np.abs(x) > 1e-3)[0]
    if len(nz):
        x = x[max(0, nz[0] - 50):]
    save(name, x, peak)


def main():
    # Whoosh (transitions)
    n = rng.standard_normal(int(SR * 0.6))
    w = bandpass_sweep(n, 300, 4500, q=1.4) * np.sin(np.linspace(0, np.pi, len(n))) ** 2
    save('whoosh', w, 0.7)
    n = rng.standard_normal(int(SR * 0.45))
    w = bandpass_sweep(n, 2500, 400, q=1.6) * np.sin(np.linspace(0, np.pi, len(n))) ** 1.5
    save('whoosh-down', w, 0.6)

    # Pop (bulle)
    x = t(0.12)
    f = 900 * np.exp(-x * 18) + 380
    ph = 2 * np.pi * np.cumsum(f) / SR
    save('pop', np.sin(ph) * env(len(x), 0.002, 0.05, 3.5), 0.6)

    # Petit clic doux (texte)
    x = t(0.05)
    save('blip', np.sin(2 * np.pi * 1600 * x) * env(len(x), 0.001, 0.015, 4), 0.35)

    # Battements de cœur
    def thump(d=0.18, f0=62):
        x = t(d)
        f = f0 * (1 + 0.6 * np.exp(-x * 40))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.004, 0.08, 3)
    beat = np.concatenate([thump(), np.zeros(int(SR * 0.12)), thump(0.2, 55) * 0.8, np.zeros(int(SR * 0.45))])
    save('heartbeat', np.tile(beat, 2), 0.85)

    # Vibration de téléphone
    x = t(0.38)
    buzz = np.sign(np.sin(2 * np.pi * 150 * x)) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * x))
    buzz = onepole_lp(buzz, 900) * env(len(x), 0.01, 0.6, 0.6)
    save('buzz', np.concatenate([buzz, np.zeros(int(SR * 0.12)), buzz]), 0.55)

    # Canette « pschitt »
    n = rng.standard_normal(int(SR * 0.6))
    hp = n - onepole_lp(n, 2500)
    save('can', hp * env(len(n), 0.003, 0.25, 3), 0.6)

    # Toux (deux rafales de souffle filtrées)
    def burst(d):
        nn = rng.standard_normal(int(SR * d))
        b = bandpass_sweep(nn, 900, 500, q=0.9) + 0.4 * onepole_lp(nn, 400)
        return b * env(len(nn), 0.008, d * 0.6, 3)
    save('cough', np.concatenate([burst(0.22), np.zeros(int(SR * 0.08)), burst(0.18) * 0.8,
                                  np.zeros(int(SR * 0.1)), burst(0.2) * 0.7]), 0.6)

    # Tintement de verres
    x = t(1.6)
    clink = sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x * dd)
                for f, a, dd in [(2210, 1, 4), (3480, 0.6, 6), (5150, 0.4, 8), (6720, 0.2, 10)])
    save('clink', clink * env(len(x), 0.001, 1.6, 1), 0.55)

    # Coup sourd (titres)
    x = t(1.2)
    f = 90 * np.exp(-x * 3) + 32
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.003, 1.0, 2.5)
    nn = onepole_lp(rng.standard_normal(len(x)), 700) * env(len(x), 0.002, 0.2, 5)
    save('boom', boom + 0.5 * nn, 0.8)

    # Montée (riser) pour les questions
    n = rng.standard_normal(int(SR * 1.6))
    r = bandpass_sweep(n, 200, 6000, q=3) * np.linspace(0, 1, len(n)) ** 2
    save('riser', r, 0.5)

    # Frappe à la porte
    def knock():
        x = t(0.09)
        return (np.sin(2 * np.pi * 180 * x) + 0.5 * onepole_lp(rng.standard_normal(len(x)), 1200)) * env(len(x), 0.001, 0.05, 4)
    gap = np.zeros(int(SR * 0.16))
    save('knock', np.concatenate([knock(), gap, knock(), gap, knock(), np.zeros(int(SR * 0.2))]), 0.75)

    # Vent d'hiver (ambiance)
    n = rng.standard_normal(int(SR * 8))
    wind = onepole_lp(n, 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t(8)))
    save('wind', wind, 0.4)

    # Pièce / bonus de jeu (8 bits)
    def sq(f, d, v=1.0):
        x = t(d)
        return v * np.sign(np.sin(2 * np.pi * f * x)) * env(len(x), 0.002, d, 2)
    save('coin', np.concatenate([sq(988, 0.07), sq(1319, 0.22)]), 0.4)
    save('levelup', np.concatenate([sq(523, 0.08), sq(659, 0.08), sq(784, 0.08), sq(1047, 0.3)]), 0.4)
    save('gameover', np.concatenate([sq(392, 0.12), sq(330, 0.12), sq(262, 0.4)]), 0.4)

    # Mélodiques (FluidSynth)
    gm_render('ding', [(0, 0.5, 84, 100), (0.25, 1, 91, 90)], 9, bpm=120)               # glockenspiel
    gm_render('notif', [(0, 0.25, 79, 100), (0.25, 0.6, 84, 100)], 13, bpm=140)         # xylophone
    gm_render('sparkle', [(i * 0.125, 0.4, p, 80) for i, p in enumerate([72, 76, 79, 84, 88, 91])], 8, bpm=130)
    gm_render('success', [(0, 0.3, 72, 90), (0.25, 0.3, 76, 90), (0.5, 0.3, 79, 90), (0.75, 1.2, 84, 100)], 9, bpm=126)
    gm_render('tick', [(0, 0.1, 76, 90)], 0, drum=True, tail=0.15)
    gm_render('tock', [(0, 0.1, 77, 90)], 0, drum=True, tail=0.15)
    gm_render('applause', [(0, 2.5, 60, 100)], 126, bpm=60, tail=0.8)
    gm_render('bell', [(0, 2, 76, 90)], 14, bpm=60, tail=1.5)                           # cloches tubulaires
    gm_render('jingle', [(i * 0.25, 0.2, 83, 70 + (i % 2) * 20) for i in range(8)], 0, drum=True, bpm=120, tail=0.6)
    gm_render('magic', [(i * 0.08, 0.6, p, 70) for i, p in enumerate([67, 71, 74, 79, 83, 86, 91])], 98, bpm=100)
    gm_render('stinger', [(0, 1.5, p, 95) for p in (50, 57, 62, 65)], 48, bpm=90, tail=1.0)  # cordes (tension)


if __name__ == '__main__':
    main()
