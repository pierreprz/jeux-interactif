"""Aligne le texte original de chaque segment sur les mots horodatés par Whisper,
et calcule l'enveloppe d'amplitude des répliques (pour animer les bouches).

Entrées : build/script.json, src/story/words.json, public/voice/<video>/<seg>.wav
Sorties : src/story/captions.json  {video: {seg: [[mot, debut, fin], ...]}}
          src/story/envelopes.json {video: {seg: [0..1 par image à 30 i/s]}}
"""
import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
FPS = 30

OPEN_PUNCT = {"«", "(", "“"}
CLOSE_PUNCT = {"»", ":", "?", "!", ";", ")", "”", "…"}
NBSP = "\u00a0"


def display_tokens(text: str) -> list[str]:
    raw = text.split()
    out: list[str] = []
    pending_open = ""
    for tok in raw:
        if tok in OPEN_PUNCT:
            pending_open += tok + NBSP
            continue
        if tok in CLOSE_PUNCT and out:
            out[-1] = out[-1] + NBSP + tok
            continue
        out.append(pending_open + tok)
        pending_open = ""
    if pending_open and out:
        out[-1] += NBSP + pending_open.strip()
    return out


def norm(word: str) -> str:
    w = unicodedata.normalize("NFD", word.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    w = w.replace("’", "'")
    w = re.sub(r"[^a-z0-9']", "", w)
    return w


def merge_asr(asr: list[dict]) -> list[dict]:
    """Recolle les élisions découpées par Whisper (« j » + « 'ai ») et
    supprime les jetons vides (ponctuation seule)."""
    out: list[dict] = []
    for w in asr:
        n = norm(w["w"])
        if not n:
            if out:
                out[-1] = {**out[-1], "e": max(out[-1]["e"], w["e"])}
            continue
        if out and (n.startswith("'") or norm(out[-1]["w"]).endswith("'")):
            out[-1] = {"w": out[-1]["w"] + w["w"].strip(), "s": out[-1]["s"], "e": w["e"]}
            continue
        if out and len(norm(out[-1]["w"])) == 1 and norm(out[-1]["w"]) in "jlcdmtsn" and w["w"].strip().startswith(("'", "’")):
            out[-1] = {"w": out[-1]["w"] + w["w"].strip(), "s": out[-1]["s"], "e": w["e"]}
            continue
        out.append(dict(w))
    return out


def align(tokens: list[str], asr: list[dict], seg_dur: float) -> list[list]:
    asr = merge_asr(asr)
    a = [norm(t) for t in tokens]
    b = [norm(w["w"]) for w in asr]
    times: list[tuple[float, float] | None] = [None] * len(tokens)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            for k in range(i2 - i1):
                w = asr[j1 + k]
                times[i1 + k] = (w["s"], w["e"])
        elif op == "replace" and (j2 - j1) > 0:
            # répartit le bloc ASR sur les mots originaux
            s0, e0 = asr[j1]["s"], asr[j2 - 1]["e"]
            n = i2 - i1
            lens = [max(1, len(a[i1 + k])) for k in range(n)]
            tot = sum(lens)
            acc = s0
            for k in range(n):
                d = (e0 - s0) * lens[k] / tot
                times[i1 + k] = (acc, acc + d)
                acc += d
    # interpolation des trous
    n = len(tokens)
    i = 0
    while i < n:
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < n and times[j] is None:
            j += 1
        left = times[i - 1][1] if i > 0 else 0.0
        right = times[j][0] if j < n else seg_dur
        if right < left:
            right = left
        lens = [max(1, len(a[k])) for k in range(i, j)]
        tot = sum(lens)
        acc = left
        for k in range(i, j):
            d = (right - left) * lens[k - i] / tot
            times[k] = (acc, acc + d)
            acc += d
        i = j
    out = []
    prev_end = 0.0
    for tok, (s, e) in zip(tokens, times):
        s = max(s, prev_end - 0.02)
        e = max(e, s + 0.05)
        out.append([tok, round(s, 2), round(e, 2)])
        prev_end = e
    return out


def envelope(path: Path) -> list[float]:
    data, sr = sf.read(path, dtype="float32", always_2d=True)
    x = data.mean(axis=1)
    hop = sr // FPS
    n = int(np.ceil(len(x) / hop))
    x = np.pad(x, (0, n * hop - len(x)))
    rms = np.sqrt((x.reshape(n, hop) ** 2).mean(axis=1) + 1e-12)
    ref = np.percentile(rms, 95) + 1e-6
    v = np.clip(rms / ref, 0, 1.2)
    # gate léger + lissage attaque/relâche
    v = np.where(v < 0.12, 0, v)
    out = np.zeros_like(v)
    cur = 0.0
    for i, t in enumerate(v):
        k = 0.75 if t > cur else 0.45
        cur = cur + (t - cur) * k
        out[i] = cur
    return [round(float(min(1.0, o)), 2) for o in out]


def main() -> None:
    script = json.loads((ROOT / "build/script.json").read_text())
    words = json.loads((ROOT / "src/story/words.json").read_text())
    manifest = json.loads((ROOT / "src/story/voice-manifest.json").read_text())
    captions: dict = {}
    envs: dict = {}
    report = []
    for video in script:
        vid = video["id"]
        md = {m["id"]: m for m in manifest[vid]}
        captions[vid] = {}
        for seg in video["segs"]:
            sid = seg["id"]
            toks = display_tokens(seg["text"])
            asr = words.get(vid, {}).get(sid, [])
            cap = align(toks, asr, md[sid]["dur"])
            captions[vid][sid] = cap
            matched = difflib.SequenceMatcher(
                a=[norm(t) for t in toks], b=[norm(w["w"]) for w in merge_asr(asr)], autojunk=False
            ).ratio()
            if matched < 0.8:
                report.append(f"{vid}/{sid}: ratio {matched:.2f}")
            if seg["who"] != "narr":
                wav = ROOT / "public/voice" / vid / f"{sid}.wav"
                envs.setdefault(vid, {})[sid] = envelope(wav)
    (ROOT / "src/story/captions.json").write_text(
        json.dumps(captions, ensure_ascii=False, separators=(",", ":"))
    )
    (ROOT / "src/story/envelopes.json").write_text(json.dumps(envs, separators=(",", ":")))
    print("segments faiblement alignés :", len(report))
    for r in report:
        print("  ", r)


if __name__ == "__main__":
    sys.exit(main())
