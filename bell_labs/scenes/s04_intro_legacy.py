"""Scene 4 (27..36s): Intro 3/3 — A Record Without Equal."""

from __future__ import annotations

import math

import cairo
from config import STACK_LAYERS, W
from core.drawing import draw_arrow_head, draw_card, draw_glow_circle, round_rect
from core.easing import clamp01, ease_out_back, ease_out_cubic, lerp, seg
from core.palette import (
    C_BG_DARK,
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
from core.text import draw_text


def _draw_nobel_medallion(
    ctx: cairo.Context, cx: float, cy: float, alpha: float, pulse: float
) -> None:
    if alpha <= 0.01:
        return
    draw_glow_circle(ctx, cx, cy, 78 + pulse * 8, C_GOLD, alpha=0.22 * alpha)

    # Ribbon tails beneath medallion
    ctx.save()
    ctx.set_source_rgba(C_CORAL[0], C_CORAL[1], C_CORAL[2], alpha * 0.82)
    ctx.new_path()
    ctx.move_to(cx - 24, cy + 28)
    ctx.line_to(cx - 38, cy + 70)
    ctx.line_to(cx - 18, cy + 60)
    ctx.line_to(cx - 4, cy + 72)
    ctx.line_to(cx - 4, cy + 32)
    ctx.close_path()
    ctx.fill()

    ctx.new_path()
    ctx.move_to(cx + 24, cy + 28)
    ctx.line_to(cx + 38, cy + 70)
    ctx.line_to(cx + 18, cy + 60)
    ctx.line_to(cx + 4, cy + 72)
    ctx.line_to(cx + 4, cy + 32)
    ctx.close_path()
    ctx.fill()
    ctx.restore()

    # Outer gold coin disc
    ctx.new_path()
    ctx.arc(cx, cy, 48, 0, 2 * math.pi)
    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], alpha * 0.20)
    ctx.fill_preserve()
    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], alpha)
    ctx.set_line_width(3.4)
    ctx.stroke()

    # Inner beaded/dashed ring
    ctx.save()
    ctx.set_dash([5, 5])
    ctx.new_path()
    ctx.arc(cx, cy, 38, 0, 2 * math.pi)
    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], alpha * 0.72)
    ctx.set_line_width(1.8)
    ctx.stroke()
    ctx.restore()

    # Minimalist 5-point star emblem in center
    ctx.new_path()
    for k in range(10):
        ang = -math.pi / 2.0 + k * math.pi / 5.0
        rad = 22.0 if k % 2 == 0 else 9.5
        px = cx + math.cos(ang) * rad
        py = cy + math.sin(ang) * rad
        if k == 0:
            ctx.move_to(px, py)
        else:
            ctx.line_to(px, py)
    ctx.close_path()
    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], alpha)
    ctx.fill()


def _draw_turing_emblem(
    ctx: cairo.Context, cx: float, cy: float, alpha: float, pulse: float
) -> None:
    if alpha <= 0.01:
        return
    draw_glow_circle(ctx, cx, cy, 78 + pulse * 8, C_INDIGO, alpha=0.24 * alpha)

    # Geometric octagonal crest
    ctx.new_path()
    for k in range(8):
        ang = math.pi / 8.0 + k * math.pi / 4.0
        px = cx + math.cos(ang) * 50.0
        py = cy + math.sin(ang) * 50.0
        if k == 0:
            ctx.move_to(px, py)
        else:
            ctx.line_to(px, py)
    ctx.close_path()
    ctx.set_source_rgba(C_INDIGO[0], C_INDIGO[1], C_INDIGO[2], alpha * 0.18)
    ctx.fill_preserve()
    ctx.set_source_rgba(C_INDIGO[0], C_INDIGO[1], C_INDIGO[2], alpha)
    ctx.set_line_width(3.2)
    ctx.stroke()

    # Stylized Turing machine tape bar + read head pointer
    round_rect(ctx, cx - 36, cy - 12, 72, 24, 6)
    ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], alpha)
    ctx.fill_preserve()
    ctx.set_source_rgba(C_SKY[0], C_SKY[1], C_SKY[2], alpha * 0.95)
    ctx.set_line_width(2.0)
    ctx.stroke()

    # Tape cell dividers + bits
    ctx.set_source_rgba(C_SKY[0], C_SKY[1], C_SKY[2], alpha * 0.55)
    ctx.set_line_width(1.4)
    for dx in (-12, 12):
        ctx.new_path()
        ctx.move_to(cx + dx, cy - 12)
        ctx.line_to(cx + dx, cy + 12)
        ctx.stroke()
    for bx, bit in [(-24, "0"), (0, "1"), (24, "0")]:
        draw_text(
            ctx,
            bit,
            cx + bx,
            cy,
            "Fira Code SemiBold 14",
            color=C_INK if bit == "1" else C_MUTED,
            alpha=alpha,
            align="center",
            valign="center",
        )

    # Read-head triangle above center cell & award pedestal arc below
    ctx.new_path()
    ctx.move_to(cx, cy - 16)
    ctx.line_to(cx - 8, cy - 28)
    ctx.line_to(cx + 8, cy - 28)
    ctx.close_path()
    ctx.set_source_rgba(C_INDIGO[0], C_INDIGO[1], C_INDIGO[2], alpha)
    ctx.fill()

    ctx.new_path()
    ctx.arc(cx, cy + 10, 24, 0.25 * math.pi, 0.75 * math.pi)
    ctx.set_source_rgba(C_INDIGO[0], C_INDIGO[1], C_INDIGO[2], alpha)
    ctx.set_line_width(3.0)
    ctx.stroke()


def _draw_patent_circuit(
    ctx: cairo.Context, cx: float, cy: float, alpha: float, pulse: float
) -> None:
    if alpha <= 0.01:
        return
    draw_glow_circle(ctx, cx, cy, 78 + pulse * 8, C_TEAL, alpha=0.22 * alpha)

    # Outer silicon chip pins on all 4 sides
    ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], alpha * 0.90)
    ctx.set_line_width(3.0)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for off in (-20, -7, 7, 20):
        # Top & Bottom pins
        ctx.new_path()
        ctx.move_to(cx + off, cy - 34)
        ctx.line_to(cx + off, cy - 48)
        ctx.stroke()
        ctx.new_path()
        ctx.move_to(cx + off, cy + 34)
        ctx.line_to(cx + off, cy + 48)
        ctx.stroke()
        # Left & Right pins
        ctx.new_path()
        ctx.move_to(cx - 34, cy + off)
        ctx.line_to(cx - 48, cy + off)
        ctx.stroke()
        ctx.new_path()
        ctx.move_to(cx + 34, cy + off)
        ctx.line_to(cx + 48, cy + off)
        ctx.stroke()

    # Chip body
    round_rect(ctx, cx - 34, cy - 34, 68, 68, 12)
    ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], alpha * 0.16)
    ctx.fill_preserve()
    ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], alpha)
    ctx.set_line_width(3.0)
    ctx.stroke()

    # Inner die & circuit traces
    round_rect(ctx, cx - 18, cy - 18, 36, 36, 6)
    ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], alpha)
    ctx.fill_preserve()
    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], alpha * 0.90)
    ctx.set_line_width(2.0)
    ctx.stroke()

    # Central glowing core node
    ctx.new_path()
    ctx.arc(cx, cy, 6.5, 0, 2 * math.pi)
    ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], alpha)
    ctx.fill()


def draw_intro_legacy(ctx: cairo.Context, lt: float, dur: float) -> None:
    cx = W / 2.0

    # ── 1. Top Editorial Eyebrow (y = 154..206) ───────────────────────────────
    ey_a = ease_out_cubic(seg(lt, 0.15, 0.70))
    draw_text(
        ctx,
        "A CENTURY OF BREAKTHROUGHS INSIDE ONE LABORATORY",
        cx,
        174,
        "Fira Code SemiBold 16",
        color=C_MUTED,
        alpha=ey_a,
        align="center",
        valign="center",
    )
    line_u = ease_out_cubic(seg(lt, 0.25, 0.85))
    ctx.set_source_rgba(C_INDIGO[0], C_INDIGO[1], C_INDIGO[2], ey_a * 0.65)
    ctx.set_line_width(2.0)
    ctx.new_path()
    ctx.move_to(cx - 210 * line_u, 198)
    ctx.line_to(cx + 210 * line_u, 198)
    ctx.stroke()

    # ── 2. Three Bold Flat-2D Editorial Stat Cards (y = 224..670) ─────────────
    # Timed to peak cleanly on the rising triad chimes (lt = 2.0, 3.3, 4.6)
    stats = [
        {
            "icon": _draw_nobel_medallion,
            "target": 10,
            "suffix": "+",
            "format_comma": False,
            "num_font": "Noto Sans Bold 84",
            "title": "NOBEL PRIZES",
            "desc": "From the transistor to cosmic\nmicrowave background radiation",
            "col": C_GOLD,
            "t_in": 0.45,
            "t_count0": 0.75,
            "t_count1": 2.00,
        },
        {
            "icon": _draw_turing_emblem,
            "target": 5,
            "suffix": "",
            "format_comma": False,
            "num_font": "Noto Sans Bold 84",
            "title": "TURING AWARDS",
            "desc": "Computing's highest honor—Hamming,\nThompson, Ritchie, LeCun & more",
            "col": C_INDIGO,
            "t_in": 1.65,
            "t_count0": 1.95,
            "t_count1": 3.30,
        },
        {
            "icon": _draw_patent_circuit,
            "target": 30000,
            "suffix": "+",
            "format_comma": True,
            "num_font": "Noto Sans Bold 72",
            "title": "PATENTS GRANTED",
            "desc": "Averaging more than one patent\nevery single day for decades",
            "col": C_TEAL,
            "t_in": 2.85,
            "t_count0": 3.15,
            "t_count1": 4.60,
        },
    ]

    cw, ch, cgap = 496.0, 444.0, 36.0
    x_start = cx - (3 * cw + 2 * cgap) / 2.0
    y_top = 224.0

    for i, st in enumerate(stats):
        t_in = st["t_in"]
        u_in = ease_out_back(seg(lt, t_in, t_in + 0.62))
        ca = ease_out_cubic(seg(lt, t_in, t_in + 0.36))
        if ca <= 0.01:
            continue

        col = st["col"]
        x0 = x_start + i * (cw + cgap)
        card_cx = x0 + cw / 2.0
        card_cy = y_top + ch / 2.0

        ctx.save()
        ctx.translate(card_cx, card_cy + (1.0 - u_in) * 28.0)
        sc = lerp(0.90, 1.0, clamp01(u_in))
        ctx.scale(sc, sc)

        # Card surface
        draw_card(
            ctx,
            -cw / 2,
            -ch / 2,
            cw,
            ch,
            r=24,
            fill=C_CARD,
            stroke=col,
            alpha=ca,
            lw=2.4,
        )

        # Top colored editorial accent bar
        round_rect(ctx, -cw / 2 + 24, -ch / 2 + 16, cw - 48, 6, 3)
        ctx.set_source_rgba(col[0], col[1], col[2], ca * 0.92)
        ctx.fill()

        # Subtle celebration ring right when counter hits its target
        peak_u = seg(lt, st["t_count1"], st["t_count1"] + 0.70)
        if 0.0 < peak_u < 1.0:
            rr = lerp(36.0, 96.0, ease_out_cubic(peak_u))
            ctx.set_source_rgba(col[0], col[1], col[2], (1.0 - peak_u) * 0.55)
            ctx.set_line_width(2.5)
            ctx.new_path()
            ctx.arc(0, -108, rr, 0, 2 * math.pi)
            ctx.stroke()

        # Vector icon
        pulse = 0.5 + 0.5 * math.sin((lt - t_in) * 2.8 + i)
        st["icon"](ctx, 0.0, -108.0, ca, pulse)

        # Animated counting number
        cu = ease_out_cubic(seg(lt, st["t_count0"], st["t_count1"]))
        val = int(round(st["target"] * cu))
        num_str = f"{val:,}" if st["format_comma"] else str(val)
        if cu >= 0.99:
            num_str += st["suffix"]

        draw_text(
            ctx,
            num_str,
            0.0,
            22.0,
            st["num_font"],
            color=col,
            alpha=ca,
            align="center",
            valign="center",
        )

        # Subtle horizontal divider
        ctx.set_source_rgba(C_STROKE[0], C_STROKE[1], C_STROKE[2], ca * 0.95)
        ctx.set_line_width(1.6)
        ctx.new_path()
        ctx.move_to(-140, 82)
        ctx.line_to(140, 82)
        ctx.stroke()

        # Stat title + description
        draw_text(
            ctx,
            st["title"],
            0.0,
            114.0,
            "Noto Sans Bold 24",
            color=C_INK,
            alpha=ca,
            align="center",
            valign="center",
        )
        draw_text(
            ctx,
            st["desc"],
            0.0,
            166.0,
            "Noto Sans 15",
            color=C_MUTED,
            alpha=ca * 0.95,
            align="center",
            valign="center",
            max_width=420,
            line_spacing=4.0,
        )

        ctx.restore()

    # ── 3. Bottom Transition Bar (y = 706..804) ───────────────────────────────
    bar_u = ease_out_cubic(seg(lt, 4.65, 5.30))
    if bar_u > 0.01:
        bx, by, bw, bh = 180.0, 706.0, 1560.0, 96.0
        y_slide = (1.0 - bar_u) * 24.0
        draw_card(
            ctx,
            bx,
            by + y_slide,
            bw,
            bh,
            r=24,
            fill=C_CARD_HI,
            stroke=C_GOLD,
            alpha=bar_u,
            lw=2.2,
        )

        # Subtle warm left-to-right wash inside bar
        ctx.save()
        round_rect(ctx, bx + 2, by + y_slide + 2, bw - 4, bh - 4, 22)
        g_bar = cairo.LinearGradient(bx, 0, bx + bw, 0)
        g_bar.add_color_stop_rgba(0, C_GOLD[0], C_GOLD[1], C_GOLD[2], 0.10 * bar_u)
        g_bar.add_color_stop_rgba(
            0.5, C_INDIGO[0], C_INDIGO[1], C_INDIGO[2], 0.06 * bar_u
        )
        g_bar.add_color_stop_rgba(1, C_TEAL[0], C_TEAL[1], C_TEAL[2], 0.10 * bar_u)
        ctx.set_source(g_bar)
        ctx.fill()
        ctx.restore()

        cy_bar = by + y_slide + bh / 2.0

        # Pulsing beacon dot on far left
        beacon_p = 0.5 + 0.5 * math.sin(lt * 5.0)
        draw_glow_circle(
            ctx, bx + 48, cy_bar, 18 + beacon_p * 5, C_GOLD, alpha=0.40 * bar_u
        )
        ctx.new_path()
        ctx.arc(bx + 48, cy_bar, 7.0, 0, 2 * math.pi)
        ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], bar_u)
        ctx.fill()

        # Left label (dynamically measured so arrow always has crisp breathing room)
        tw_lbl, _ = draw_text(
            ctx,
            "NOW PEELING BACK",
            bx + 74,
            cy_bar,
            "Fira Code SemiBold 19",
            color=C_GOLD,
            alpha=bar_u,
            align="left",
            valign="center",
        )

        # Animated vector arrow track
        ax0 = bx + 74 + tw_lbl + 26.0
        ax1 = ax0 + 82.0
        ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], bar_u * 0.85)
        ctx.set_line_width(3.2)
        ctx.new_path()
        ctx.move_to(ax0, cy_bar)
        ctx.line_to(ax1, cy_bar)
        ctx.stroke()
        draw_arrow_head(ctx, ax1 + 6, cy_bar, 0.0, size=12, color=C_GOLD, alpha=bar_u)

        # Animated pulse dot sliding along arrow
        slide_u = ((lt - 4.65) * 1.1) % 1.0
        ctx.new_path()
        ctx.arc(lerp(ax0, ax1, slide_u), cy_bar, 4.2, 0, 2 * math.pi)
        ctx.set_source_rgba(C_INK[0], C_INK[1], C_INK[2], bar_u * 0.95)
        ctx.fill()

        # Destination title
        draw_text(
            ctx,
            "7 LAYERS OF COMPUTER SCIENCE",
            ax1 + 32.0,
            cy_bar,
            "Noto Sans Bold 27",
            color=C_INK,
            alpha=bar_u,
            align="left",
            valign="center",
        )

        # 7 mini layer preview chips on the right side (matching STACK_LAYERS order)
        layer_cols = [col for _, _, col in STACK_LAYERS]
        chip_w, chip_h, chip_gap = 40.0, 42.0, 10.0
        chips_x0 = bx + bw - 34.0 - (7 * chip_w + 6 * chip_gap)
        for k, lcol in enumerate(layer_cols):
            lu = ease_out_back(seg(lt, 4.85 + k * 0.08, 5.25 + k * 0.08))
            la = ease_out_cubic(seg(lt, 4.85 + k * 0.08, 5.10 + k * 0.08)) * bar_u
            if la <= 0.01:
                continue
            cx_chip = chips_x0 + k * (chip_w + chip_gap) + chip_w / 2.0
            ctx.save()
            ctx.translate(cx_chip, cy_bar)
            sc_c = lerp(0.6, 1.0, clamp01(lu))
            ctx.scale(sc_c, sc_c)
            draw_card(
                ctx,
                -chip_w / 2,
                -chip_h / 2,
                chip_w,
                chip_h,
                r=10,
                fill=C_BG_DARK,
                stroke=lcol,
                alpha=la,
                lw=2.0,
            )
            draw_text(
                ctx,
                f"0{k + 1}",
                0,
                0,
                "Fira Code SemiBold 14",
                color=lcol,
                alpha=la,
                align="center",
                valign="center",
            )
            ctx.restore()
