"""Scene 2 (9..18s): Intro 1/3 — Founded 1925 & Murray Hill Blueprint."""

from __future__ import annotations

import math

import cairo
from config import W
from core.drawing import draw_arrow_head, draw_card, draw_glow_circle, round_rect
from core.easing import ease_in_out_cubic, ease_out_back, ease_out_cubic, lerp, seg
from core.palette import (
    C_BG_DARK,
    C_BLUEPRINT,
    C_CARD,
    C_CARD_HI,
    C_GOLD,
    C_INK,
    C_MUTED,
    C_SKY,
    C_STROKE,
    C_TEAL,
    RGB,
)
from core.text import draw_pill, draw_text


def _draw_callout_icon(
    ctx: cairo.Context, kind: str, cx: float, cy: float, col: RGB, alpha: float
) -> None:
    if alpha <= 0.001:
        return
    # Soft circular badge backdrop
    ctx.new_path()
    ctx.arc(cx, cy, 28, 0, 2 * math.pi)
    ctx.set_source_rgba(col[0], col[1], col[2], alpha * 0.14)
    ctx.fill()
    ctx.new_path()
    ctx.arc(cx, cy, 28, 0, 2 * math.pi)
    ctx.set_source_rgba(col[0], col[1], col[2], alpha * 0.72)
    ctx.set_line_width(1.8)
    ctx.stroke()

    if kind == "union":
        # Two interlocking rings (AT&T + Western Electric)
        ctx.set_source_rgba(col[0], col[1], col[2], alpha)
        ctx.set_line_width(2.6)
        ctx.new_path()
        ctx.arc(cx - 7, cy, 10, 0, 2 * math.pi)
        ctx.stroke()
        ctx.new_path()
        ctx.arc(cx + 7, cy, 10, 0, 2 * math.pi)
        ctx.stroke()
    elif kind == "campus":
        # Minimalist modernist building silhouette
        ctx.set_source_rgba(col[0], col[1], col[2], alpha)
        round_rect(ctx, cx - 15, cy - 4, 30, 14, 2)
        ctx.fill()
        round_rect(ctx, cx - 8, cy - 13, 16, 10, 2)
        ctx.fill()
        ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], alpha)
        for wx in (-10, -2, 6):
            ctx.rectangle(cx + wx, cy, 4, 5)
            ctx.fill()
    elif kind == "factory":
        # Stylized spark / idea star + bulb core
        ctx.new_path()
        ctx.arc(cx, cy - 2, 9, 0, 2 * math.pi)
        ctx.set_source_rgba(col[0], col[1], col[2], alpha)
        ctx.fill()
        ctx.set_source_rgba(col[0], col[1], col[2], alpha)
        ctx.set_line_width(2.2)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        for k in range(6):
            ang = k * math.pi / 3.0 - math.pi / 6.0
            ctx.new_path()
            ctx.move_to(cx + math.cos(ang) * 13, cy - 2 + math.sin(ang) * 13)
            ctx.line_to(cx + math.cos(ang) * 18, cy - 2 + math.sin(ang) * 18)
            ctx.stroke()
        round_rect(ctx, cx - 5, cy + 9, 10, 5, 2)
        ctx.fill()


def draw_intro_founded(ctx: cairo.Context, lt: float, dur: float) -> None:
    cx = W / 2.0

    # ── 1. Upper Band: Animated Historical Timeline (y = 152..292) ────────────
    ty = 214.0
    nodes = [
        (360.0, "1876", "Bell's Telephone", "Patent No. 174,465", C_SKY, 0.25, False),
        (960.0, "1925", "Bell Labs Founded", "AT&T Research Arm", C_GOLD, 1.15, True),
        (
            1560.0,
            "1941",
            "Murray Hill Campus",
            "New Jersey Flagship",
            C_TEAL,
            2.05,
            False,
        ),
    ]

    # Faint base guide track
    track_a = ease_out_cubic(seg(lt, 0.15, 0.6))
    ctx.save()
    ctx.set_source_rgba(C_STROKE[0], C_STROKE[1], C_STROKE[2], track_a * 0.75)
    ctx.set_line_width(3.0)
    ctx.new_path()
    ctx.move_to(360.0, ty)
    ctx.line_to(1560.0, ty)
    ctx.stroke()
    ctx.restore()

    # Segment 1: 1876 -> 1925
    u_seg1 = ease_in_out_cubic(seg(lt, 0.50, 1.25))
    if u_seg1 > 0.01:
        x_end = lerp(382.0, 932.0, u_seg1)
        g1 = cairo.LinearGradient(382.0, ty, 932.0, ty)
        g1.add_color_stop_rgba(0, C_SKY[0], C_SKY[1], C_SKY[2], 0.92)
        g1.add_color_stop_rgba(1, C_GOLD[0], C_GOLD[1], C_GOLD[2], 0.96)
        ctx.set_source(g1)
        ctx.set_line_width(4.0)
        ctx.new_path()
        ctx.move_to(382.0, ty)
        ctx.line_to(x_end, ty)
        ctx.stroke()
        if u_seg1 > 0.18:
            draw_arrow_head(
                ctx, x_end + 4, ty, 0.0, size=11, color=C_GOLD, alpha=u_seg1
            )

    # Segment 2: 1925 -> 1941
    u_seg2 = ease_in_out_cubic(seg(lt, 1.40, 2.18))
    if u_seg2 > 0.01:
        x_end = lerp(988.0, 1538.0, u_seg2)
        g2 = cairo.LinearGradient(988.0, ty, 1538.0, ty)
        g2.add_color_stop_rgba(0, C_GOLD[0], C_GOLD[1], C_GOLD[2], 0.96)
        g2.add_color_stop_rgba(1, C_TEAL[0], C_TEAL[1], C_TEAL[2], 0.96)
        ctx.set_source(g2)
        ctx.set_line_width(4.0)
        ctx.new_path()
        ctx.move_to(988.0, ty)
        ctx.line_to(x_end, ty)
        ctx.stroke()
        if u_seg2 > 0.18:
            draw_arrow_head(
                ctx, x_end + 4, ty, 0.0, size=11, color=C_TEAL, alpha=u_seg2
            )

    # Draw the 3 milestone nodes
    for nx, year, title, sub, col, t0, featured in nodes:
        u_in = ease_out_back(seg(lt, t0, t0 + 0.55))
        na = ease_out_cubic(seg(lt, t0, t0 + 0.35))
        if na <= 0.01:
            continue
        pulse = 0.5 + 0.5 * math.sin((lt - t0) * 3.0)
        r_glow = (44 if featured else 32) + pulse * 6
        draw_glow_circle(
            ctx, nx, ty, r_glow, col, alpha=(0.30 if featured else 0.20) * na
        )

        # Node circle
        r_outer = (17.0 if featured else 12.5) * lerp(0.4, 1.0, u_in)
        ctx.new_path()
        ctx.arc(nx, ty, r_outer, 0, 2 * math.pi)
        ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], na)
        ctx.fill_preserve()
        ctx.set_source_rgba(col[0], col[1], col[2], na)
        ctx.set_line_width(3.2 if featured else 2.5)
        ctx.stroke()

        ctx.new_path()
        ctx.arc(nx, ty, r_outer * 0.48, 0, 2 * math.pi)
        ctx.set_source_rgba(col[0], col[1], col[2], na)
        ctx.fill()

        # Year pill above node
        draw_pill(
            ctx,
            nx,
            ty - 42,
            year,
            font_desc="Fira Code SemiBold 16" if featured else "Fira Code SemiBold 15",
            text_color=C_BG_DARK if featured else col,
            bg_color=col if featured else C_CARD,
            border_color=col,
            pad_x=18 if featured else 14,
            pad_y=5,
            alpha=na,
            lw=2.0,
        )

        # Labels below node
        draw_text(
            ctx,
            title,
            nx,
            ty + 36,
            font_desc="Noto Sans Bold 20" if featured else "Noto Sans Bold 18",
            color=C_GOLD if featured else C_INK,
            alpha=na,
            align="center",
            valign="center",
        )
        draw_text(
            ctx,
            sub,
            nx,
            ty + 62,
            font_desc="Noto Sans 14",
            color=C_MUTED,
            alpha=na * 0.92,
            align="center",
            valign="center",
        )

    # ── 2. Center Band: Murray Hill Blueprint Unfolding (y = 306..672) ────────
    bx, by_top, bw, bh = 220.0, 306.0, 1480.0, 366.0
    bp_in = ease_out_cubic(seg(lt, 1.85, 2.55))
    if bp_in > 0.01:
        # Unfold blueprint sheet symmetrically from center
        cur_w = lerp(bw * 0.32, bw, ease_out_cubic(seg(lt, 1.85, 2.70)))
        cur_x = cx - cur_w / 2.0
        draw_card(
            ctx,
            cur_x,
            by_top,
            cur_w,
            bh,
            r=22,
            fill=C_BLUEPRINT,
            stroke=C_STROKE,
            alpha=bp_in * 0.96,
            lw=2.2,
        )

        # Clip interior blueprint details cleanly inside sheet
        ctx.save()
        round_rect(ctx, cur_x + 2, by_top + 2, max(4.0, cur_w - 4), bh - 4, 20)
        ctx.clip()

        # Subtle engineering blueprint grid lines
        grid_a = bp_in * 0.10
        ctx.set_source_rgba(C_SKY[0], C_SKY[1], C_SKY[2], grid_a)
        ctx.set_line_width(1.0)
        step = 36
        for gx in range(int(bx), int(bx + bw) + 1, step):
            ctx.new_path()
            ctx.move_to(gx, by_top)
            ctx.line_to(gx, by_top + bh)
            ctx.stroke()
        for gy in range(int(by_top), int(by_top + bh) + 1, step):
            ctx.new_path()
            ctx.move_to(bx, gy)
            ctx.line_to(bx + bw, gy)
            ctx.stroke()

        # Inner dashed architectural border
        ctx.save()
        ctx.set_dash([8, 8])
        round_rect(ctx, bx + 16, by_top + 16, bw - 32, bh - 32, 14)
        ctx.set_source_rgba(C_SKY[0], C_SKY[1], C_SKY[2], bp_in * 0.24)
        ctx.set_line_width(1.3)
        ctx.stroke()
        ctx.restore()

        # Corner technical metadata
        meta_a = ease_out_cubic(seg(lt, 2.45, 3.05))
        draw_text(
            ctx,
            "ARCHITECTURAL ELEVATION  •  MURRAY HILL, NJ",
            bx + 34,
            by_top + 38,
            "Fira Code SemiBold 13",
            color=C_SKY,
            alpha=meta_a * 0.9,
            align="left",
            valign="center",
        )
        draw_text(
            ctx,
            "40.683° N, 74.401° W  •  EST. 1941",
            bx + bw - 34,
            by_top + 38,
            "Fira Code SemiBold 13",
            color=C_MUTED,
            alpha=meta_a * 0.85,
            align="right",
            valign="center",
        )

        # Ambient golden glow behind campus center
        campus_a = ease_out_cubic(seg(lt, 2.35, 3.15))
        draw_glow_circle(ctx, cx, 560, 340, C_GOLD, alpha=0.14 * campus_a)

        # Ground horizon line expands from center
        horizon_y = 612.0
        h_u = ease_out_cubic(seg(lt, 2.25, 3.10))
        ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], h_u * 0.90)
        ctx.set_line_width(2.6)
        ctx.new_path()
        ctx.move_to(cx - 590 * h_u, horizon_y)
        ctx.line_to(cx + 590 * h_u, horizon_y)
        ctx.stroke()

        # Subtle stylized trees on left and right flanks
        tree_u = ease_out_cubic(seg(lt, 3.45, 4.15))
        if tree_u > 0.01:
            for tx, tr in [
                (cx - 555, 28),
                (cx - 522, 21),
                (cx + 522, 22),
                (cx + 556, 30),
            ]:
                r_cur = tr * tree_u
                ctx.new_path()
                ctx.arc(tx, horizon_y - r_cur, r_cur, 0, 2 * math.pi)
                ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], 0.24 * tree_u)
                ctx.fill_preserve()
                ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], 0.55 * tree_u)
                ctx.set_line_width(1.4)
                ctx.stroke()

        # Left & Right research wings unfold horizontally
        wing_u = ease_out_cubic(seg(lt, 2.75, 3.65))
        if wing_u > 0.01:
            wing_w = 274.0 * wing_u
            wing_h = 122.0
            # Left wing
            draw_card(
                ctx,
                cx - 220 - wing_w,
                horizon_y - wing_h,
                wing_w,
                wing_h,
                r=4,
                fill=C_CARD_HI,
                stroke=C_SKY,
                alpha=wing_u * 0.95,
                lw=2.0,
            )
            # Right wing
            draw_card(
                ctx,
                cx + 220,
                horizon_y - wing_h,
                wing_w,
                wing_h,
                r=4,
                fill=C_CARD_HI,
                stroke=C_SKY,
                alpha=wing_u * 0.95,
                lw=2.0,
            )

            # Wing ribbon windows
            win_u = ease_out_cubic(seg(lt, 3.30, 4.10))
            if win_u > 0.01:
                for side_x in (cx - 220 - 252, cx + 242):
                    for row in range(2):
                        for col_i in range(6):
                            wx = side_x + col_i * 39
                            wy = horizon_y - 98 + row * 44
                            is_gold = (row + col_i) % 2 == 0
                            wc = C_GOLD if is_gold else C_TEAL
                            ctx.set_source_rgba(
                                wc[0], wc[1], wc[2], (0.55 if is_gold else 0.32) * win_u
                            )
                            round_rect(ctx, wx, wy, 26, 24, 3)
                            ctx.fill()

        # Central modernist tower block rises from horizon
        core_u = ease_out_cubic(seg(lt, 2.45, 3.35))
        if core_u > 0.01:
            core_h = 192.0 * core_u
            draw_card(
                ctx,
                cx - 220,
                horizon_y - core_h,
                440,
                core_h,
                r=5,
                fill=C_CARD,
                stroke=C_GOLD,
                alpha=core_u,
                lw=2.5,
            )

            # Upper glass penthouse
            pent_u = ease_out_cubic(seg(lt, 3.05, 3.80))
            if pent_u > 0.01:
                ph = 38.0 * pent_u
                draw_card(
                    ctx,
                    cx - 132,
                    horizon_y - 192 - ph,
                    264,
                    ph,
                    r=4,
                    fill=C_CARD_HI,
                    stroke=C_GOLD,
                    alpha=pent_u,
                    lw=2.0,
                )
                # Subtle clerestory glass panes inside penthouse
                if pent_u > 0.65:
                    pan_a = seg(pent_u, 0.65, 1.0) * 0.42
                    for k in range(6):
                        px = cx - 114 + k * 40
                        ctx.set_source_rgba(C_SKY[0], C_SKY[1], C_SKY[2], pan_a)
                        round_rect(
                            ctx, px, horizon_y - 192 - ph + 10, 28, max(4.0, ph - 20), 2
                        )
                        ctx.fill()
                # Subtle antenna spire & radio signal arcs (pulses around 5.8s chime)
                spire_top = horizon_y - 230 - 36 * pent_u
                ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], pent_u * 0.9)
                ctx.set_line_width(2.2)
                ctx.new_path()
                ctx.move_to(cx, horizon_y - 230)
                ctx.line_to(cx, spire_top)
                ctx.stroke()
                ctx.new_path()
                ctx.arc(cx, spire_top, 4.5, 0, 2 * math.pi)
                ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], pent_u)
                ctx.fill()
                # Expanding subtle signal waves
                wave_phase = (lt * 0.85) % 1.0
                for k in range(2):
                    wp = (wave_phase + k * 0.5) % 1.0
                    wr = 12 + wp * 34
                    wa = (1.0 - wp) * 0.55 * pent_u
                    ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], wa)
                    ctx.set_line_width(1.6)
                    ctx.new_path()
                    ctx.arc(cx, spire_top, wr, -math.pi * 0.82, -math.pi * 0.18)
                    ctx.stroke()

            # Central golden window grid + entrance portico
            cwin_u = ease_out_cubic(seg(lt, 3.15, 4.05))
            if cwin_u > 0.01:
                shimmer_t = seg(lt, 5.55, 6.45)
                for row in range(3):
                    for col_i in range(9):
                        if row == 2 and col_i in (3, 4, 5):
                            continue  # leave space for modernist entrance portico
                        wx = cx - 189 + col_i * 43
                        wy = horizon_y - 166 + row * 48
                        lit = (row + col_i) % 3 != 0
                        wc = C_GOLD if lit else C_SKY
                        boost = (
                            0.25 * math.sin(shimmer_t * math.pi)
                            if (0.01 < shimmer_t < 0.99 and lit)
                            else 0.0
                        )
                        ctx.set_source_rgba(
                            wc[0],
                            wc[1],
                            wc[2],
                            min(1.0, (0.68 if lit else 0.30) + boost) * cwin_u,
                        )
                        round_rect(ctx, wx, wy, 28, 28, 3)
                        ctx.fill()

                # Entrance portico
                draw_card(
                    ctx,
                    cx - 64,
                    horizon_y - 54,
                    128,
                    54,
                    r=4,
                    fill=C_BG_DARK,
                    stroke=C_GOLD,
                    alpha=cwin_u,
                    lw=2.0,
                )
                draw_text(
                    ctx,
                    "BELL LABS",
                    cx,
                    horizon_y - 27,
                    "Fira Code SemiBold 14",
                    color=C_GOLD,
                    alpha=cwin_u,
                    align="center",
                    valign="center",
                )

        # Architectural blueprint dimension callout under horizon
        dim_a = ease_out_cubic(seg(lt, 3.75, 4.45))
        if dim_a > 0.01:
            dy = 644.0
            ctx.set_source_rgba(C_SKY[0], C_SKY[1], C_SKY[2], dim_a * 0.65)
            ctx.set_line_width(1.4)
            # Left arrow line
            ctx.new_path()
            ctx.move_to(cx - 494, dy)
            ctx.line_to(cx - 195, dy)
            ctx.stroke()
            # Right arrow line
            ctx.new_path()
            ctx.move_to(cx + 195, dy)
            ctx.line_to(cx + 494, dy)
            ctx.stroke()
            # End ticks
            for ex in (cx - 494, cx + 494):
                ctx.new_path()
                ctx.move_to(ex, dy - 7)
                ctx.line_to(ex, dy + 7)
                ctx.stroke()
            draw_arrow_head(
                ctx, cx - 494, dy, math.pi, size=8, color=C_SKY, alpha=dim_a * 0.75
            )
            draw_arrow_head(
                ctx, cx + 494, dy, 0.0, size=8, color=C_SKY, alpha=dim_a * 0.75
            )
            draw_text(
                ctx,
                "MURRAY HILL RESEARCH COMPLEX",
                cx,
                dy,
                "Fira Code SemiBold 13",
                color=C_SKY,
                alpha=dim_a * 0.92,
                align="center",
                valign="center",
            )

        ctx.restore()

    # ── 3. Bottom Band: Three Clean Callout Cards (y = 694..810) ──────────────
    cards = [
        (
            "union",
            "AT&T + Western Electric",
            "Joint industrial research arm",
            C_SKY,
            3.45,
        ),
        (
            "campus",
            "Murray Hill, New Jersey",
            "Flagship campus opened 1941",
            C_TEAL,
            3.95,
        ),
        ("factory", "The Idea Factory", "Birthplace of modern computing", C_GOLD, 4.40),
    ]
    cw, ch, cgap = 474.0, 112.0, 29.0
    start_x = cx - (3 * cw + 2 * cgap) / 2.0
    cy_card = 696.0
    for i, (icon_kind, title, sub, col, t0) in enumerate(cards):
        u = ease_out_back(seg(lt, t0, t0 + 0.55))
        ca = ease_out_cubic(seg(lt, t0, t0 + 0.35))
        if ca <= 0.01:
            continue
        x0 = start_x + i * (cw + cgap)
        y_off = (1.0 - u) * 26.0
        draw_card(
            ctx,
            x0,
            cy_card + y_off,
            cw,
            ch,
            r=18,
            fill=C_CARD,
            stroke=col,
            alpha=ca,
            lw=2.1,
        )
        # Left subtle vertical accent stripe
        round_rect(ctx, x0 + 10, cy_card + y_off + 18, 6, ch - 36, 3)
        ctx.set_source_rgba(col[0], col[1], col[2], ca * 0.9)
        ctx.fill()
        # Custom icon
        _draw_callout_icon(ctx, icon_kind, x0 + 58, cy_card + y_off + ch / 2.0, col, ca)
        # Text
        draw_text(
            ctx,
            title,
            x0 + 102,
            cy_card + y_off + 40,
            "Noto Sans Bold 20",
            color=C_GOLD if i == 2 else C_INK,
            alpha=ca,
            align="left",
            valign="center",
        )
        draw_text(
            ctx,
            sub,
            x0 + 102,
            cy_card + y_off + 74,
            "Noto Sans 15",
            color=C_MUTED,
            alpha=ca * 0.95,
            align="left",
            valign="center",
        )
