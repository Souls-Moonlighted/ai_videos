"""Scene 8 (65..75s): Layer 4/7 — Information Theory & The Bit (Claude Shannon)."""

from __future__ import annotations

import math

import cairo
from config import W
from core.drawing import draw_arrow_head, draw_card, draw_glow_circle
from core.easing import (
    clamp01,
    ease_in_out_cubic,
    ease_out_back,
    ease_out_cubic,
    lerp,
    seg,
)
from core.palette import (
    C_BG_DARK,
    C_CARD,
    C_CORAL,
    C_EMERALD,
    C_GOLD,
    C_INK,
    C_MUTED,
    C_SKY,
    C_STROKE,
    C_TEAL,
)
from core.text import draw_pill, draw_text


def draw_shannon(ctx: cairo.Context, lt: float, dur: float) -> None:
    a = ease_out_cubic(seg(lt, 0.1, 0.6))

    # Top: Shannon Communication Diagram
    blocks = [
        ("SOURCE", 290, C_TEAL),
        ("ENCODER", 625, C_GOLD),
        ("CHANNEL", 960, C_SKY),
        ("DECODER", 1295, C_GOLD),
        ("DEST", 1630, C_EMERALD),
    ]
    by = 285

    # Connecting line underneath blocks
    ctx.set_source_rgba(C_STROKE[0], C_STROKE[1], C_STROKE[2], a)
    ctx.set_line_width(6)
    ctx.move_to(290, by)
    ctx.line_to(1630, by)
    ctx.stroke()

    # Animated glowing 0/1 bit pills streaming left -> right
    if lt >= 0.6:
        for k in range(10):
            u = ((lt * 0.24) + k * 0.1) % 1.0
            px = lerp(290, 1630, u)
            bit_txt = "1" if k % 2 == 0 else "0"
            col = C_GOLD if bit_txt == "1" else C_TEAL
            draw_pill(
                ctx,
                px,
                by,
                bit_txt,
                font_desc="Fira Code Bold 14",
                text_color=C_BG_DARK,
                bg_color=col,
                border_color=None,
                pad_x=10,
                pad_y=4,
                alpha=0.95,
            )

    for i, (label, bx, col) in enumerate(blocks):
        bu = ease_out_back(seg(lt, 0.2 + i * 0.14, 0.8 + i * 0.14))
        ctx.save()
        ctx.translate(bx, by)
        ctx.scale(lerp(0.8, 1.0, bu), lerp(0.8, 1.0, bu))
        draw_card(
            ctx, -108, -52, 216, 104, r=18, fill=C_CARD, stroke=col, alpha=a, lw=2.6
        )
        draw_text(
            ctx,
            label,
            0,
            0,
            "Fira Code Bold 19",
            color=col,
            alpha=a,
            align="center",
            valign="center",
        )
        ctx.restore()

    # Noise arrow pointing into CHANNEL
    noise_a = ease_out_cubic(seg(lt, 1.8, 2.5)) * (0.7 + 0.3 * math.sin(lt * 5.0))
    ctx.set_source_rgba(C_CORAL[0], C_CORAL[1], C_CORAL[2], noise_a)
    ctx.set_line_width(3.0)
    ctx.move_to(960, 178)
    ctx.line_to(960, 224)
    ctx.stroke()
    draw_arrow_head(ctx, 960, 229, math.pi / 2, size=11, color=C_CORAL, alpha=noise_a)
    draw_text(
        ctx,
        "NOISE",
        960,
        162,
        "Fira Code Bold 14",
        color=C_CORAL,
        alpha=noise_a,
        align="center",
        valign="center",
    )

    # Bottom Card: Binary Entropy Curve H(p)
    gx, gy, gw, gh = 260, 415, 1400, 385
    draw_card(ctx, gx, gy, gw, gh, r=24, fill=C_CARD, stroke=C_STROKE, alpha=a, lw=2.2)

    draw_text(
        ctx,
        "BINARY ENTROPY  •  H(p) = −p log₂(p) − (1−p) log₂(1−p)",
        W / 2,
        gy + 44,
        "Fira Code SemiBold 19",
        color=C_INK,
        alpha=a,
        align="center",
        valign="center",
    )

    # Axes
    ox, oy = gx + 150, gy + 320
    aw, ah = 1100, 210
    ctx.set_source_rgba(C_MUTED[0], C_MUTED[1], C_MUTED[2], a * 0.65)
    ctx.set_line_width(2.2)
    ctx.move_to(ox, oy - ah - 12)
    ctx.line_to(ox, oy)
    ctx.line_to(ox + aw + 18, oy)
    ctx.stroke()

    # Axis labels
    for val, lbl in [(0.0, "0.0"), (0.5, "0.5"), (1.0, "1.0")]:
        lx = ox + val * aw
        draw_text(
            ctx,
            lbl,
            lx,
            oy + 24,
            "Fira Code SemiBold 14",
            color=C_MUTED,
            alpha=a,
            align="center",
            valign="center",
        )
    draw_text(
        ctx,
        "p (probability of bit = 1)",
        ox + aw / 2,
        oy + 48,
        "Noto Sans 14",
        color=C_MUTED,
        alpha=a,
        align="center",
        valign="center",
    )
    draw_text(
        ctx,
        "1 bit",
        ox - 44,
        oy - ah,
        "Fira Code SemiBold 14",
        color=C_GOLD,
        alpha=a,
        align="center",
        valign="center",
    )
    draw_text(
        ctx,
        "0",
        ox - 28,
        oy,
        "Fira Code SemiBold 14",
        color=C_MUTED,
        alpha=a,
        align="center",
        valign="center",
    )

    # Draw curve progressively left -> right
    draw_u = ease_in_out_cubic(seg(lt, 2.2, 6.2))
    if draw_u > 0.01:
        steps = 180
        max_i = max(2, int(steps * draw_u))
        # Filled translucent area under curve
        ctx.new_path()
        ctx.move_to(ox, oy)
        for i in range(max_i + 1):
            p = max(1e-4, min(1 - 1e-4, i / steps))
            h_val = -p * math.log2(p) - (1 - p) * math.log2(1 - p)
            ctx.line_to(ox + p * aw, oy - h_val * ah)
        last_p = max_i / steps
        ctx.line_to(ox + last_p * aw, oy)
        ctx.close_path()
        fg = cairo.LinearGradient(0, oy - ah, 0, oy)
        fg.add_color_stop_rgba(0, C_SKY[0], C_SKY[1], C_SKY[2], 0.34)
        fg.add_color_stop_rgba(1, C_SKY[0], C_SKY[1], C_SKY[2], 0.02)
        ctx.set_source(fg)
        ctx.fill()

        # Curve stroke
        ctx.new_path()
        for i in range(max_i + 1):
            p = max(1e-4, min(1 - 1e-4, i / steps))
            h_val = -p * math.log2(p) - (1 - p) * math.log2(1 - p)
            px, py = ox + p * aw, oy - h_val * ah
            if i == 0:
                ctx.move_to(px, py)
            else:
                ctx.line_to(px, py)
        ctx.set_source_rgba(C_SKY[0], C_SKY[1], C_SKY[2], 1.0)
        ctx.set_line_width(4.5)
        ctx.stroke()

    # Glowing Gold Peak at p = 0.5 (1 bit maximum uncertainty/information)
    if draw_u >= 0.48:
        pk_a = ease_out_back(seg(lt, 4.1, 4.8))
        px, py = ox + 0.5 * aw, oy - ah
        ctx.save()
        ctx.set_dash([6, 6])
        ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], 0.55 * clamp01(pk_a))
        ctx.set_line_width(2.0)
        ctx.move_to(px, py)
        ctx.line_to(px, oy)
        ctx.stroke()
        ctx.restore()
        draw_glow_circle(ctx, px, py, 34, C_GOLD, alpha=0.45 * clamp01(pk_a))
        ctx.arc(px, py, 10, 0, 2 * math.pi)
        ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], clamp01(pk_a))
        ctx.fill()
        draw_pill(
            ctx,
            px + 148,
            py + 8,
            "MAX: 1.0 BIT",
            font_desc="Fira Code Bold 14",
            text_color=C_BG_DARK,
            bg_color=C_GOLD,
            border_color=None,
            pad_x=16,
            pad_y=6,
            alpha=clamp01(pk_a),
        )
