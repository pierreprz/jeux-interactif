#!/usr/bin/env python3
"""
Recadre les personnages détourés (PNG transparents rendus par
`node scripts/render.mjs sprites <dossier>`) au plus près de leur contour,
avec une petite marge, pour l'application de jeu.

Usage : python3 tools/trim_sprites.py <dossier_brut> ../assets/img
"""
import os
import sys

from PIL import Image

PAD = 12


def main():
    src, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    for name in sorted(os.listdir(src)):
        if not name.endswith('.png'):
            continue
        im = Image.open(os.path.join(src, name)).convert('RGBA')
        box = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        if not box:
            continue
        l, t, r, b = box
        box = (max(0, l - PAD), max(0, t - PAD), min(im.width, r + PAD), min(im.height, b + PAD))
        im.crop(box).save(os.path.join(out, name), optimize=True)
        print(f'{name:18s} {box[2] - box[0]}×{box[3] - box[1]}')


if __name__ == '__main__':
    main()
