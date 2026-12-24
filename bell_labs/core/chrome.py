"""Shared background surface and frame chrome (progress bar, header pills, captions)."""

from __future__ import annotations

import math

import cairo
from config import TOTAL_DURATION, H, W
from timeline import SceneSpec

from core.drawing import draw_card
from core.easing import clamp01, ease_in_out_cubic, ease_out_cubic, seg
from core.palette import C_BG_DARK, C_BG_MID, C_CARD, C_GOLD, C_INK, C_STROKE, C_TEAL
from core.text import draw_pill, draw_text, measure_text


def make_background_surface() -> cairo.ImageSurface:
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)

    # Radial midnight gradient
    bg = cairo.RadialGradient(W * 0.5, H * 0.42, 80, W * 0.5, H * 0.5, W * 0.72)
    bg.add_color_stop_rgb(0.0, C_BG_MID[0], C_BG_MID[1], C_BG_MID[2])
    bg.add_color_stop_rgb(1.0, C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2])
    ctx.set_source(bg)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()

    # Subtle blueprint dot grid
    ctx.set_source_rgba(1.0, 1.0, 1.0, 0.048)
    step = 48
    for gy in range(24, H, step):
        for gx in range(24, W, step):
            ctx.arc(gx, gy, 1.4, 0, 2 * math.pi)
            ctx.fill()

    # Very subtle corner technical crosshairs
    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], 0.14)
    ctx.set_line_width(1.5)
    for cx, cy, sx, sy in [
        (44, 140, 1, 1),
        (W - 44, 140, -1, 1),
        (44, 830, 1, -1),
        (W - 44, 830, -1, -1),
    ]:
        ctx.move_to(cx, cy + sy * 16)
        ctx.line_to(cx, cy)
        ctx.line_to(cx + sx * 16, cy)
        ctx.stroke()

    surf.flush()
    return surf


def draw_chrome(
    ctx: cairo.Context,
    scene: SceneSpec,
    global_t: float,
    local_t: float,
    dur: float,
) -> None:
    # 1. Top timeline progress bar (y = 0..6)
    ctx.set_source_rgba(1, 1, 1, 0.08)
    ctx.rectangle(0, 0, W, 6)
    ctx.fill()
    prog = clamp01(global_t / TOTAL_DURATION)
    grad = cairo.LinearGradient(0, 0, max(10.0, W * prog), 0)
    grad.add_color_stop_rgb(0.0, C_TEAL[0], C_TEAL[1], C_TEAL[2])
    grad.add_color_stop_rgb(1.0, C_GOLD[0], C_GOLD[1], C_GOLD[2])
    ctx.set_source(grad)
    ctx.rectangle(0, 0, W * prog, 6)
    ctx.fill()

    # 2. Header pills (y = 36..110)
    if scene.header_left:
        ha = ease_out_cubic(seg(local_t, 0.05, 0.5)) * (
            1.0 - ease_in_out_cubic(seg(local_t, dur - 0.35, dur))
        )
        slide = (1.0 - ease_out_cubic(seg(local_t, 0.05, 0.5))) * 16.0
        accent = scene.accent
        draw_pill(
            ctx,
            84 - slide,
            72,
            scene.header_left,
            font_desc="Noto Sans Bold 16",
            text_color=accent,
            bg_color=C_CARD,
            border_color=accent,
            pad_x=24,
            pad_y=12,
            alpha=ha * 0.96,
            align="left",
            lw=2.0,
        )
        if scene.header_right:
            draw_pill(
                ctx,
                W - 84 + slide,
                72,
                scene.header_right,
                font_desc="Noto Sans Bold 14",
                text_color=C_INK,
                bg_color=C_CARD,
                border_color=C_STROKE,
                pad_x=22,
                pad_y=12,
                alpha=ha * 0.92,
                align="right",
                lw=1.8,
            )

    # 3. Bottom caption bar (y = 870..1025)
    cap_in = ease_out_cubic(seg(local_t, 0.25, 0.65))
    cap_out = 1.0 - ease_out_cubic(seg(local_t, dur - 0.45, dur))
    ca = cap_in * cap_out
    if ca > 0.01:
        cap_max_w = 1480
        tw, th = measure_text(ctx, scene.caption, "Noto Sans 21", max_width=cap_max_w)
        pw = min(1580, tw + 76)
        ph = max(72, th + 34)
        px = (W - pw) / 2.0
        py = 948 - ph / 2.0
        draw_card(
            ctx,
            px,
            py,
            pw,
            ph,
            r=20,
            fill=(0.04, 0.06, 0.10),
            stroke=C_STROKE,
            alpha=ca * 0.88,
            lw=1.6,
        )
        draw_text(
            ctx,
            scene.caption,
            W / 2.0,
            948,
            font_desc="Noto Sans 21",
            color=C_INK,
            alpha=ca,
            align="center",
            valign="center",
            max_width=cap_max_w,
            line_spacing=4.0,
        )
