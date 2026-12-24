"""Scene 5 (36..45s): Layer 1/7 — Universal Text (UTF-8)."""

from __future__ import annotations

import math

import cairo
from config import W
from core.drawing import draw_arrow_head, draw_card, round_rect
from core.easing import ease_out_back, ease_out_cubic, lerp, seg
from core.palette import (
    C_BG_DARK,
    C_CARD_HI,
    C_EMERALD,
    C_GOLD,
    C_INDIGO,
    C_INK,
    C_MUTED,
    C_SKY,
    C_TEAL,
    rgb_hex,
)
from core.text import draw_pill, draw_text


def draw_utf8(ctx: cairo.Context, lt: float, dur: float) -> None:
    # Subtle cream diner placemat & coffee cup ring in background
    mat_a = ease_out_cubic(seg(lt, 0.1, 0.8))
    mx, my, mw, mh = 180, 178, 1560, 616
    draw_card(
        ctx,
        mx,
        my,
        mw,
        mh,
        r=28,
        fill=(0.94, 0.90, 0.81),
        stroke=C_GOLD,
        alpha=mat_a * 0.08,
        lw=2.0,
    )

    # Dashed diner placemat border
    ctx.save()
    ctx.set_dash([12, 10])
    round_rect(ctx, mx + 22, my + 22, mw - 44, mh - 44, 18)
    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], mat_a * 0.16)
    ctx.set_line_width(1.6)
    ctx.stroke()
    ctx.restore()

    # Coffee cup ring stain motif (top-right inside placemat)
    ctx.new_path()
    ctx.set_source_rgba(0.76, 0.56, 0.32, mat_a * 0.16)
    ctx.set_line_width(8.0)
    ctx.arc(1610, 275, 58, 0, 2 * math.pi)
    ctx.stroke()
    ctx.new_path()
    ctx.set_line_width(2.5)
    ctx.arc(1614, 272, 46, 0.4, 5.1)
    ctx.stroke()

    draw_text(
        ctx,
        "DINER PLACEMAT SKETCH  •  1992",
        230,
        224,
        "Fira Code SemiBold 13",
        color=C_GOLD,
        alpha=mat_a * 0.72,
        align="left",
        valign="center",
    )

    # Five script examples -> UTF-8 variable-length byte blocks
    items = [
        ("H", "Latin (ASCII)", ["01001000"], "1 BYTE", C_EMERALD),
        ("Ω", "Greek", ["11001110", "10101001"], "2 BYTES", C_SKY),
        ("م", "Arabic", ["11011001", "10000101"], "2 BYTES", C_GOLD),
        ("ế", "Vietnamese", ["11100001", "10111010", "10111111"], "3 BYTES", C_TEAL),
        ("こ", "Japanese", ["11100011", "10000001", "10010011"], "3 BYTES", C_INDIGO),
    ]

    start_y = 266
    row_h = 84
    gap = 14
    for i, (ch, lang, byte_list, b_tag, col) in enumerate(items):
        t0 = 0.65 + i * 0.85
        u_in = ease_out_back(seg(lt, t0, t0 + 0.55))
        u_exp = ease_out_cubic(seg(lt, t0 + 0.25, t0 + 0.85))
        a = ease_out_cubic(seg(lt, t0, t0 + 0.35))
        ry = start_y + i * (row_h + gap)

        # Left character tile
        tx = lerp(180, 260, u_in)
        draw_card(
            ctx, tx, ry, 86, row_h, r=16, fill=C_CARD_HI, stroke=col, alpha=a, lw=2.4
        )
        draw_text(
            ctx,
            ch,
            tx + 43,
            ry + row_h / 2 - 2,
            "Noto Sans Bold 34",
            color=C_INK,
            alpha=a,
            align="center",
            valign="center",
        )

        # Language label
        draw_text(
            ctx,
            lang,
            tx + 112,
            ry + row_h / 2,
            "Noto Sans Bold 18",
            color=C_MUTED,
            alpha=a,
            align="left",
            valign="center",
        )

        # Curved Bezier connector from language column to byte blocks
        x_conn_start = 595
        x_conn_end = 685
        cy_mid = ry + row_h / 2
        if u_exp > 0.02:
            ctx.save()
            ctx.set_source_rgba(col[0], col[1], col[2], a * 0.75)
            ctx.set_line_width(2.5)
            xe = lerp(x_conn_start, x_conn_end, u_exp)
            ctx.move_to(x_conn_start, cy_mid)
            ctx.curve_to(x_conn_start + 35, cy_mid, xe - 35, cy_mid, xe, cy_mid)
            ctx.stroke()
            if u_exp > 0.85:
                draw_arrow_head(ctx, xe + 4, cy_mid, 0, size=10, color=col, alpha=a)
            ctx.restore()

        # Byte blocks
        bx0 = 708
        bw = 212
        bgap = 18
        for j, bits in enumerate(byte_list):
            bu = ease_out_back(seg(lt, t0 + 0.35 + j * 0.14, t0 + 0.82 + j * 0.14))
            ba = ease_out_cubic(seg(lt, t0 + 0.35 + j * 0.14, t0 + 0.65 + j * 0.14))
            bx = bx0 + j * (bw + bgap)
            ctx.save()
            ctx.translate(bx + bw / 2, ry + row_h / 2)
            ctx.scale(lerp(0.7, 1.0, bu), lerp(0.7, 1.0, bu))
            draw_card(
                ctx,
                -bw / 2,
                -30,
                bw,
                60,
                r=12,
                fill=C_BG_DARK,
                stroke=col,
                alpha=ba,
                lw=2.0,
            )
            # Highlight prefix bits vs payload bits
            prefix_len = (
                1
                if len(byte_list) == 1
                else (3 if j == 0 and len(byte_list) == 2 else (4 if j == 0 else 2))
            )
            markup = (
                f"<span foreground='#{rgb_hex(col)}'>{bits[:prefix_len]}</span>"
                f"<span foreground='#F6F1E7'>{bits[prefix_len:]}</span>"
            )
            draw_text(
                ctx,
                markup,
                0,
                0,
                "Fira Code SemiBold 20",
                color=C_INK,
                alpha=ba,
                align="center",
                valign="center",
                markup=True,
            )
            ctx.restore()

        # Byte count badge on far right
        if u_exp > 0.5:
            ba_tag = ease_out_cubic(seg(lt, t0 + 0.65, t0 + 1.05))
            draw_pill(
                ctx,
                1525,
                cy_mid,
                b_tag,
                font_desc="Fira Code SemiBold 14",
                text_color=C_BG_DARK,
                bg_color=col,
                border_color=None,
                pad_x=18,
                pad_y=8,
                alpha=ba_tag,
            )

    # Bottom takeaway strip inside stage
    note_a = ease_out_cubic(seg(lt, 5.8, 6.6))
    draw_text(
        ctx,
        "100% backward-compatible with ASCII  •  Over 1,100,000 possible characters",
        W / 2,
        792,
        "Noto Sans Bold 17",
        color=C_GOLD,
        alpha=note_a,
        align="center",
        valign="center",
    )
