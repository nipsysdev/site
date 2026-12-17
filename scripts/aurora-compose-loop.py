#!/usr/bin/env python3
"""Compose the looping aurora frame sequence from the rendered timeline.

Loop construction (zero-jump by construction): output = frames 0..L-1 where
the last FADE seconds blend the ongoing timeline into a REWINDING copy of the
opening seconds, ending exactly on frame 0. The loop restart is therefore
continuous to within one frame; the slow, soft content makes the brief
backward drift inside the fade invisible.

Usage:
  python3 aurora-compose-loop.py --help
  python3 aurora-compose-loop.py <framesDir> <outDir> <fps> <loopSeconds> <fadeSeconds>
Produces 1920x1080 RGBA PNGs; feed them to the ffmpeg VP9 encode documented
in scripts/aurora-render-frames.mjs.
Requires: numpy + Pillow (see scripts/requirements.txt).
"""
import os
import sys

import numpy as np
from PIL import Image


def main():
    if "--help" in sys.argv or "-h" in sys.argv:
        print(__doc__, end="")
        return
    if len(sys.argv) != 6:
        print(__doc__, file=sys.stderr, end="")
        raise SystemExit(2)
    frames_dir, out_dir, fps, loop_s, fade_s = (
        sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]),
    )
    loop_frames = int(round(loop_s * fps))
    fade_frames = int(round(fade_s * fps))
    fade_start = loop_frames - fade_frames

    os.makedirs(out_dir, exist_ok=True)
    pad = len(str(loop_frames))

    def load(idx):
        return np.array(Image.open(os.path.join(frames_dir, f"frame-{idx:0{pad}d}.png"))).astype(np.float32)

    for j in range(loop_frames):
        frame = load(j)
        if j >= fade_start:
            u = (j - fade_start) / fade_frames
            w = 0.5 - 0.5 * np.cos(np.pi * u)  # smooth ease
            rewind_idx = fade_frames - (j - fade_start)  # fades in ending at frame 0
            frame = frame * (1.0 - w) + load(rewind_idx) * w
        out = np.clip(frame, 0, 255).astype(np.uint8)
        Image.fromarray(out, "RGBA").save(os.path.join(out_dir, f"frame-{j:0{pad}d}.png"))
        if j % 60 == 0:
            print("composed", j)
    print("done:", loop_frames, "frames,", loop_s, "s loop,", fade_s, "s fade")


if __name__ == "__main__":
    main()
