#!/usr/bin/env python3
"""
Compose les musiques originales du jeu (MIDI) et les rend avec FluidSynth
et la banque de sons libre FluidR3_GM (licence MIT).

Sortie : public/music/<nom>.wav (48 kHz, stéréo, normalisé pour un fond sonore)
Usage : /opt/tts/venv/bin/python -I tools/music.py
"""
import os
import random
import subprocess

import mido

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'music')
BUILD = os.path.join(ROOT, 'build', 'midi')
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
TPB = 480

NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6,
        'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
QUAL = {'': [0, 4, 7], 'm': [0, 3, 7], 'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10], '7': [0, 4, 7, 10],
        'sus2': [0, 2, 7], 'sus4': [0, 5, 7], 'add9': [0, 4, 7, 14], 'madd9': [0, 3, 7, 14], 'dim': [0, 3, 6],
        '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9]}


def pitch(name: str) -> int:
    """'C4' -> 60, 'F#3' -> 54"""
    n = name[:-1]
    o = int(name[-1])
    return 12 * (o + 1) + NOTE[n]


def chord(sym: str):
    """'Bm7' -> (root_pc, intervals, bass_pc)"""
    bass = None
    if '/' in sym:
        sym, b = sym.split('/')
        bass = NOTE[b]
    root = sym[:2] if len(sym) > 1 and sym[1] in '#b' else sym[:1]
    q = sym[len(root):]
    r = NOTE[root]
    return r, QUAL[q], (bass if bass is not None else r)


def tones_in_range(sym, lo, hi):
    r, iv, _ = chord(sym)
    pcs = {(r + i) % 12 for i in iv}
    return [p for p in range(lo, hi + 1) if p % 12 in pcs]


def voicing(sym, center=60, n=4):
    r, iv, _ = chord(sym)
    pcs = [(r + i) % 12 for i in iv]
    cands = [p for p in range(center - 9, center + 12) if p % 12 in pcs]
    cands.sort(key=lambda p: abs(p - center))
    v = sorted(cands[:n])
    return v


def bass_note(sym, octave=2):
    _, _, b = chord(sym)
    return 12 * (octave + 1) + b


class Song:
    def __init__(self, bpm, bpb=4, seed=1):
        self.bpm = bpm
        self.bpb = bpb
        self.ch = {}
        self.rng = random.Random(seed)

    def inst(self, ch, prog, vol=100, pan=64, rev=50, cho=0):
        self.ch[ch] = {'prog': prog, 'vol': vol, 'pan': pan, 'rev': rev, 'cho': cho, 'notes': []}

    def n(self, ch, t, d, p, v, human=True):
        if human:
            t = t + self.rng.uniform(-0.012, 0.012)
            v = v + self.rng.randint(-6, 6)
        self.ch[ch]['notes'].append((max(0.0, t), max(0.05, d), int(p), max(1, min(127, int(v)))))

    def save(self, path):
        mid = mido.MidiFile(ticks_per_beat=TPB)
        meta = mido.MidiTrack()
        meta.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.bpm), time=0))
        meta.append(mido.MetaMessage('time_signature', numerator=self.bpb, denominator=4, time=0))
        mid.tracks.append(meta)
        for ch, info in self.ch.items():
            tr = mido.MidiTrack()
            msgs = []
            if ch != 9:
                msgs.append((0, mido.Message('program_change', channel=ch, program=info['prog'])))
            for cc, val in ((7, info['vol']), (10, info['pan']), (91, info['rev']), (93, info['cho'])):
                msgs.append((0, mido.Message('control_change', channel=ch, control=cc, value=val)))
            for (t, d, p, v) in info['notes']:
                on = int(t * TPB)
                off = int((t + d) * TPB)
                msgs.append((on, mido.Message('note_on', channel=ch, note=p, velocity=v)))
                msgs.append((off, mido.Message('note_off', channel=ch, note=p, velocity=0)))
            msgs.sort(key=lambda x: (x[0], 0 if x[1].type == 'note_off' else 1))
            last = 0
            for tick, m in msgs:
                tr.append(m.copy(time=tick - last))
                last = tick
            mid.tracks.append(tr)
        mid.save(path)


# ---------------------------------------------------------------------------
# Compositions
# ---------------------------------------------------------------------------

def theme():
    """Thème principal : chaleureux, plein d'élan (titre, prologue, épilogue)."""
    s = Song(96, seed=3)
    s.inst(0, 12, vol=96, pan=50, rev=60)     # marimba
    s.inst(1, 45, vol=80, pan=80, rev=50)     # pizzicato
    s.inst(2, 49, vol=70, pan=64, rev=80)     # cordes douces
    s.inst(3, 9, vol=82, pan=70, rev=80)      # glockenspiel
    s.inst(4, 32, vol=92, pan=64, rev=30)     # contrebasse
    s.inst(9, 0, vol=70, rev=30)
    prog = ['D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'A']
    mel = [  # (temps, durée, note) sur 8 mesures
        (0, 1, 'D5'), (1, 0.5, 'F#5'), (1.5, 0.5, 'A5'), (2, 1.5, 'A5'), (3.5, 0.5, 'F#5'),
        (4, 1, 'E5'), (5, 0.5, 'C#5'), (5.5, 0.5, 'E5'), (6, 2, 'A4'),
        (8, 1, 'B4'), (9, 0.5, 'D5'), (9.5, 0.5, 'F#5'), (10, 1.5, 'F#5'), (11.5, 0.5, 'E5'),
        (12, 1, 'D5'), (13, 1, 'B4'), (14, 2, 'D5'),
        (16, 1, 'D5'), (17, 0.5, 'F#5'), (17.5, 0.5, 'A5'), (18, 1, 'B5'), (19, 1, 'A5'),
        (20, 1, 'E5'), (21, 0.5, 'F#5'), (21.5, 0.5, 'E5'), (22, 2, 'C#5'),
        (24, 1, 'B4'), (25, 1, 'D5'), (26, 1, 'G5'), (27, 1, 'F#5'),
        (28, 1.5, 'E5'), (29.5, 0.5, 'F#5'), (30, 2, 'E5'),
    ]
    bars = 24
    for b in range(bars):
        c = prog[b % 8]
        t0 = b * 4
        tones = tones_in_range(c, 62, 81)
        pat = [0, 2, 1, 3, 2, 1, 3, 2]
        for i in range(8):
            p = tones[pat[i] % len(tones)]
            s.n(0, t0 + i * 0.5, 0.45, p, 74 if i % 2 == 0 else 60)
        s.n(4, t0, 1.6, bass_note(c, 2), 84)
        s.n(4, t0 + 2, 1.4, bass_note(c, 2) + 7, 72)
        if b >= 4:
            for i, p in enumerate(voicing(c, 55, 3)):
                s.n(1, t0 + 1 + i * 0.02, 0.4, p, 58)
                s.n(1, t0 + 3 + i * 0.02, 0.4, p, 52)
        for p in voicing(c, 64, 4):
            s.n(2, t0, 3.9, p, 44 if b < 8 else 52)
        # percussions légères
        for i in range(8):
            s.n(9, t0 + i * 0.5, 0.1, 70, 34 if i % 2 else 46)
        if b >= 8:
            s.n(9, t0, 0.2, 36, 58)
            s.n(9, t0 + 2.5, 0.2, 36, 44)
            s.n(9, t0 + 1, 0.2, 39, 40)
            s.n(9, t0 + 3, 0.2, 39, 44)
    for rep in (8, 16):
        for (t, d, p) in mel:
            if rep * 4 + t < bars * 4:
                s.n(3, rep * 4 + t, d * 0.95, pitch(p), 78)
    s.n(3, bars * 4, 3, pitch('D5'), 70)
    s.n(2, bars * 4, 4, pitch('D4'), 50)
    s.n(4, bars * 4, 3, pitch('D2'), 70)
    return s, bars * 4 * 60 / 96 + 4


def party():
    """Fête d'anniversaire : pop funky et joyeuse."""
    s = Song(112, seed=5)
    s.inst(0, 4, vol=88, pan=44, rev=40, cho=30)   # piano électrique
    s.inst(1, 33, vol=100, pan=64, rev=10)         # basse
    s.inst(2, 80, vol=62, pan=84, rev=50)          # lead carré
    s.inst(3, 61, vol=74, pan=70, rev=40)          # cuivres
    s.inst(9, 0, vol=96, rev=20)
    prog = ['G', 'Em7', 'C', 'D']
    hook = [(0, 0.5, 'B5'), (0.5, 0.5, 'D6'), (1, 0.75, 'E6'), (2, 0.5, 'D6'), (2.5, 0.5, 'B5'), (3, 1, 'A5'),
            (4, 0.5, 'G5'), (4.5, 0.5, 'B5'), (5, 0.75, 'D6'), (6, 1.5, 'B5'),
            (8, 0.5, 'E5'), (8.5, 0.5, 'G5'), (9, 0.75, 'C6'), (10, 0.5, 'B5'), (10.5, 0.5, 'A5'), (11, 1, 'G5'),
            (12, 0.5, 'F#5'), (12.5, 0.5, 'A5'), (13, 1, 'D6'), (14, 1.5, 'A5')]
    bars = 32
    for b in range(bars):
        c = prog[b % 4]
        t0 = b * 4
        root = bass_note(c, 2)
        for (o, d, iv) in [(0, 0.4, 0), (0.75, 0.2, 12), (1.5, 0.4, 0), (2, 0.4, 7), (2.75, 0.2, 12), (3.5, 0.4, 10 if 'm' in c else 9)]:
            s.n(1, t0 + o, d, root + iv, 92)
        for o in (0.5, 1.5, 2.5, 3.5):
            for p in voicing(c, 62, 4):
                s.n(0, t0 + o, 0.3, p, 64)
        if b % 4 == 3:
            for p in voicing(c, 70, 3):
                s.n(3, t0 + 3, 0.35, p, 70)
                s.n(3, t0 + 3.5, 0.45, p, 78)
        # batterie
        for i in range(4):
            s.n(9, t0 + i, 0.2, 36, 92 if i % 2 == 0 else 80)
        s.n(9, t0 + 1, 0.2, 39, 82)
        s.n(9, t0 + 3, 0.2, 39, 86)
        s.n(9, t0 + 1, 0.2, 38, 54)
        s.n(9, t0 + 3, 0.2, 38, 58)
        for i in range(8):
            s.n(9, t0 + i * 0.5, 0.1, 42 if i % 2 == 0 else 46 if i == 7 else 42, 60 if i % 2 == 0 else 44)
        if b % 8 == 0:
            s.n(9, t0, 1, 49, 70)
    for rep in range(4, bars, 4):
        if (rep // 4) % 2 == 1:
            for (t, d, p) in hook:
                s.n(2, rep * 4 + t, d * 0.9, pitch(p) - 12, 74)
    return s, bars * 4 * 60 / 112 + 3


def tension():
    """Moment de décision : suspense doux (fin des situations)."""
    s = Song(72, seed=7)
    s.inst(0, 48, vol=86, pan=64, rev=80)     # cordes graves
    s.inst(1, 95, vol=70, pan=50, rev=90)     # nappe
    s.inst(2, 47, vol=80, pan=64, rev=70)     # timbales
    s.inst(3, 11, vol=74, pan=80, rev=90)     # vibraphone
    s.inst(9, 0, vol=90, rev=40)
    bars = 14
    seq = ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'Bb', 'A']
    for b in range(bars):
        c = seq[b % 8]
        t0 = b * 4
        s.n(0, t0, 3.95, bass_note(c, 2), 70 + b)
        s.n(0, t0, 3.95, bass_note(c, 3), 54 + b)
        for p in voicing(c, 70, 3):
            s.n(1, t0, 3.95, p, 40 + b * 2)
        # battement de cœur
        s.n(9, t0, 0.2, 36, 76)
        s.n(9, t0 + 0.35, 0.2, 36, 60)
        s.n(9, t0 + 2, 0.2, 36, 72)
        s.n(9, t0 + 2.35, 0.2, 36, 56)
        for i, p in enumerate(tones_in_range(c, 74, 86)[:4]):
            s.n(3, t0 + 1 + i * 0.75, 0.6, p, 46)
    s.n(2, bars * 4 - 2, 2, pitch('D2'), 80)
    return s, bars * 4 * 60 / 72 + 3


def night():
    """Nuit et écrans : nappe électro mystérieuse."""
    s = Song(84, seed=11)
    s.inst(0, 89, vol=78, pan=64, rev=90)     # nappe chaude
    s.inst(1, 98, vol=70, pan=40, rev=90, cho=40)  # cristal (arpèges)
    s.inst(2, 38, vol=92, pan=64, rev=30)     # basse synthé
    s.inst(3, 8, vol=70, pan=90, rev=90)      # célesta
    s.inst(9, 0, vol=70, rev=40)
    prog = ['Am', 'F', 'C', 'G']
    bars = 24
    for b in range(bars):
        c = prog[b % 4]
        t0 = b * 4
        for p in voicing(c, 60, 4):
            s.n(0, t0, 3.95, p, 50)
        tones = tones_in_range(c, 64, 84)
        pat = [0, 1, 2, 3, 2, 1, 2, 3]
        for i in range(16):
            s.n(1, t0 + i * 0.25, 0.22, tones[pat[i % 8] % len(tones)], 52 if i % 4 == 0 else 38)
        s.n(2, t0, 1.8, bass_note(c, 2), 80)
        s.n(2, t0 + 2.5, 1.4, bass_note(c, 2), 66)
        if b >= 4:
            for i in range(8):
                s.n(9, t0 + i * 0.5, 0.1, 42, 34 if i % 2 else 46)
            s.n(9, t0, 0.2, 36, 54)
            s.n(9, t0 + 2.5, 0.2, 36, 44)
        if b >= 8 and b % 2 == 0:
            mel = tones_in_range(c, 72, 88)
            s.n(3, t0 + 1, 1, mel[1], 50)
            s.n(3, t0 + 2.5, 1.5, mel[0], 44)
    return s, bars * 4 * 60 / 84 + 4


def game():
    """Royaume Néon : musique de jeu vidéo rétro, entraînante et hypnotique."""
    s = Song(138, seed=13)
    s.inst(0, 80, vol=70, pan=54, rev=30)     # lead carré
    s.inst(1, 81, vol=60, pan=74, rev=30)     # arpèges dent de scie
    s.inst(2, 38, vol=96, pan=64, rev=10)     # basse
    s.inst(9, 0, vol=86, rev=10)
    prog = ['Cm', 'Ab', 'Eb', 'Bb']
    lead = [(0, 0.5, 'G5'), (0.5, 0.5, 'C6'), (1, 0.5, 'D6'), (1.5, 0.5, 'Eb6'), (2, 1, 'D6'), (3, 1, 'C6'),
            (4, 0.5, 'Eb6'), (4.5, 0.5, 'D6'), (5, 0.5, 'C6'), (5.5, 0.5, 'Ab5'), (6, 2, 'C6'),
            (8, 0.5, 'Bb5'), (8.5, 0.5, 'Eb6'), (9, 0.5, 'G6'), (9.5, 0.5, 'F6'), (10, 1, 'Eb6'), (11, 1, 'D6'),
            (12, 0.5, 'D6'), (12.5, 0.5, 'Eb6'), (13, 0.5, 'F6'), (13.5, 0.5, 'D6'), (14, 2, 'Bb5')]
    bars = 32
    for b in range(bars):
        c = prog[b % 4]
        t0 = b * 4
        root = bass_note(c, 2)
        for i in range(8):
            s.n(2, t0 + i * 0.5, 0.4, root + (12 if i % 2 else 0), 88)
        tones = tones_in_range(c, 60, 79)
        for i in range(16):
            s.n(1, t0 + i * 0.25, 0.2, tones[i % len(tones)], 50)
        for i in range(4):
            s.n(9, t0 + i, 0.2, 36, 90)
            s.n(9, t0 + i + 0.5, 0.1, 42, 58)
        s.n(9, t0 + 1, 0.2, 38, 76)
        s.n(9, t0 + 3, 0.2, 38, 80)
    for rep in range(0, bars, 4):
        if rep >= 4:
            for (t, d, p) in lead:
                s.n(0, rep * 4 + t, d * 0.85, pitch(p) - 12, 76)
    return s, bars * 4 * 60 / 138 + 2


def stress():
    """Veille de contrôle : tic-tac nerveux."""
    s = Song(116, seed=17)
    s.inst(0, 45, vol=92, pan=54, rev=50)     # pizzicato
    s.inst(1, 48, vol=72, pan=64, rev=70)     # cordes
    s.inst(2, 11, vol=70, pan=84, rev=70)     # vibraphone
    s.inst(9, 0, vol=86, rev=30)
    prog = ['Em', 'C', 'Am', 'B7']
    bars = 32
    for b in range(bars):
        c = prog[b % 4]
        t0 = b * 4
        tones = tones_in_range(c, 52, 71)
        pat = [0, 2, 1, 2, 0, 2, 1, 3]
        for i in range(8):
            s.n(0, t0 + i * 0.5, 0.3, tones[pat[i] % len(tones)], 70 if i % 2 == 0 else 56)
        for p in voicing(c, 60, 3):
            s.n(1, t0, 3.9, p, 36 + (b % 8) * 3)
        for i in range(4):  # tic-tac
            s.n(9, t0 + i, 0.1, 76 if i % 2 == 0 else 77, 70)
        if b >= 8:
            s.n(9, t0, 0.2, 36, 62)
            s.n(9, t0 + 2, 0.2, 36, 52)
        if b % 2 == 1:
            s.n(2, t0 + 2, 1.5, tones_in_range(c, 76, 88)[0], 48)
    return s, bars * 4 * 60 / 116 + 3


def calm():
    """Calme, respiration, réflexion."""
    s = Song(66, seed=19)
    s.inst(0, 0, vol=86, pan=60, rev=80)      # piano
    s.inst(1, 49, vol=62, pan=64, rev=90)     # cordes
    s.inst(2, 8, vol=64, pan=84, rev=95)      # célesta
    s.inst(3, 32, vol=70, pan=64, rev=50)
    prog = ['C', 'G/B', 'Am', 'F', 'C', 'G', 'F', 'G']
    bars = 20
    for b in range(bars):
        c = prog[b % 8]
        t0 = b * 4
        tones = tones_in_range(c, 55, 79)
        pat = [0, 2, 4, 5, 4, 2, 3, 2]
        for i in range(8):
            s.n(0, t0 + i * 0.5, 0.9, tones[pat[i] % len(tones)], 56 if i % 4 == 0 else 44)
        for p in voicing(c, 62, 3):
            s.n(1, t0, 3.95, p, 38)
        s.n(3, t0, 3.8, bass_note(c, 2), 56)
        if b >= 4 and b % 2 == 0:
            m = tones_in_range(c, 76, 91)
            s.n(2, t0 + 2, 1.5, m[1], 46)
            s.n(2, t0 + 3, 1.5, m[0], 40)
    s.n(0, bars * 4, 4, pitch('C4'), 50)
    s.n(0, bars * 4, 4, pitch('E4'), 44)
    s.n(0, bars * 4, 4, pitch('G4'), 44)
    return s, bars * 4 * 60 / 66 + 5


def christmas():
    """Noël : valse douce avec clochettes (composition originale)."""
    s = Song(100, bpb=3, seed=23)
    s.inst(0, 10, vol=84, pan=70, rev=80)     # boîte à musique
    s.inst(1, 46, vol=80, pan=40, rev=80)     # harpe
    s.inst(2, 45, vol=84, pan=64, rev=50)     # pizzicato (basse)
    s.inst(3, 48, vol=62, pan=64, rev=90)     # cordes
    s.inst(4, 8, vol=74, pan=84, rev=90)      # célesta
    s.inst(9, 0, vol=70, rev=50)
    prog = ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C']
    mel = [(0, 1, 'A5'), (1, 1, 'C6'), (2, 1, 'A5'), (3, 2, 'F5'), (5, 1, 'D5'),
           (6, 1, 'D5'), (7, 1, 'F5'), (8, 1, 'Bb5'), (9, 2, 'G5'), (11, 1, 'E5'),
           (12, 1, 'A5'), (13, 1, 'C6'), (14, 1, 'D6'), (15, 2, 'C6'), (17, 1, 'A5'),
           (18, 1, 'Bb5'), (19, 1, 'A5'), (20, 1, 'G5'), (21, 3, 'F5')]
    bars = 40
    for b in range(bars):
        c = prog[b % 8]
        t0 = b * 3
        s.n(2, t0, 0.9, bass_note(c, 2), 80)
        for p in voicing(c, 60, 3):
            s.n(2, t0 + 1, 0.4, p, 50)
            s.n(2, t0 + 2, 0.4, p, 46)
        tones = tones_in_range(c, 60, 84)
        for i in range(6):
            s.n(1, t0 + i * 0.5, 0.8, tones[[0, 2, 4, 3, 2, 1][i] % len(tones)], 46)
        for p in voicing(c, 67, 3):
            s.n(3, t0, 2.95, p, 34)
        s.n(9, t0, 0.2, 83, 50)          # grelots
        s.n(9, t0 + 1, 0.2, 83, 34)
        s.n(9, t0 + 2, 0.2, 83, 34)
        if b % 4 == 3:
            s.n(9, t0 + 2.5, 0.3, 81, 40)  # triangle
    for rep in range(8, bars, 8):
        for (t, d, p) in mel:
            s.n(0, rep * 3 + t, d * 0.95, pitch(p), 76)
            if rep >= 16:
                s.n(4, rep * 3 + t, d * 0.9, pitch(p) + 12, 40)
    return s, bars * 3 * 60 / 100 + 4


def regret():
    """Moment de malaise ou de regret : doux, pas dramatique."""
    s = Song(70, seed=29)
    s.inst(0, 0, vol=84, pan=60, rev=85)      # piano
    s.inst(1, 42, vol=70, pan=70, rev=85)     # violoncelle
    s.inst(2, 49, vol=56, pan=64, rev=90)
    prog = ['Am', 'F', 'C', 'Em', 'Am', 'F', 'Dm', 'E7']
    cello = [(0, 3, 'A3'), (3, 1, 'G3'), (4, 3, 'F3'), (7, 1, 'E3'), (8, 2, 'E3'), (10, 2, 'G3'), (12, 4, 'B3'),
             (16, 3, 'C4'), (19, 1, 'B3'), (20, 3, 'A3'), (23, 1, 'F3'), (24, 4, 'F3'), (28, 4, 'G#3')]
    bars = 16
    for b in range(bars):
        c = prog[b % 8]
        t0 = b * 4
        tones = tones_in_range(c, 57, 79)
        for i in range(8):
            s.n(0, t0 + i * 0.5, 0.9, tones[[0, 2, 3, 2, 4, 2, 3, 1][i] % len(tones)], 50 if i % 4 == 0 else 40)
        s.n(0, t0, 3.8, bass_note(c, 2), 46)
        for p in voicing(c, 64, 3):
            s.n(2, t0, 3.95, p, 30)
    for rep in (0, 8):
        for (t, d, p) in cello:
            s.n(1, rep * 4 + t, d * 0.97, pitch(p), 62)
    return s, bars * 4 * 60 / 70 + 4


def triumph():
    """Fierté, super-pouvoirs : lumineux et ample."""
    s = Song(100, seed=31)
    s.inst(0, 48, vol=86, pan=64, rev=80)     # cordes
    s.inst(1, 60, vol=78, pan=50, rev=70)     # cor
    s.inst(2, 9, vol=80, pan=80, rev=80)      # glockenspiel
    s.inst(3, 46, vol=78, pan=40, rev=80)     # harpe
    s.inst(4, 32, vol=86, pan=64, rev=40)
    s.inst(5, 47, vol=74, pan=64, rev=70)     # timbales
    s.inst(9, 0, vol=72, rev=40)
    prog = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G']
    horn = [(0, 2, 'E4'), (2, 1, 'G4'), (3, 1, 'C5'), (4, 3, 'B4'), (7, 1, 'G4'), (8, 2, 'A4'), (10, 2, 'C5'),
            (12, 3, 'A4'), (15, 1, 'F4'), (16, 2, 'G4'), (18, 1, 'C5'), (19, 1, 'E5'), (20, 3, 'D5'), (23, 1, 'B4'),
            (24, 2, 'C5'), (26, 2, 'A4'), (28, 4, 'B4')]
    bars = 24
    for b in range(bars):
        c = prog[b % 8]
        t0 = b * 4
        for p in voicing(c, 62, 4):
            s.n(0, t0, 3.95, p, 50 + min(20, b * 2))
        tones = tones_in_range(c, 60, 86)
        for i in range(8):
            s.n(3, t0 + i * 0.5, 0.6, tones[[0, 2, 4, 6, 5, 4, 2, 1][i] % len(tones)], 52)
        s.n(4, t0, 1.8, bass_note(c, 2), 76)
        s.n(4, t0 + 2, 1.8, bass_note(c, 2) + 12, 64)
        if b >= 8:
            for i in range(4):
                s.n(9, t0 + i, 0.2, 36, 60)
            s.n(9, t0 + 1, 0.2, 39, 50)
            s.n(9, t0 + 3, 0.2, 39, 54)
        if b % 8 == 7:
            s.n(5, t0 + 3, 1, bass_note(c, 2), 70)
    for rep in (8, 16):
        for (t, d, p) in horn:
            s.n(1, rep * 4 + t, d * 0.95, pitch(p), 76)
            s.n(2, rep * 4 + t, min(d, 1) * 0.9, pitch(p) + 24, 56)
    s.n(0, bars * 4, 4, pitch('C4'), 60)
    s.n(0, bars * 4, 4, pitch('E4'), 56)
    s.n(0, bars * 4, 4, pitch('G4'), 56)
    s.n(4, bars * 4, 4, pitch('C2'), 70)
    s.n(9, bars * 4, 2, 49, 70)
    return s, bars * 4 * 60 / 100 + 5


TRACKS = {
    'theme': theme, 'party': party, 'tension': tension, 'night': night, 'game': game,
    'stress': stress, 'calm': calm, 'christmas': christmas, 'regret': regret, 'triumph': triumph,
}


def render(name, song, length):
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(BUILD, exist_ok=True)
    midp = os.path.join(BUILD, f'{name}.mid')
    rawp = os.path.join(BUILD, f'{name}.raw.wav')
    song.save(midp)
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.55', '-r', '48000', '-R', '1', '-C', '1',
                    '-o', 'synth.reverb.room-size=0.72', '-o', 'synth.reverb.width=0.9',
                    '-o', 'synth.reverb.level=0.55', '-F', rawp, SF2, midp], check=True)
    out = os.path.join(OUT, f'{name}.wav')
    fade = max(0.1, length - 3.0)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', rawp, '-t', f'{length:.2f}',
                    '-af', f'afade=t=in:d=0.05,afade=t=out:st={fade:.2f}:d=3,loudnorm=I=-18:TP=-2:LRA=11',
                    '-ar', '48000', '-ac', '2', out], check=True)
    print(f'{name:10s} {length:5.1f} s')


if __name__ == '__main__':
    import sys
    only = sys.argv[1:]
    for name, fn in TRACKS.items():
        if only and name not in only:
            continue
        song, length = fn()
        render(name, song, length)
