"""Scene 6 (45..55s): Layer 2/7 — Programming Languages (C & C++)."""

from __future__ import annotations

import math

import cairo
from core.drawing import draw_arrow_head, draw_card
from core.easing import ease_in_out_cubic, ease_out_back, ease_out_cubic, lerp, seg
from core.palette import (
    C_BG_DARK,
    C_CARD,
    C_CARD_HI,
    C_CORAL,
    C_EMERALD,
    C_GOLD,
    C_INDIGO,
    C_INK,
    C_MUTED,
    C_SKY,
    C_STROKE,
    C_TEAL,
    RGB,
    rgb_hex,
)
from core.text import draw_pill, draw_text


def _draw_gear(
    ctx: cairo.Context,
    cx: float,
    cy: float,
    r_outer: float,
    r_inner: float,
    teeth: int,
    angle: float,
    color: RGB,
    alpha: float = 1.0,
) -> None:
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(angle)
    ctx.new_path()
    for i in range(teeth):
        a0 = (i / teeth) * 2 * math.pi
        a1 = ((i + 0.22) / teeth) * 2 * math.pi
        a2 = ((i + 0.42) / teeth) * 2 * math.pi
        a3 = ((i + 0.72) / teeth) * 2 * math.pi
        pts = [
            (math.cos(a0) * r_inner, math.sin(a0) * r_inner),
            (math.cos(a1) * r_outer, math.sin(a1) * r_outer),
            (math.cos(a2) * r_outer, math.sin(a2) * r_outer),
            (math.cos(a3) * r_inner, math.sin(a3) * r_inner),
        ]
        if i == 0:
            ctx.move_to(*pts[0])
        else:
            ctx.line_to(*pts[0])
        for p in pts[1:]:
            ctx.line_to(*p)
    ctx.close_path()
    ctx.set_source_rgba(color[0], color[1], color[2], alpha * 0.22)
    ctx.fill_preserve()
    ctx.set_source_rgba(color[0], color[1], color[2], alpha)
    ctx.set_line_width(2.2)
    ctx.stroke()
    # Center hole
    ctx.arc(0, 0, r_inner * 0.42, 0, 2 * math.pi)
    ctx.set_source_rgba(C_CARD[0], C_CARD[1], C_CARD[2], alpha)
    ctx.fill_preserve()
    ctx.set_source_rgba(color[0], color[1], color[2], alpha)
    ctx.stroke()
    ctx.restore()


def draw_c_cpp(ctx: cairo.Context, lt: float, dur: float) -> None:
    # Left Card: C (1972)
    u_left = ease_out_back(seg(lt, 0.2, 0.9))
    a_left = ease_out_cubic(seg(lt, 0.15, 0.6))
    lx, ly, lw, lh = 160, 178, 690, 595
    ctx.save()
    ctx.translate(lx + lw / 2, ly + lh / 2)
    ctx.scale(lerp(0.92, 1.0, u_left), lerp(0.92, 1.0, u_left))
    draw_card(
        ctx,
        -lw / 2,
        -lh / 2,
        lw,
        lh,
        r=24,
        fill=C_CARD,
        stroke=C_GOLD,
        alpha=a_left,
        lw=2.4,
    )
    draw_pill(
        ctx,
        0,
        -lh / 2 + 46,
        "C  •  1972  •  DENNIS RITCHIE",
        font_desc="Noto Sans Bold 15",
        text_color=C_BG_DARK,
        bg_color=C_GOLD,
        border_color=None,
        pad_x=22,
        pad_y=8,
        alpha=a_left,
    )

    # Code editor box
    draw_card(
        ctx,
        -lw / 2 + 38,
        -lh / 2 + 96,
        lw - 76,
        250,
        r=16,
        fill=C_BG_DARK,
        stroke=C_STROKE,
        alpha=a_left,
    )
    code_lines = [
        ("int main(void) {", [(0, 3, C_INDIGO), (4, 8, C_GOLD), (9, 13, C_INDIGO)]),
        (
            '    char *msg = "Hello";',
            [(4, 8, C_INDIGO), (10, 13, C_INK), (16, 23, C_EMERALD)],
        ),
        ("    send(msg, strlen(msg));", [(4, 8, C_TEAL), (14, 20, C_TEAL)]),
        ("    return 0;", [(4, 10, C_INDIGO), (11, 12, C_CORAL)]),
        ("}", []),
    ]
    full_chars = sum(len(s) for s, _ in code_lines)
    shown_total = int(seg(lt, 0.7, 3.6) * full_chars)
    acc = 0
    for idx, (line, spans) in enumerate(code_lines):
        if shown_total <= acc:
            break
        take = min(len(line), shown_total - acc)
        acc += len(line)
        # Build Pango markup for syntax highlight
        colors = ["#F6F1E7"] * len(line)
        for s0, s1, col in spans:
            hx = f"#{rgb_hex(col)}"
            for p in range(s0, min(s1, len(line))):
                colors[p] = hx
        mk = ""
        for p in range(take):
            ch = line[p].replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            mk += f"<span foreground='{colors[p]}'>{ch}</span>"
        draw_text(
            ctx,
            mk,
            -lw / 2 + 66,
            -lh / 2 + 128 + idx * 42,
            "Fira Code SemiBold 19",
            color=C_INK,
            alpha=a_left,
            align="left",
            valign="top",
            markup=True,
        )

    # Direct Memory Address Boxes
    draw_text(
        ctx,
        "DIRECT MEMORY ACCESS",
        0,
        -lh / 2 + 392,
        "Fira Code SemiBold 14",
        color=C_MUTED,
        alpha=a_left,
        align="center",
        valign="center",
    )
    mem_items = [
        ("0x10", "'H'", C_TEAL),
        ("0x14", "'e'", C_GOLD),
        ("0x18", "'l'", C_SKY),
        ("0x1C", "'l'", C_EMERALD),
    ]
    for i, (addr, val, col) in enumerate(mem_items):
        mu = ease_out_back(seg(lt, 2.2 + i * 0.25, 2.8 + i * 0.25))
        ma = ease_out_cubic(seg(lt, 2.2 + i * 0.25, 2.6 + i * 0.25)) * a_left
        mx = -lw / 2 + 52 + i * 150
        my = -lh / 2 + 422
        ctx.save()
        ctx.translate(mx + 65, my + 56)
        ctx.scale(lerp(0.6, 1.0, mu), lerp(0.6, 1.0, mu))
        draw_card(
            ctx, -65, -48, 130, 96, r=14, fill=C_CARD_HI, stroke=col, alpha=ma, lw=2.0
        )
        draw_text(
            ctx,
            addr,
            0,
            -22,
            "Fira Code SemiBold 13",
            color=col,
            alpha=ma,
            align="center",
            valign="center",
        )
        draw_text(
            ctx,
            val,
            0,
            14,
            "Fira Code SemiBold 24",
            color=C_INK,
            alpha=ma,
            align="center",
            valign="center",
        )
        ctx.restore()

    draw_text(
        ctx,
        "Fast • Minimal • Portable across hardware",
        0,
        lh / 2 - 42,
        "Noto Sans Bold 15",
        color=C_GOLD,
        alpha=a_left,
        align="center",
        valign="center",
    )
    ctx.restore()

    # Animated bridge arrow C -> C++
    br_u = ease_in_out_cubic(seg(lt, 4.1, 4.9))
    if br_u > 0.02:
        ax0, ax1, ay = 868, 1050, 475
        ax_cur = lerp(ax0, ax1, br_u)
        ctx.set_source_rgba(C_INDIGO[0], C_INDIGO[1], C_INDIGO[2], br_u)
        ctx.set_line_width(4.5)
        ctx.move_to(ax0, ay)
        ctx.line_to(ax_cur, ay)
        ctx.stroke()
        draw_arrow_head(ctx, ax_cur + 6, ay, 0, size=14, color=C_INDIGO, alpha=br_u)
        draw_pill(
            ctx,
            (ax0 + ax1) / 2,
            ay - 36,
            "EXTENDS",
            font_desc="Fira Code SemiBold 12",
            text_color=C_INDIGO,
            bg_color=C_BG_DARK,
            border_color=C_INDIGO,
            pad_x=12,
            pad_y=5,
            alpha=br_u,
        )

    # Right Card: C++ (1979)
    u_right = ease_out_back(seg(lt, 4.45, 5.2))
    a_right = ease_out_cubic(seg(lt, 4.45, 4.95))
    if a_right > 0.01:
        rx, ry, rw, rh = 1070, 178, 690, 595
        ctx.save()
        ctx.translate(rx + rw / 2, ry + rh / 2)
        ctx.scale(lerp(0.90, 1.0, u_right), lerp(0.90, 1.0, u_right))
        draw_card(
            ctx,
            -rw / 2,
            -rh / 2,
            rw,
            rh,
            r=24,
            fill=C_CARD,
            stroke=C_INDIGO,
            alpha=a_right,
            lw=2.4,
        )
        draw_pill(
            ctx,
            0,
            -rh / 2 + 46,
            "C++  •  1979  •  BJARNE STROUSTRUP",
            font_desc="Noto Sans Bold 15",
            text_color=C_BG_DARK,
            bg_color=C_INDIGO,
            border_color=None,
            pad_x=22,
            pad_y=8,
            alpha=a_right,
        )

        # Interlocking rotating gears (performance engine metaphor)
        _draw_gear(ctx, -110, -70, 92, 68, 12, lt * 0.65, C_INDIGO, alpha=a_right)
        _draw_gear(ctx, 56, -24, 62, 44, 8, -lt * 0.98 + 0.3, C_TEAL, alpha=a_right)
        _draw_gear(ctx, 165, -116, 46, 32, 7, lt * 1.12, C_GOLD, alpha=a_right)

        # Class module card floating over center-left
        draw_card(
            ctx,
            -268,
            52,
            240,
            108,
            r=16,
            fill=C_BG_DARK,
            stroke=C_TEAL,
            alpha=a_right,
            lw=2.0,
        )
        draw_text(
            ctx,
            "class Message {",
            -248,
            80,
            "Fira Code SemiBold 16",
            color=C_TEAL,
            alpha=a_right,
        )
        draw_text(
            ctx,
            "  void send();",
            -248,
            106,
            "Fira Code SemiBold 15",
            color=C_INK,
            alpha=a_right,
        )
        draw_text(
            ctx, "};", -248, 132, "Fira Code SemiBold 16", color=C_TEAL, alpha=a_right
        )

        draw_card(
            ctx,
            28,
            52,
            240,
            108,
            r=16,
            fill=C_BG_DARK,
            stroke=C_GOLD,
            alpha=a_right,
            lw=2.0,
        )
        draw_text(
            ctx,
            "class Engine {",
            48,
            80,
            "Fira Code SemiBold 16",
            color=C_GOLD,
            alpha=a_right,
        )
        draw_text(
            ctx,
            "  void render();",
            48,
            106,
            "Fira Code SemiBold 15",
            color=C_INK,
            alpha=a_right,
        )
        draw_text(
            ctx, "};", 48, 132, "Fira Code SemiBold 16", color=C_GOLD, alpha=a_right
        )

        # Outcome pills: Browsers, Game Engines, Databases
        tags = [
            ("WEB BROWSERS", C_SKY),
            ("GAME ENGINES", C_CORAL),
            ("DATABASES", C_EMERALD),
        ]
        for i, (tg, col) in enumerate(tags):
            tu = ease_out_back(seg(lt, 5.5 + i * 0.25, 6.1 + i * 0.25))
            draw_pill(
                ctx,
                -202 + i * 202,
                206,
                tg,
                font_desc="Noto Sans Bold 13",
                text_color=col,
                bg_color=C_CARD_HI,
                border_color=col,
                pad_x=16,
                pad_y=8,
                alpha=a_right * tu,
            )

        draw_text(
            ctx,
            "Objects • High-performance systems at massive scale",
            0,
            rh / 2 - 42,
            "Noto Sans Bold 15",
            color=C_INDIGO,
            alpha=a_right,
            align="center",
            valign="center",
        )
        ctx.restore()
