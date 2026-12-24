#!/usr/bin/env python3
"""Render the 117s Full HD (1920x1080, 30fps) Bell Labs 2D explainer video."""

from __future__ import annotations

import subprocess
import time
from pathlib import Path

import cairo
from config import (
    FPS,
    OUTPUT_MP4,
    SOUNDTRACK_PATH,
    SRT_PATH,
    TOTAL_DURATION,
    TOTAL_FRAMES,
    H,
    W,
)
from core.chrome import draw_chrome, make_background_surface
from core.easing import clamp01, ease_in_out_cubic, ease_out_cubic, seg
from scenes import SCENE_FUNCS
from timeline import find_scene, write_srt


def render_video(
    output_mp4: Path = OUTPUT_MP4,
    soundtrack_path: Path = SOUNDTRACK_PATH,
    srt_path: Path = SRT_PATH,
) -> Path:
    if not soundtrack_path.exists():
        raise FileNotFoundError(
            f"Soundtrack not found at {soundtrack_path}. Run `python3 render_audio.py` first."
        )

    output_mp4.parent.mkdir(parents=True, exist_ok=True)
    write_srt(srt_path)

    bg_surf = make_background_surface()
    frame_surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(frame_surf)

    cmd = [
        "ffmpeg",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "bgra",
        "-s",
        f"{W}x{H}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-i",
        str(soundtrack_path),
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-ar",
        "48000",
        "-af",
        "loudnorm=I=-14:TP=-1.5:LRA=11",
        "-movflags",
        "+faststart",
        "-shortest",
        str(output_mp4),
    ]

    t_start = time.time()
    print(f"Rendering {TOTAL_FRAMES} frames ({W}x{H} @ {FPS}fps) to {output_mp4}...")
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    try:
        for fi in range(TOTAL_FRAMES):
            t = fi / FPS
            sc = find_scene(t)
            lt = t - sc.start
            dur = sc.duration

            # Copy pre-rendered background
            ctx.set_source_surface(bg_surf, 0, 0)
            ctx.paint()

            # Subtle scene fade transition
            tr_in = ease_out_cubic(seg(lt, 0.0, 0.42))
            tr_out = 1.0 - ease_in_out_cubic(seg(lt, dur - 0.38, dur))
            scene_alpha = tr_in if sc.id == 12 else tr_in * tr_out

            ctx.save()
            ctx.push_group()
            SCENE_FUNCS[sc.id](ctx, lt, dur)
            ctx.pop_group_to_source()
            ctx.paint_with_alpha(scene_alpha)
            ctx.restore()

            # Chrome (progress bar, headers, caption pill)
            draw_chrome(ctx, sc, t, lt, dur)

            # Global 0.6s fade-in and 1.2s fade-out to midnight black
            fade = 0.0
            if t < 0.6:
                fade = 1.0 - (t / 0.6)
            elif t > TOTAL_DURATION - 1.2:
                fade = (t - (TOTAL_DURATION - 1.2)) / 1.2
            if fade > 0.001:
                ctx.set_source_rgba(0.03, 0.04, 0.07, clamp01(fade))
                ctx.rectangle(0, 0, W, H)
                ctx.fill()

            frame_surf.flush()
            proc.stdin.write(frame_surf.get_data())

            if (fi + 1) % 300 == 0 or fi == TOTAL_FRAMES - 1:
                elapsed = time.time() - t_start
                print(
                    f"  Frame {fi + 1}/{TOTAL_FRAMES} ({(fi + 1) / TOTAL_FRAMES * 100:.0f}%) "
                    f"— {elapsed:.1f}s elapsed",
                    flush=True,
                )
    finally:
        proc.stdin.close()

    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg exited with code {rc}")
    print(f"Done! Created {output_mp4} in {time.time() - t_start:.1f}s")
    return output_mp4


def main() -> None:
    render_video()


if __name__ == "__main__":
    main()
