"""Scene 12 (105..117s): The Grand Stack & Closing."""

from __future__ import annotations

import math

import cairo
from config import STACK_LAYERS, W
from core.drawing import draw_card, draw_glow_circle, round_rect
from core.easing import ease_in_out_cubic, ease_out_back, ease_out_cubic, lerp, seg
from core.palette import (
    C_CARD,
    C_CARD_HI,
    C_CORAL,
    C_GOLD,
    C_INDIGO,
    C_INK,
    C_MUTED,
    C_SKY,
    C_STROKE,
    C_TEAL,
)
from core.text import draw_text, measure_text


def draw_closing(ctx: cairo.Context, lt: float, dur: float) -> None:
    cx = W / 2.0
    morph = ease_in_out_cubic(seg(lt, 4.0, 5.2))

    # Phase 1: 7 layers drop into a unified vertical tower (0..5s)
    tower_a = 1.0 - ease_out_cubic(seg(lt, 4.1, 4.9))
    if tower_a > 0.01:
        bar_w, bar_h, gap = 780, 66, 12
        top_y = 195
        for i, (label, year, col) in enumerate(STACK_LAYERS):
            delay = (6 - i) * 0.14  # build upward from Transistor foundation (1947)
            u = ease_out_back(seg(lt, 0.25 + delay, 0.95 + delay))
            y_target = top_y + i * (bar_h + gap)
            y_cur = lerp(y_target - 110, y_target, u)
            ba = ease_out_cubic(seg(lt, 0.2 + delay, 0.6 + delay)) * tower_a
            bx = cx - bar_w / 2
            draw_card(
                ctx,
                bx,
                y_cur,
                bar_w,
                bar_h,
                r=14,
                fill=C_CARD,
                stroke=col,
                alpha=ba,
                lw=2.4,
            )
            round_rect(ctx, bx + 12, y_cur + 12, 12, bar_h - 24, 6)
            ctx.set_source_rgba(col[0], col[1], col[2], ba)
            ctx.fill()
            draw_text(
                ctx,
                f"LAYER {i + 1}",
                bx + 42,
                y_cur + bar_h / 2,
                "Fira Code SemiBold 14",
                color=col,
                alpha=ba,
                align="left",
                valign="center",
            )
            draw_text(
                ctx,
                label,
                bx + 150,
                y_cur + bar_h / 2,
                "Noto Sans Bold 21",
                color=C_INK,
                alpha=ba,
                align="left",
                valign="center",
            )
            draw_text(
                ctx,
                year,
                bx + bar_w - 28,
                y_cur + bar_h / 2,
                "Fira Code SemiBold 16",
                color=C_MUTED,
                alpha=ba,
                align="right",
                valign="center",
            )

    # Phase 2: Iconic Mid-Century Flat-2D Bell Labs Murray Hill Silhouette + End Title (4.2..12s)
    if morph > 0.01:
        draw_glow_circle(ctx, cx, 470, 560, C_GOLD, alpha=0.16 * morph)
        horizon_y = 665

        # Subtle glowing horizon line
        ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], morph * 0.85)
        ctx.set_line_width(3.0)
        ctx.move_to(cx - 560 * morph, horizon_y)
        ctx.line_to(cx + 560 * morph, horizon_y)
        ctx.stroke()

        # Stylized mid-century modernist Bell Labs campus facade (flat vector rectangles + warm lit windows)
        by = horizon_y
        # Left & right wings
        draw_card(
            ctx,
            cx - 440,
            by - 115,
            210,
            115,
            r=4,
            fill=C_CARD_HI,
            stroke=C_STROKE,
            alpha=morph,
            lw=2.0,
        )
        draw_card(
            ctx,
            cx + 230,
            by - 115,
            210,
            115,
            r=4,
            fill=C_CARD_HI,
            stroke=C_STROKE,
            alpha=morph,
            lw=2.0,
        )
        # Central modernist tower block
        draw_card(
            ctx,
            cx - 230,
            by - 195,
            460,
            195,
            r=4,
            fill=C_CARD,
            stroke=C_GOLD,
            alpha=morph,
            lw=2.4,
        )
        # Upper glass penthouse
        draw_card(
            ctx,
            cx - 140,
            by - 238,
            280,
            43,
            r=4,
            fill=C_CARD_HI,
            stroke=C_GOLD,
            alpha=morph,
            lw=2.0,
        )

        # Warm golden window grids
        for row in range(3):
            for col in range(10):
                wx = cx - 205 + col * 42
                wy = by - 170 + row * 50
                lit = (row + col) % 3 != 0
                wc = C_GOLD if lit else C_TEAL
                ctx.set_source_rgba(
                    wc[0], wc[1], wc[2], (0.65 if lit else 0.25) * morph
                )
                round_rect(ctx, wx, wy, 28, 30, 3)
                ctx.fill()
        # Wing windows
        for side_x in [cx - 415, cx + 255]:
            for row in range(2):
                for col in range(4):
                    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], 0.35 * morph)
                    round_rect(ctx, side_x + col * 42, by - 92 + row * 44, 28, 26, 3)
                    ctx.fill()

        # Subtle stylized trees on flanks
        for tx, tr in [(cx - 500, 36), (cx - 472, 26), (cx + 474, 28), (cx + 505, 38)]:
            ctx.arc(tx, by - tr, tr, 0, 2 * math.pi)
            ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], 0.28 * morph)
            ctx.fill()

        # Hero End Titles above the building
        t_a = ease_out_cubic(seg(lt, 4.9, 5.8))
        draw_text(
            ctx,
            "BELL LABS",
            cx,
            260,
            "Noto Sans Bold 68",
            color=C_INK,
            alpha=t_a,
            align="center",
            valign="center",
        )
        draw_text(
            ctx,
            "1947 — 1992  •  THE ARCHITECTURE OF COMPUTER SCIENCE",
            cx,
            336,
            "Fira Code SemiBold 19",
            color=C_GOLD,
            alpha=t_a,
            align="center",
            valign="center",
        )

        # 7 evenly measured legend chips below horizon
        leg_a = ease_out_cubic(seg(lt, 5.5, 6.4))
        short_names = ["Transistor", "Bits", "ECC", "UNIX", "C / C++", "CNN", "UTF-8"]
        dot_cols = [C_GOLD, C_SKY, C_CORAL, C_TEAL, C_GOLD, C_INDIGO, C_TEAL]
        item_ws = []
        for nm in short_names:
            tw, _ = measure_text(ctx, nm, "Fira Code SemiBold 14")
            item_ws.append(22 + tw)
        leg_gap = 46
        total_w = sum(item_ws) + leg_gap * (len(short_names) - 1)
        cur_x = cx - total_w / 2
        for nm, dc, iw in zip(short_names, dot_cols, item_ws):
            ctx.new_path()
            ctx.arc(cur_x + 6, 720, 6, 0, 2 * math.pi)
            ctx.set_source_rgba(dc[0], dc[1], dc[2], leg_a)
            ctx.fill()
            draw_text(
                ctx,
                nm,
                cur_x + 20,
                720,
                "Fira Code SemiBold 14",
                color=C_MUTED,
                alpha=leg_a,
                align="left",
                valign="center",
            )
            cur_x += iw + leg_gap
