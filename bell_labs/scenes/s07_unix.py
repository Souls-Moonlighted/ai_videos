"""Scene 7 (55..65s): Layer 3/7 — The Operating System (UNIX)."""

from __future__ import annotations

import math

import cairo
from core.drawing import draw_card, draw_glow_circle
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
    C_CARD_HI,
    C_EMERALD,
    C_GOLD,
    C_INDIGO,
    C_INK,
    C_MUTED,
    C_SKY,
    C_STROKE,
    C_TEAL,
)
from core.text import draw_pill, draw_text


def draw_unix(ctx: cairo.Context, lt: float, dur: float) -> None:
    # Left panel: Hierarchical File Tree
    a_l = ease_out_cubic(seg(lt, 0.15, 0.7))
    draw_card(
        ctx, 150, 178, 620, 440, r=24, fill=C_CARD, stroke=C_STROKE, alpha=a_l, lw=2.2
    )
    draw_text(
        ctx,
        "HIERARCHICAL FILE TREE",
        460,
        218,
        "Fira Code SemiBold 15",
        color=C_TEAL,
        alpha=a_l,
        align="center",
        valign="center",
    )

    root = (460, 290)
    dirs = [
        ("/bin", (250, 420), C_GOLD),
        ("/usr", (390, 420), C_TEAL),
        ("/dev", (530, 420), C_SKY),
        ("/home", (670, 420), C_INDIGO),
    ]
    leaves = [
        ("ls", (250, 540), (250, 420), C_GOLD),
        ("lib", (390, 540), (390, 420), C_TEAL),
        ("tty", (530, 540), (530, 420), C_SKY),
        ("msg", (670, 540), (670, 420), C_INDIGO),
    ]
    for i, (name, pos, col) in enumerate(dirs):
        u = ease_out_cubic(seg(lt, 0.6 + i * 0.2, 1.3 + i * 0.2))
        ex, ey = lerp(root[0], pos[0], u), lerp(root[1], pos[1], u)
        ctx.set_source_rgba(col[0], col[1], col[2], a_l * 0.75)
        ctx.set_line_width(2.5)
        ctx.move_to(root[0], root[1] + 22)
        ctx.line_to(ex, ey)
        ctx.stroke()
    for i, (name, pos, parent, col) in enumerate(leaves):
        u = ease_out_cubic(seg(lt, 1.6 + i * 0.2, 2.3 + i * 0.2))
        ex, ey = lerp(parent[0], pos[0], u), lerp(parent[1], pos[1], u)
        ctx.set_source_rgba(col[0], col[1], col[2], a_l * 0.55)
        ctx.set_line_width(2.0)
        ctx.move_to(parent[0], parent[1] + 22)
        ctx.line_to(ex, ey)
        ctx.stroke()

    draw_pill(
        ctx,
        root[0],
        root[1],
        "/",
        font_desc="Fira Code Bold 22",
        text_color=C_BG_DARK,
        bg_color=C_TEAL,
        border_color=None,
        pad_x=28,
        pad_y=10,
        alpha=a_l,
    )
    for i, (name, pos, col) in enumerate(dirs):
        u = ease_out_back(seg(lt, 1.0 + i * 0.2, 1.6 + i * 0.2))
        draw_pill(
            ctx,
            pos[0],
            pos[1],
            name,
            font_desc="Fira Code SemiBold 16",
            text_color=C_INK,
            bg_color=C_BG_DARK,
            border_color=col,
            pad_x=18,
            pad_y=9,
            alpha=a_l * clamp01(u),
        )
    for i, (name, pos, _, col) in enumerate(leaves):
        u = ease_out_back(seg(lt, 2.0 + i * 0.2, 2.6 + i * 0.2))
        draw_pill(
            ctx,
            pos[0],
            pos[1],
            name,
            font_desc="Fira Code SemiBold 14",
            text_color=col,
            bg_color=C_CARD_HI,
            border_color=col,
            pad_x=18,
            pad_y=7,
            alpha=a_l * clamp01(u),
        )

    # Right panel: Modular Pipe Philosophy
    draw_card(
        ctx, 815, 178, 955, 440, r=24, fill=C_CARD, stroke=C_STROKE, alpha=a_l, lw=2.2
    )
    draw_text(
        ctx,
        "MODULAR PIPELINE  •  DO ONE THING WELL",
        1292,
        218,
        "Fira Code SemiBold 15",
        color=C_GOLD,
        alpha=a_l,
        align="center",
        valign="center",
    )

    stages = [
        ("read", 960, C_TEAL),
        ("filter", 1292, C_GOLD),
        ("send", 1624, C_EMERALD),
    ]
    # Pipe conduits
    for i in range(2):
        x0 = stages[i][1] + 92
        x1 = stages[i + 1][1] - 92
        ctx.set_source_rgba(C_STROKE[0], C_STROKE[1], C_STROKE[2], a_l)
        ctx.set_line_width(18)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.move_to(x0, 390)
        ctx.line_to(x1, 390)
        ctx.stroke()
        ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], a_l)
        ctx.set_line_width(12)
        ctx.move_to(x0, 390)
        ctx.line_to(x1, 390)
        ctx.stroke()
        # Pipe symbol badge above
        draw_pill(
            ctx,
            (x0 + x1) / 2,
            332,
            "|",
            font_desc="Fira Code Bold 20",
            text_color=C_GOLD,
            bg_color=C_BG_DARK,
            border_color=C_GOLD,
            pad_x=14,
            pad_y=4,
            alpha=a_l,
        )

    # Flowing glowing data packets along pipes
    if lt >= 1.5:
        for p in range(6):
            frac = ((lt * 0.42) + p * 0.166) % 1.0
            px = lerp(960, 1624, frac)
            col = C_TEAL if frac < 0.35 else (C_GOLD if frac < 0.68 else C_EMERALD)
            draw_glow_circle(ctx, px, 390, 22, col, alpha=0.45)
            ctx.arc(px, 390, 7, 0, 2 * math.pi)
            ctx.set_source_rgba(col[0], col[1], col[2], 1.0)
            ctx.fill()

    for i, (label, sx, col) in enumerate(stages):
        u = ease_out_back(seg(lt, 1.0 + i * 0.35, 1.7 + i * 0.35))
        ctx.save()
        ctx.translate(sx, 390)
        ctx.scale(lerp(0.75, 1.0, u), lerp(0.75, 1.0, u))
        draw_card(
            ctx, -88, -56, 176, 112, r=20, fill=C_BG_DARK, stroke=col, alpha=a_l, lw=3.0
        )
        draw_text(
            ctx,
            label,
            0,
            0,
            "Fira Code Bold 24",
            color=col,
            alpha=a_l,
            align="center",
            valign="center",
        )
        ctx.restore()

    draw_text(
        ctx,
        "$ cat message.txt  |  encode_utf8  |  send_packet",
        1292,
        536,
        "Fira Code SemiBold 18",
        color=C_INK,
        alpha=ease_out_cubic(seg(lt, 2.2, 3.2)),
        align="center",
        valign="center",
    )

    # Bottom fan-out: UNIX legacy -> Linux, macOS, Android
    fan_u = ease_in_out_cubic(seg(lt, 5.4, 6.2))
    if fan_u > 0.01:
        origin = (960, 618)
        children = [
            ("LINUX", "Servers • Cloud • Supercomputers", 460, C_GOLD),
            ("macOS", "BSD-derived Desktop OS", 960, C_TEAL),
            ("ANDROID", "Billions of Smartphones", 1460, C_EMERALD),
        ]
        for i, (title, sub, tx, col) in enumerate(children):
            ex = lerp(origin[0], tx, fan_u)
            ey = lerp(origin[1], 695, fan_u)
            ctx.set_source_rgba(col[0], col[1], col[2], fan_u * 0.85)
            ctx.set_line_width(3.0)
            ctx.move_to(origin[0], origin[1])
            ctx.curve_to(origin[0], 665, ex, 650, ex, ey)
            ctx.stroke()

            cu = ease_out_back(seg(lt, 5.95 + i * 0.16, 6.6 + i * 0.16))
            ca = ease_out_cubic(seg(lt, 5.95 + i * 0.16, 6.35 + i * 0.16))
            ctx.save()
            ctx.translate(tx, 748)
            ctx.scale(lerp(0.75, 1.0, cu), lerp(0.75, 1.0, cu))
            draw_card(
                ctx,
                -185,
                -48,
                370,
                96,
                r=20,
                fill=C_CARD_HI,
                stroke=col,
                alpha=ca,
                lw=2.5,
            )
            draw_text(
                ctx,
                title,
                0,
                -14,
                "Noto Sans Bold 22",
                color=col,
                alpha=ca,
                align="center",
                valign="center",
            )
            draw_text(
                ctx,
                sub,
                0,
                20,
                "Noto Sans 13",
                color=C_MUTED,
                alpha=ca,
                align="center",
                valign="center",
            )
            ctx.restore()
