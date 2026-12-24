"""Scene 9 (75..85s): Layer 5/7 — Error-Correcting Codes / Hamming(7,4)."""

from __future__ import annotations

import math

import cairo
from core.drawing import draw_card, draw_glow_circle
from core.easing import ease_out_back, ease_out_cubic, lerp, lerp_rgb, seg
from core.palette import (
    C_BG_DARK,
    C_CARD,
    C_CORAL,
    C_EMERALD,
    C_GOLD,
    C_INDIGO,
    C_INK,
    C_MUTED,
    C_STROKE,
    C_TEAL,
)
from core.text import draw_pill, draw_text


def draw_hamming(ctx: cairo.Context, lt: float, dur: float) -> None:
    cx, cy = 780, 495
    rad = 186
    d = 112
    # 3 overlapping parity circle centers
    c_p1 = (cx - d * 0.88, cy - d * 0.52)  # Top-Left (Teal)
    c_p2 = (cx + d * 0.88, cy - d * 0.52)  # Top-Right (Gold)
    c_p3 = (cx, cy + d * 0.94)  # Bottom (Lavender)

    # Error timeline
    is_corrupted = 3.0 <= lt < 6.5
    parity_alert = 4.6 <= lt < 6.5
    is_repaired = lt >= 6.5

    enter = ease_out_back(seg(lt, 0.15, 0.9))
    a = ease_out_cubic(seg(lt, 0.1, 0.6))

    # Draw 3 Venn circles
    circles = [
        (c_p1, C_TEAL, "P1", (c_p1[0] - 135, c_p1[1] - 135), parity_alert),
        (c_p2, C_GOLD, "P2", (c_p2[0] + 135, c_p2[1] - 135), parity_alert),
        (c_p3, C_INDIGO, "P3", (c_p3[0], c_p3[1] + 216), False),
    ]
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(lerp(0.84, 1.0, enter), lerp(0.84, 1.0, enter))
    ctx.translate(-cx, -cy)

    for (ox, oy), base_col, name, lpos, alert in circles:
        pulse = 0.5 + 0.5 * math.sin(lt * 9.0) if alert else 0.0
        col = lerp_rgb(base_col, C_CORAL, 0.85 * pulse if alert else 0.0)
        fill_a = (0.14 + 0.14 * pulse) if alert else 0.10
        ctx.new_path()
        ctx.arc(ox, oy, rad, 0, 2 * math.pi)
        ctx.set_source_rgba(col[0], col[1], col[2], fill_a * a)
        ctx.fill_preserve()
        ctx.set_source_rgba(col[0], col[1], col[2], (0.95 if alert else 0.72) * a)
        ctx.set_line_width(5.0 if alert else 3.2)
        ctx.stroke()
        tag = f"{name}: FAIL" if alert else f"{name}: EVEN"
        draw_pill(
            ctx,
            lpos[0],
            lpos[1],
            tag,
            font_desc="Fira Code Bold 14",
            text_color=C_BG_DARK if alert else col,
            bg_color=C_CORAL if alert else C_CARD,
            border_color=C_CORAL if alert else col,
            pad_x=16,
            pad_y=6,
            alpha=a,
        )

    # 7 Hamming(7,4) bits inside regions
    # Target flipped bit is d1 (inside P1 ∩ P2, outside P3)
    target_val = "0" if is_corrupted else "1"
    target_col = C_CORAL if is_corrupted else (C_EMERALD if is_repaired else C_INK)
    nodes = [
        ("P1", (c_p1[0] - 96, c_p1[1] - 32), "1", C_TEAL, False),
        ("P2", (c_p2[0] + 96, c_p2[1] - 32), "0", C_GOLD, False),
        ("P3", (c_p3[0], c_p3[1] + 96), "1", C_INDIGO, False),
        ("d1", (cx, cy - 102), target_val, target_col, True),  # P1 ∩ P2
        ("d2", (cx - 98, cy + 46), "0", C_INK, False),  # P1 ∩ P3
        ("d3", (cx + 98, cy + 46), "1", C_INK, False),  # P2 ∩ P3
        ("d4", (cx, cy + 14), "0", C_INK, False),  # Center
    ]

    for lbl, (nx, ny), val, col, is_target in nodes:
        r_node = 34 if is_target else 30
        if is_target and (is_corrupted or is_repaired):
            draw_glow_circle(ctx, nx, ny, 62, col, alpha=0.45)
        ctx.new_path()
        ctx.arc(nx, ny, r_node, 0, 2 * math.pi)
        ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], a)
        ctx.fill_preserve()
        ctx.set_source_rgba(col[0], col[1], col[2], a)
        ctx.set_line_width(4.0 if is_target else 2.5)
        ctx.stroke()
        draw_text(
            ctx,
            val,
            nx,
            ny - 2,
            "Fira Code Bold 28",
            color=col,
            alpha=a,
            align="center",
            valign="center",
        )
        lbl_y = ny - r_node - 14 if lbl == "d1" else ny + r_node + 15
        draw_text(
            ctx,
            lbl,
            nx,
            lbl_y,
            "Fira Code SemiBold 12",
            color=C_MUTED,
            alpha=a,
            align="center",
            valign="center",
        )

    # Lightning bolt zap at t = 2.95..3.55
    if 2.90 <= lt <= 3.65:
        za = 1.0 - seg(lt, 3.30, 3.65)
        zx, zy = cx, cy - 82
        ctx.save()
        ctx.move_to(zx + 46, zy - 120)
        ctx.line_to(zx - 12, zy - 56)
        ctx.line_to(zx + 14, zy - 52)
        ctx.line_to(zx - 22, zy + 4)
        ctx.line_to(zx + 28, zy - 62)
        ctx.line_to(zx + 2, zy - 66)
        ctx.close_path()
        ctx.set_source_rgba(C_CORAL[0], C_CORAL[1], C_CORAL[2], za)
        ctx.fill()
        ctx.restore()

    # Repair scanner sweep ring at t = 6.3..7.2
    if 6.25 <= lt <= 7.25:
        ru = seg(lt, 6.25, 7.25)
        ctx.new_path()
        ctx.set_source_rgba(C_EMERALD[0], C_EMERALD[1], C_EMERALD[2], 1.0 - ru)
        ctx.set_line_width(4.5 * (1.0 - ru) + 1.0)
        ctx.arc(cx, cy - 102, lerp(28, 130, ease_out_cubic(ru)), 0, 2 * math.pi)
        ctx.stroke()

    ctx.restore()

    # Right-side diagnostic status panel
    px, py, pw, ph = 1235, 240, 520, 490
    draw_card(ctx, px, py, pw, ph, r=24, fill=C_CARD, stroke=C_STROKE, alpha=a, lw=2.2)
    draw_text(
        ctx,
        "HAMMING(7,4) DIAGNOSTIC",
        px + pw / 2,
        py + 44,
        "Fira Code Bold 17",
        color=C_GOLD,
        alpha=a,
        align="center",
        valign="center",
    )

    rows = [
        ("0.0s", "Transmitting 7-bit codeword", C_TEAL, 0.2),
        ("3.0s", "Noise flips bit d1:  1 → 0", C_CORAL, 2.95),
        ("4.6s", "P1 & P2 fail → intersect = d1", C_GOLD, 4.6),
        ("6.5s", "Bit d1 healed:  0 → 1  ✓", C_EMERALD, 6.45),
    ]
    for i, (ts, msg, col, t_show) in enumerate(rows):
        ru = ease_out_cubic(seg(lt, t_show, t_show + 0.4))
        ry = py + 115 + i * 74
        draw_card(
            ctx,
            px + 34,
            ry - 26,
            pw - 68,
            56,
            r=14,
            fill=C_BG_DARK,
            stroke=col,
            alpha=a * (0.25 + 0.75 * ru),
            lw=2.0 if ru > 0.2 else 1.0,
        )
        draw_text(
            ctx,
            ts,
            px + 56,
            ry + 2,
            "Fira Code SemiBold 14",
            color=col,
            alpha=a * (0.25 + 0.75 * ru),
            align="left",
            valign="center",
        )
        draw_text(
            ctx,
            msg,
            px + 118,
            ry + 2,
            "Noto Sans Bold 16",
            color=C_INK,
            alpha=a * (0.25 + 0.75 * ru),
            align="left",
            valign="center",
        )

    # Status badge bottom
    if is_repaired:
        s_txt, s_col = "STATUS: DATA REPAIRED ✓", C_EMERALD
    elif is_corrupted:
        s_txt, s_col = "STATUS: ERROR DETECTED !", C_CORAL
    else:
        s_txt, s_col = "STATUS: PARITY VALID", C_TEAL
    draw_pill(
        ctx,
        px + pw / 2,
        py + ph - 52,
        s_txt,
        font_desc="Fira Code Bold 16",
        text_color=C_BG_DARK,
        bg_color=s_col,
        border_color=None,
        pad_x=28,
        pad_y=12,
        alpha=a,
    )
