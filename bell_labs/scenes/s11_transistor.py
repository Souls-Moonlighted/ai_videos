"""Scene 11 (95..105s): Layer 7/7 — The Transistor (1947)."""

from __future__ import annotations

import math

import cairo
from core.drawing import draw_arrow_head, draw_card, draw_glow_circle, round_rect
from core.easing import ease_in_out_cubic, ease_out_cubic, lerp, lerp_rgb, seg
from core.palette import (
    C_BG_DARK,
    C_CARD,
    C_CORAL,
    C_EMERALD,
    C_GOLD,
    C_INK,
    C_MUTED,
    C_STROKE,
    C_TEAL,
)
from core.text import draw_pill, draw_text


def draw_transistor(ctx: cairo.Context, lt: float, dur: float) -> None:
    a = ease_out_cubic(seg(lt, 0.1, 0.6))
    slide_u = ease_in_out_cubic(seg(lt, 5.1, 6.0))
    chip_a = ease_out_cubic(seg(lt, 5.95, 6.65))

    # Left: Bulky 1940s Vacuum Tube (fades out before transistor slides left)
    vt_a = a * (1.0 - ease_out_cubic(seg(lt, 4.9, 5.5)))
    if vt_a > 0.02:
        vx, vy = 350, 480
        draw_card(
            ctx,
            vx - 155,
            vy - 230,
            310,
            460,
            r=24,
            fill=C_CARD,
            stroke=C_CORAL,
            alpha=vt_a * 0.85,
            lw=2.0,
        )
        draw_text(
            ctx,
            "VACUUM TUBE (1940s)",
            vx,
            vy - 190,
            "Fira Code Bold 14",
            color=C_CORAL,
            alpha=vt_a,
            align="center",
            valign="center",
        )
        # Glass bulb
        round_rect(ctx, vx - 56, vy - 130, 112, 220, 56)
        ctx.set_source_rgba(C_CORAL[0], C_CORAL[1], C_CORAL[2], 0.12 * vt_a)
        ctx.fill_preserve()
        ctx.set_source_rgba(C_INK[0], C_INK[1], C_INK[2], 0.65 * vt_a)
        ctx.set_line_width(3.0)
        ctx.stroke()
        # Glowing orange filament inside
        ctx.set_source_rgba(C_CORAL[0], C_CORAL[1], C_CORAL[2], 0.9 * vt_a)
        ctx.set_line_width(4.0)
        ctx.move_to(vx - 16, vy + 70)
        ctx.line_to(vx - 16, vy - 50)
        ctx.line_to(vx, vy - 72)
        ctx.line_to(vx + 16, vy - 50)
        ctx.line_to(vx + 16, vy + 70)
        ctx.stroke()
        # Metal base & pins
        draw_card(
            ctx,
            vx - 62,
            vy + 82,
            124,
            52,
            r=8,
            fill=C_STROKE,
            stroke=C_MUTED,
            alpha=vt_a,
        )
        for p in [-36, -12, 12, 36]:
            ctx.set_source_rgba(C_MUTED[0], C_MUTED[1], C_MUTED[2], vt_a)
            ctx.set_line_width(5.0)
            ctx.move_to(vx + p, vy + 134)
            ctx.line_to(vx + p, vy + 166)
            ctx.stroke()
        draw_text(
            ctx,
            "Hot • Fragile • Bulky",
            vx,
            vy + 196,
            "Noto Sans Bold 15",
            color=C_MUTED,
            alpha=vt_a,
            align="center",
            valign="center",
        )

        # Cross-out slash at t=1.6
        xu = ease_out_cubic(seg(lt, 1.5, 2.0))
        if xu > 0.01:
            ctx.set_source_rgba(C_CORAL[0], C_CORAL[1], C_CORAL[2], xu * vt_a)
            ctx.set_line_width(7.0)
            ctx.set_line_cap(cairo.LINE_CAP_ROUND)
            ctx.move_to(vx - 95, vy - 120)
            ctx.line_to(lerp(vx - 95, vx + 95, xu), lerp(vy - 120, vy + 120, xu))
            ctx.stroke()

    # Center: 1947 Point-Contact Transistor (scales down smoothly during silicon zoom-out)
    tx = lerp(1100, 480, slide_u)
    ty = 480
    t_scale = lerp(1.0, 0.72, slide_u)
    is_on = (int((lt - 1.2) / 0.9) % 2 == 0) if lt >= 1.2 else False

    ctx.save()
    ctx.translate(tx, ty)
    ctx.scale(t_scale, t_scale)
    draw_card(
        ctx, -365, -245, 730, 490, r=28, fill=C_CARD, stroke=C_GOLD, alpha=a, lw=2.8
    )
    draw_text(
        ctx,
        "1947  •  POINT-CONTACT TRANSISTOR",
        0,
        -200,
        "Fira Code Bold 17",
        color=C_GOLD,
        alpha=a,
        align="center",
        valign="center",
    )

    # Germanium crystal slab
    draw_card(
        ctx,
        -230,
        48,
        460,
        88,
        r=14,
        fill=(0.14, 0.17, 0.22),
        stroke=C_TEAL,
        alpha=a,
        lw=2.6,
    )
    draw_text(
        ctx,
        "GERMANIUM CRYSTAL",
        0,
        92,
        "Fira Code SemiBold 16",
        color=C_TEAL,
        alpha=a,
        align="center",
        valign="center",
    )

    # Base contact bar under crystal
    draw_card(ctx, -180, 136, 360, 22, r=4, fill=C_GOLD, stroke=None, alpha=a)

    # Plastic triangle wedge with gold foil edge pointing down
    ctx.move_to(-115, -150)
    ctx.line_to(115, -150)
    ctx.line_to(0, 48)
    ctx.close_path()
    ctx.set_source_rgba(0.95, 0.78, 0.30, 0.16 * a)
    ctx.fill_preserve()
    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], a)
    ctx.set_line_width(6.0)
    ctx.stroke()

    # Emitter & Collector wires
    wire_col = C_EMERALD if is_on else C_MUTED
    ctx.set_source_rgba(wire_col[0], wire_col[1], wire_col[2], a)
    ctx.set_line_width(4.0)
    # Emitter (left)
    ctx.move_to(-295, -55)
    ctx.line_to(-120, -55)
    ctx.line_to(-20, 48)
    ctx.stroke()
    # Collector (right)
    ctx.move_to(295, -55)
    ctx.line_to(120, -55)
    ctx.line_to(20, 48)
    ctx.stroke()

    draw_text(
        ctx,
        "EMITTER",
        -265,
        -80,
        "Fira Code Bold 13",
        color=wire_col,
        alpha=a,
        align="center",
        valign="center",
    )
    draw_text(
        ctx,
        "COLLECTOR",
        265,
        -80,
        "Fira Code Bold 13",
        color=wire_col,
        alpha=a,
        align="center",
        valign="center",
    )

    # Flowing electron dots when ON
    if is_on:
        draw_glow_circle(ctx, 0, 48, 86, C_EMERALD, alpha=0.45)
        for k in range(7):
            eu = ((lt * 1.4) + k * 0.14) % 1.0
            ex = lerp(-240, 240, eu)
            ey = 72 if abs(ex) < 90 else lerp(48, -55, (abs(ex) - 90) / 150)
            ctx.arc(ex, ey, 6, 0, 2 * math.pi)
            ctx.set_source_rgba(C_EMERALD[0], C_EMERALD[1], C_EMERALD[2], 1.0)
            ctx.fill()

    # ON/OFF digital switch indicator
    sw_txt = "SWITCH: ON  (1)" if is_on else "SWITCH: OFF (0)"
    sw_col = C_EMERALD if is_on else C_MUTED
    draw_pill(
        ctx,
        0,
        198,
        sw_txt,
        font_desc="Fira Code Bold 16",
        text_color=C_BG_DARK,
        bg_color=sw_col,
        border_color=None,
        pad_x=28,
        pad_y=10,
        alpha=a,
    )
    ctx.restore()

    # Right: Modern Silicon Microchip Grid Reveal (after transistor slides cleanly left)
    if chip_a > 0.02:
        # Bridge arrow
        ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], chip_a)
        ctx.set_line_width(4.5)
        ctx.move_to(770, 480)
        ctx.line_to(905, 480)
        ctx.stroke()
        draw_arrow_head(ctx, 912, 480, 0, size=14, color=C_GOLD, alpha=chip_a)

        cx_m, cy_m = 1365, 480
        draw_card(
            ctx,
            cx_m - 375,
            cy_m - 250,
            750,
            500,
            r=28,
            fill=C_CARD,
            stroke=C_TEAL,
            alpha=chip_a,
            lw=2.6,
        )
        draw_text(
            ctx,
            "TODAY  •  BILLIONS OF TRANSISTORS",
            cx_m,
            cy_m - 216,
            "Fira Code Bold 17",
            color=C_TEAL,
            alpha=chip_a,
            align="center",
            valign="center",
        )

        # Chip die body with pins
        die_x, die_y, die_s = cx_m - 155, cy_m - 165, 310
        for p in range(9):
            off = 27 + p * 32
            ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], chip_a * 0.85)
            ctx.set_line_width(5)
            ctx.move_to(die_x - 22, die_y + off)
            ctx.line_to(die_x, die_y + off)
            ctx.stroke()
            ctx.move_to(die_x + die_s, die_y + off)
            ctx.line_to(die_x + die_s + 22, die_y + off)
            ctx.stroke()
            ctx.move_to(die_x + off, die_y - 22)
            ctx.line_to(die_x + off, die_y)
            ctx.stroke()
            ctx.move_to(die_x + off, die_y + die_s)
            ctx.line_to(die_x + off, die_y + die_s + 22)
            ctx.stroke()

        draw_card(
            ctx,
            die_x,
            die_y,
            die_s,
            die_s,
            r=22,
            fill=C_BG_DARK,
            stroke=C_GOLD,
            alpha=chip_a,
            lw=3.0,
        )
        # Pulsing grid of miniature transistor gates
        cols = 10
        g_pad = 24
        g_cell = (die_s - g_pad * 2) / cols
        for r in range(cols):
            for c in range(cols):
                pulse = 0.5 + 0.5 * math.sin(lt * 5.0 + r * 0.7 + c * 0.9)
                gc = lerp_rgb(C_TEAL, C_GOLD, pulse)
                rx = die_x + g_pad + c * g_cell + 3
                ry = die_y + g_pad + r * g_cell + 3
                round_rect(ctx, rx, ry, g_cell - 6, g_cell - 6, 4)
                ctx.set_source_rgba(gc[0], gc[1], gc[2], (0.35 + 0.65 * pulse) * chip_a)
                ctx.fill()

        draw_text(
            ctx,
            "1947 → 100,000,000,000+ gates on a single chip",
            cx_m,
            cy_m + 206,
            "Noto Sans Bold 16",
            color=C_INK,
            alpha=chip_a,
            align="center",
            valign="center",
        )
