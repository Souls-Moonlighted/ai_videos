"""Scene 10 (85..95s): Layer 6/7 — Convolutional Neural Networks (LeNet)."""

from __future__ import annotations

import math

import cairo
from core.drawing import draw_card, draw_glow_circle, round_rect
from core.easing import clamp01, ease_out_cubic, lerp, seg
from core.palette import (
    C_BG_DARK,
    C_CARD,
    C_GOLD,
    C_INDIGO,
    C_INK,
    C_MUTED,
    C_SKY,
    C_STROKE,
    C_TEAL,
)
from core.text import draw_text

DIGIT_7: tuple[tuple[int, ...], ...] = (
    (0, 1, 1, 1, 1, 1, 0),
    (0, 0, 0, 0, 1, 1, 0),
    (0, 0, 0, 1, 1, 0, 0),
    (0, 0, 1, 1, 0, 0, 0),
    (0, 0, 1, 0, 0, 0, 0),
    (0, 1, 1, 0, 0, 0, 0),
    (0, 1, 0, 0, 0, 0, 0),
)


def draw_cnn(ctx: cairo.Context, lt: float, dur: float) -> None:
    a = ease_out_cubic(seg(lt, 0.1, 0.6))

    # Left: 7x7 Pixel Input Grid ("7")
    gx, gy = 175, 255
    cell = 54
    grid_w = 7 * cell
    draw_card(
        ctx,
        gx - 24,
        gy - 58,
        grid_w + 48,
        grid_w + 92,
        r=22,
        fill=C_CARD,
        stroke=C_STROKE,
        alpha=a,
        lw=2.2,
    )
    draw_text(
        ctx,
        "INPUT IMAGE (7×7)",
        gx + grid_w / 2,
        gy - 26,
        "Fira Code Bold 15",
        color=C_INDIGO,
        alpha=a,
        align="center",
        valign="center",
    )

    for r in range(7):
        for c in range(7):
            val = DIGIT_7[r][c]
            cx_c = gx + c * cell
            cy_c = gy + r * cell
            fill = C_INK if val else C_BG_DARK
            draw_card(
                ctx,
                cx_c + 2,
                cy_c + 2,
                cell - 4,
                cell - 4,
                r=7,
                fill=fill,
                stroke=C_STROKE,
                alpha=a * (0.95 if val else 0.7),
                lw=1.0,
            )

    # Sliding 3x3 Convolution Kernel Box
    scan_u = clamp01(seg(lt, 0.6, 5.2))
    pos_idx = int(scan_u * 24.999)
    kr = pos_idx // 5
    kc = pos_idx % 5
    if lt < 5.6:
        kx = gx + kc * cell
        ky = gy + kr * cell
        ctx.save()
        round_rect(ctx, kx - 2, ky - 2, 3 * cell + 4, 3 * cell + 4, 10)
        ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], 0.18)
        ctx.fill_preserve()
        ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], 1.0)
        ctx.set_line_width(4.0)
        ctx.stroke()
        ctx.restore()
    draw_text(
        ctx,
        "3×3 KERNEL SCAN",
        gx + grid_w / 2,
        gy + grid_w + 18,
        "Fira Code SemiBold 13",
        color=C_GOLD,
        alpha=a,
        align="center",
        valign="center",
    )

    # Middle: Stacked Feature Maps & Dense Neural Layers
    layers = [
        (725, [(0, -120), (0, -40), (0, 40), (0, 120)], C_TEAL, "CONV"),
        (960, [(0, -145), (0, -72), (0, 0), (0, 72), (0, 145)], C_INDIGO, "POOL"),
        (1195, [(0, -110), (0, -37), (0, 37), (0, 110)], C_SKY, "DENSE"),
    ]
    base_y = 485

    # Connector beam from input grid to CONV layer
    ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], 0.55 * a)
    ctx.set_line_width(2.2)
    for _, off_y in layers[0][1]:
        ctx.move_to(gx + grid_w + 8, base_y + off_y * 0.45)
        ctx.line_to(layers[0][0] - 24, base_y + off_y)
        ctx.stroke()

    # Draw weighted edges between neural layers + traveling signal pulses
    pulse_phase = (lt * 1.1) % 1.0
    for li in range(len(layers) - 1):
        lx0, pts0, c0, _ = layers[li]
        lx1, pts1, c1, _ = layers[li + 1]
        for i0, (_, y0) in enumerate(pts0):
            for i1, (_, y1) in enumerate(pts1):
                ctx.set_source_rgba(C_STROKE[0], C_STROKE[1], C_STROKE[2], 0.65 * a)
                ctx.set_line_width(1.6)
                ctx.move_to(lx0 + 20, base_y + y0)
                ctx.line_to(lx1 - 20, base_y + y1)
                ctx.stroke()
                if (i0 + i1) % 3 == 0 and lt >= 1.2:
                    t_p = (pulse_phase + i0 * 0.17 + li * 0.31) % 1.0
                    px = lerp(lx0 + 20, lx1 - 20, t_p)
                    py = lerp(base_y + y0, base_y + y1, t_p)
                    ctx.arc(px, py, 4.2, 0, 2 * math.pi)
                    ctx.set_source_rgba(c0[0], c0[1], c0[2], 0.9)
                    ctx.fill()

    # Draw layer nodes
    for lx, pts, col, name in layers:
        draw_text(
            ctx,
            name,
            lx,
            260,
            "Fira Code Bold 14",
            color=col,
            alpha=a,
            align="center",
            valign="center",
        )
        for idx, (_, oy) in enumerate(pts):
            ny = base_y + oy
            act = 0.55 + 0.45 * math.sin(lt * 4.5 + idx * 1.3 + lx * 0.01)
            draw_glow_circle(ctx, lx, ny, 34, col, alpha=0.22 * act * a)
            ctx.new_path()
            ctx.arc(lx, ny, 21, 0, 2 * math.pi)
            ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], a)
            ctx.fill_preserve()
            ctx.set_source_rgba(col[0], col[1], col[2], a)
            ctx.set_line_width(3.2)
            ctx.stroke()
            ctx.new_path()
            ctx.arc(lx, ny, 8 * act + 3, 0, 2 * math.pi)
            ctx.set_source_rgba(col[0], col[1], col[2], 0.85 * a)
            ctx.fill()

    # Right: Output Classification Bars (0..9)
    ox, oy, ow, oh = 1365, 200, 390, 585
    draw_card(ctx, ox, oy, ow, oh, r=22, fill=C_CARD, stroke=C_STROKE, alpha=a, lw=2.2)
    draw_text(
        ctx,
        "PREDICTION",
        ox + ow / 2,
        oy + 38,
        "Fira Code Bold 15",
        color=C_GOLD,
        alpha=a,
        align="center",
        valign="center",
    )

    conf_u = ease_out_cubic(seg(lt, 4.6, 6.2))
    probs = [0.001, 0.002, 0.001, 0.001, 0.000, 0.000, 0.000, 0.994, 0.001, 0.000]
    for d in range(10):
        ry = oy + 76 + d * 48
        is_win = d == 7
        target_p = probs[d]
        cur_p = (
            target_p * conf_u
            if is_win
            else lerp(0.08 + 0.06 * ((d * 3) % 5) / 5.0, target_p, conf_u)
            * seg(lt, 0.8, 1.5)
        )
        draw_text(
            ctx,
            str(d),
            ox + 38,
            ry + 14,
            "Fira Code Bold 19",
            color=C_GOLD if (is_win and conf_u > 0.3) else C_MUTED,
            alpha=a,
            align="center",
            valign="center",
        )
        # Track
        bar_x, bar_max_w = ox + 66, 224
        round_rect(ctx, bar_x, ry + 4, bar_max_w, 22, 8)
        ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], a)
        ctx.fill()
        # Fill
        fw = max(6.0, bar_max_w * cur_p)
        round_rect(ctx, bar_x, ry + 4, fw, 22, 8)
        col = C_GOLD if (is_win and conf_u > 0.3) else C_INDIGO
        ctx.set_source_rgba(col[0], col[1], col[2], a)
        ctx.fill()
        # Percentage label
        if is_win and conf_u > 0.35:
            draw_text(
                ctx,
                f"{cur_p * 100:.1f}%",
                ox + 334,
                ry + 14,
                "Fira Code Bold 16",
                color=C_GOLD,
                alpha=a,
                align="center",
                valign="center",
            )
        else:
            draw_text(
                ctx,
                f"{cur_p * 100:.0f}%",
                ox + 334,
                ry + 14,
                "Fira Code SemiBold 13",
                color=C_MUTED,
                alpha=a * 0.7,
                align="center",
                valign="center",
            )
