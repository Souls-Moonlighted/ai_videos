"""Scene 3 (18..27s): Intro 2/3 — The Secret Culture (700-Foot Corridor)."""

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
    C_INDIGO,
    C_INK,
    C_MUTED,
    C_SKY,
    C_STROKE,
    C_TEAL,
    RGB,
)
from core.text import draw_pill, draw_text, measure_text


def _draw_lab_motif(
    ctx: cairo.Context,
    kind: str,
    rx: float,
    ry: float,
    rw: float,
    rh: float,
    col: RGB,
    alpha: float,
) -> None:
    """Minimalist architectural furniture / equipment sketch inside each lab room."""
    if alpha <= 0.01:
        return
    ctx.save()
    ctx.set_source_rgba(col[0], col[1], col[2], alpha * 0.35)
    ctx.set_line_width(1.6)
    cx = rx + rw - 52
    cy = ry + rh / 2.0
    if kind == "wave":
        ctx.new_path()
        for k in range(25):
            u = k / 24.0
            px = cx - 32 + u * 64
            py = cy + math.sin(u * math.pi * 2.5) * 14
            if k == 0:
                ctx.move_to(px, py)
            else:
                ctx.line_to(px, py)
        ctx.stroke()
    elif kind == "grid":
        for gx in (-22, -7, 8, 23):
            ctx.new_path()
            ctx.move_to(cx + gx, cy - 16)
            ctx.line_to(cx + gx, cy + 16)
            ctx.stroke()
        for gy in (-16, 0, 16):
            ctx.new_path()
            ctx.move_to(cx - 22, cy + gy)
            ctx.line_to(cx + 23, cy + gy)
            ctx.stroke()
    elif kind == "rack":
        for k in range(3):
            round_rect(ctx, cx - 26 + k * 20, cy - 16, 14, 32, 3)
            ctx.stroke()
    elif kind == "lattice":
        pts = [(cx - 20, cy), (cx, cy - 16), (cx + 20, cy), (cx, cy + 16)]
        ctx.new_path()
        ctx.move_to(*pts[0])
        for p in pts[1:]:
            ctx.line_to(*p)
        ctx.close_path()
        ctx.stroke()
        for px, py in pts:
            ctx.new_path()
            ctx.arc(px, py, 3.2, 0, 2 * math.pi)
            ctx.fill()
    ctx.restore()


def draw_intro_culture(ctx: cairo.Context, lt: float, dur: float) -> None:
    cx = W / 2.0

    # ── 1. Upper Label & Discipline Legend Strip (y = 152..204) ───────────────
    hdr_a = ease_out_cubic(seg(lt, 0.15, 0.65))
    draw_text(
        ctx,
        "ARCHITECTURAL FLOORPLAN  •  THE 700-FOOT HALLWAY",
        168,
        178,
        "Fira Code SemiBold 14",
        color=C_TEAL,
        alpha=hdr_a * 0.95,
        align="left",
        valign="center",
    )

    disciplines = [
        ("Physics", C_GOLD),
        ("Math", C_SKY),
        ("Systems", C_TEAL),
        ("Materials", C_INDIGO),
    ]
    # Measure legend items to right-align cleanly at x = 1752
    leg_widths = []
    for name, _ in disciplines:
        tw, _ = measure_text(ctx, name, "Noto Sans Bold 15")
        leg_widths.append(22 + tw)
    leg_gap = 28.0
    total_leg_w = sum(leg_widths) + leg_gap * (len(disciplines) - 1)
    lx = 1752.0 - total_leg_w
    for (name, col), lw_item in zip(disciplines, leg_widths):
        ctx.new_path()
        ctx.arc(lx + 7, 178, 6.5, 0, 2 * math.pi)
        ctx.set_source_rgba(col[0], col[1], col[2], hdr_a)
        ctx.fill()
        draw_text(
            ctx,
            name,
            lx + 20,
            178,
            "Noto Sans Bold 15",
            color=C_INK,
            alpha=hdr_a * 0.92,
            align="left",
            valign="center",
        )
        lx += lw_item + leg_gap

    # ── 2. Center Floorplan Card (x = 160..1760, y = 212..692) ────────────────
    fx, fy, fw, fh = 160.0, 212.0, 1600.0, 480.0
    fp_a = ease_out_cubic(seg(lt, 0.20, 0.85))
    draw_card(
        ctx, fx, fy, fw, fh, r=24, fill=C_BLUEPRINT, stroke=C_STROKE, alpha=fp_a, lw=2.2
    )

    # Central corridor geometry
    cor_x0, cor_x1 = 196.0, 1724.0
    cor_y0, cor_y1 = 360.0, 540.0
    cor_mid = (cor_y0 + cor_y1) / 2.0  # 450.0

    # Subtle corridor floor fill + tiling lines
    ctx.save()
    round_rect(ctx, cor_x0, cor_y0, cor_x1 - cor_x0, cor_y1 - cor_y0, 10)
    ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], fp_a * 0.055)
    ctx.fill()

    # Corridor center dashed architectural axis
    ctx.set_dash([10, 12])
    ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], fp_a * 0.22)
    ctx.set_line_width(1.4)
    ctx.new_path()
    ctx.move_to(cor_x0 + 18, cor_mid)
    ctx.line_to(cor_x1 - 18, cor_mid)
    ctx.stroke()
    ctx.restore()

    # 8 Labs (4 top, 4 bottom) with architectural open doors
    room_w = 350.0
    room_h = 114.0
    room_gap = 40.0
    row_x0 = 200.0  # 4*350 + 3*40 = 1520 -> x = 200..1720

    top_labs = [
        ("PHYSICS LAB", "Quantum & Solid State", C_GOLD, "wave"),
        ("MATHEMATICS", "Info Theory & Coding", C_SKY, "grid"),
        ("SYSTEMS LAB", "UNIX & Compilers", C_TEAL, "rack"),
        ("MATERIALS LAB", "Semiconductors", C_INDIGO, "lattice"),
    ]
    bot_labs = [
        ("SIGNAL & ACOUSTICS", "Speech & Waves", C_SKY, "wave"),
        ("TRANSISTOR LAB", "Device Physics", C_GOLD, "lattice"),
        ("OPTICS & LASERS", "Photonics", C_INDIGO, "grid"),
        ("COMPUTING LAB", "AI & Architecture", C_TEAL, "rack"),
    ]

    door_open_u = ease_out_cubic(seg(lt, 0.80, 1.55))

    def draw_lab_row(labs, is_top: bool) -> None:
        ry = 240.0 if is_top else 546.0
        for i, (title, sub, col, motif) in enumerate(labs):
            la = ease_out_cubic(seg(lt, 0.35 + i * 0.12, 0.85 + i * 0.12))
            if la <= 0.01:
                continue
            rx = row_x0 + i * (room_w + room_gap)
            # Room box
            draw_card(
                ctx,
                rx,
                ry,
                room_w,
                room_h,
                r=12,
                fill=C_CARD,
                stroke=None,
                alpha=la * 0.92,
            )
            # Room outer perimeter walls leaving an open doorway gap on the corridor-facing edge
            door_w = 34.0
            door_x = (
                rx + 216.0
            )  # placed in clean open bay between text (left) and motif (right)
            ctx.set_source_rgba(col[0], col[1], col[2], la * 0.72)
            ctx.set_line_width(2.2)
            if is_top:
                # Left wall, top wall, right wall, and partial bottom wall around doorway
                ctx.new_path()
                ctx.move_to(door_x, ry + room_h)
                ctx.line_to(rx, ry + room_h)
                ctx.line_to(rx, ry)
                ctx.line_to(rx + room_w, ry)
                ctx.line_to(rx + room_w, ry + room_h)
                ctx.line_to(door_x + door_w, ry + room_h)
                ctx.stroke()
            else:
                ctx.new_path()
                ctx.move_to(door_x, ry)
                ctx.line_to(rx, ry)
                ctx.line_to(rx, ry + room_h)
                ctx.line_to(rx + room_w, ry + room_h)
                ctx.line_to(rx + room_w, ry)
                ctx.line_to(door_x + door_w, ry)
                ctx.stroke()

            # Architectural swinging open door leaf + dashed quarter-circle arc
            hinge_x = door_x
            hinge_y = ry + room_h if is_top else ry
            swing_ang = lerp(0.0, 1.25, door_open_u)  # ~72 degrees open
            if is_top:
                leaf_x = hinge_x + math.cos(-swing_ang) * door_w
                leaf_y = hinge_y + math.sin(-swing_ang) * door_w
            else:
                leaf_x = hinge_x + math.cos(swing_ang) * door_w
                leaf_y = hinge_y + math.sin(swing_ang) * door_w

            # Door swing arc
            ctx.save()
            ctx.set_dash([4, 4])
            ctx.set_source_rgba(col[0], col[1], col[2], la * 0.45 * door_open_u)
            ctx.set_line_width(1.4)
            ctx.new_path()
            if is_top:
                ctx.arc(hinge_x, hinge_y, door_w, -swing_ang, 0.0)
            else:
                ctx.arc(hinge_x, hinge_y, door_w, 0.0, swing_ang)
            ctx.stroke()
            ctx.restore()

            # Door leaf line
            ctx.set_source_rgba(col[0], col[1], col[2], la * 0.95)
            ctx.set_line_width(3.0)
            ctx.new_path()
            ctx.move_to(hinge_x, hinge_y)
            ctx.line_to(leaf_x, leaf_y)
            ctx.stroke()

            # Room label & subtle equipment motif (ample separation from open door bay)
            _draw_lab_motif(ctx, motif, rx, ry, room_w, room_h, col, la)
            lbl_y1 = ry + (34 if is_top else 46)
            lbl_y2 = ry + (62 if is_top else 74)
            draw_text(
                ctx,
                title,
                rx + 20,
                lbl_y1,
                "Fira Code SemiBold 13",
                color=col,
                alpha=la,
                align="left",
                valign="center",
            )
            draw_text(
                ctx,
                sub,
                rx + 20,
                lbl_y2,
                "Noto Sans 13",
                color=C_MUTED,
                alpha=la * 0.9,
                align="left",
                valign="center",
            )

    draw_lab_row(top_labs, is_top=True)
    draw_lab_row(bot_labs, is_top=False)

    # Architectural 700-foot dimension ruler along bottom margin of floorplan card (y = 674)
    dim_a = ease_out_cubic(seg(lt, 1.0, 1.7))
    if dim_a > 0.01:
        dy = 674.0
        ctx.set_source_rgba(C_TEAL[0], C_TEAL[1], C_TEAL[2], dim_a * 0.65)
        ctx.set_line_width(1.5)
        ctx.new_path()
        ctx.move_to(200.0, dy)
        ctx.line_to(785.0, dy)
        ctx.stroke()
        ctx.new_path()
        ctx.move_to(1135.0, dy)
        ctx.line_to(1720.0, dy)
        ctx.stroke()
        draw_arrow_head(
            ctx, 200.0, dy, math.pi, size=8, color=C_TEAL, alpha=dim_a * 0.8
        )
        draw_arrow_head(ctx, 1720.0, dy, 0.0, size=8, color=C_TEAL, alpha=dim_a * 0.8)
        draw_text(
            ctx,
            "700-FOOT OPEN RESEARCH CORRIDOR",
            cx,
            dy,
            "Fira Code SemiBold 13",
            color=C_TEAL,
            alpha=dim_a * 0.92,
            align="center",
            valign="center",
        )

    # ── 3. Animated Researchers & Collision Constellation inside Corridor ─────
    # 4 collision hubs along the corridor (synced with audio plucks at lt = 2.4, 4.0, 5.6, 7.0)
    hubs = [
        (465.0, 444.0, "Information Theory", C_SKY, 2.35, -42.0),
        (805.0, 460.0, "The Transistor", C_GOLD, 3.30, 42.0),
        (1145.0, 440.0, "UNIX & Systems", C_TEAL, 4.05, -42.0),
        (1475.0, 456.0, "Lasers & Silicon", C_INDIGO, 4.85, 42.0),
    ]

    # 8 researchers emerging from their open doors (door center = rx + 233) toward the 4 collision hubs
    # Each entry: (start_x, start_y, door_x, door_y, target_x, target_y, color, t_start, t_arrive)
    researchers = [
        # Hub 0 (Physics top-0 + Signal/Math bot-0, door x = 200 + 233 = 433)
        (433.0, 324.0, 433.0, 368.0, 444.0, 436.0, C_GOLD, 1.35, 2.35),
        (433.0, 576.0, 433.0, 532.0, 486.0, 454.0, C_SKY, 1.45, 2.35),
        # Hub 1 (Math top-1 + Transistor/Physics bot-1, door x = 590 + 233 = 823)
        (823.0, 324.0, 823.0, 368.0, 784.0, 448.0, C_SKY, 2.15, 3.30),
        (823.0, 576.0, 823.0, 532.0, 826.0, 470.0, C_GOLD, 2.25, 3.30),
        # Hub 2 (Systems top-2 + Optics/Materials bot-2, door x = 980 + 233 = 1213)
        (1213.0, 324.0, 1213.0, 368.0, 1124.0, 430.0, C_TEAL, 2.95, 4.05),
        (1213.0, 576.0, 1213.0, 532.0, 1166.0, 452.0, C_INDIGO, 3.05, 4.05),
        # Hub 3 (Materials top-3 + Computing/Systems bot-3, door x = 1370 + 233 = 1603)
        (1603.0, 324.0, 1603.0, 368.0, 1496.0, 444.0, C_INDIGO, 3.70, 4.85),
        (1603.0, 576.0, 1603.0, 532.0, 1454.0, 466.0, C_TEAL, 3.80, 4.85),
    ]

    # Connected constellation lines between ignited hubs
    constellation_edges = [
        (0, 1, 3.45),
        (1, 2, 4.20),
        (2, 3, 4.95),
    ]
    for i0, i1, t_edge in constellation_edges:
        eu = ease_in_out_cubic(seg(lt, t_edge, t_edge + 0.55))
        if eu <= 0.01:
            continue
        x0, y0, _, col0, _, _ = hubs[i0]
        x1, y1, _, col1, _, _ = hubs[i1]
        xe = lerp(x0, x1, eu)
        ye = lerp(y0, y1, eu)
        # Soft luminous beam
        grad = cairo.LinearGradient(x0, y0, x1, y1)
        grad.add_color_stop_rgba(0, col0[0], col0[1], col0[2], 0.85)
        grad.add_color_stop_rgba(1, col1[0], col1[1], col1[2], 0.85)
        ctx.set_source(grad)
        ctx.set_line_width(3.0)
        ctx.new_path()
        ctx.move_to(x0, y0)
        ctx.line_to(xe, ye)
        ctx.stroke()

        # Traveling light packet along completed edge
        if eu > 0.95:
            pkt_u = ((lt - t_edge) * 0.65) % 1.0
            px = lerp(x0, x1, pkt_u)
            py = lerp(y0, y1, pkt_u)
            draw_glow_circle(ctx, px, py, 14, C_INK, alpha=0.45)
            ctx.new_path()
            ctx.arc(px, py, 3.5, 0, 2 * math.pi)
            ctx.set_source_rgba(C_INK[0], C_INK[1], C_INK[2], 0.95)
            ctx.fill()

    # Draw researcher dashed paths & animated dots
    for idx, (sx, sy, dx, dy, tx, ty, col, t0, t1) in enumerate(researchers):
        ra = ease_out_cubic(seg(lt, t0 - 0.15, t0 + 0.25))
        if ra <= 0.01:
            continue
        u = ease_in_out_cubic(seg(lt, t0, t1))
        # Path from inside lab through open doorway to collision hub
        if u < 0.35:
            su = u / 0.35
            px = lerp(sx, dx, su)
            py = lerp(sy, dy, su)
        else:
            su = (u - 0.35) / 0.65
            px = lerp(dx, tx, su)
            py = lerp(dy, ty, su)

        # Gentle living orbit drift once arrived at the hub
        if lt > t1:
            drift = lt - t1
            phase = idx * 1.15
            px += math.cos(drift * 2.1 + phase) * 4.0
            py += math.sin(drift * 2.1 + phase) * 3.0

        # Subtle dashed trail from doorway to researcher
        if u > 0.35:
            ctx.save()
            ctx.set_dash([5, 6])
            ctx.set_source_rgba(col[0], col[1], col[2], ra * 0.38)
            ctx.set_line_width(1.6)
            ctx.new_path()
            ctx.move_to(dx, dy)
            ctx.line_to(px, py)
            ctx.stroke()
            ctx.restore()

        # Researcher dot with soft halo
        draw_glow_circle(ctx, px, py, 18, col, alpha=0.32 * ra)
        ctx.new_path()
        ctx.arc(px, py, 8.0, 0, 2 * math.pi)
        ctx.set_source_rgba(col[0], col[1], col[2], ra)
        ctx.fill()
        ctx.new_path()
        ctx.arc(px, py, 3.2, 0, 2 * math.pi)
        ctx.set_source_rgba(C_INK[0], C_INK[1], C_INK[2], ra * 0.92)
        ctx.fill()

    # Draw the 4 glowing collision hubs + idea labels
    for hx, hy, label, col, t_hit, lbl_dy in hubs:
        if lt < t_hit - 0.05:
            continue
        hu = ease_out_back(seg(lt, t_hit, t_hit + 0.48))
        ha = ease_out_cubic(seg(lt, t_hit, t_hit + 0.30))

        # Expanding spark ripple on collision + periodic gentle ping
        rp = seg(lt, t_hit, t_hit + 0.85)
        if rp < 1.0:
            rr = lerp(10.0, 56.0, ease_out_cubic(rp))
            ctx.set_source_rgba(col[0], col[1], col[2], (1.0 - rp) * 0.85)
            ctx.set_line_width(2.5)
            ctx.new_path()
            ctx.arc(hx, hy, rr, 0, 2 * math.pi)
            ctx.stroke()

        # Steady pulsing glow
        pulse = 0.5 + 0.5 * math.sin((lt - t_hit) * 3.4)
        draw_glow_circle(ctx, hx, hy, 34 + pulse * 8, col, alpha=0.35 * ha)

        # Crisp diamond / star collision node
        r_node = 11.5 * lerp(0.5, 1.0, hu)
        ctx.save()
        ctx.translate(hx, hy)
        ctx.rotate(math.pi / 4.0)
        round_rect(ctx, -r_node * 0.72, -r_node * 0.72, r_node * 1.44, r_node * 1.44, 3)
        ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], ha)
        ctx.fill_preserve()
        ctx.set_source_rgba(col[0], col[1], col[2], ha)
        ctx.set_line_width(2.6)
        ctx.stroke()
        ctx.restore()

        ctx.new_path()
        ctx.arc(hx, hy, 4.2 * hu, 0, 2 * math.pi)
        ctx.set_source_rgba(C_INK[0], C_INK[1], C_INK[2], ha)
        ctx.fill()

        # Idea constellation label pill offset neatly above or below hub
        draw_pill(
            ctx,
            hx,
            hy + lbl_dy,
            label,
            font_desc="Noto Sans Bold 13",
            text_color=C_INK,
            bg_color=C_CARD_HI,
            border_color=col,
            pad_x=14,
            pad_y=5,
            alpha=ha * 0.96,
            lw=1.8,
        )

    # ── 4. Bottom Row: 3 Crisp Pillar Pills (y = 718..808) ────────────────────
    pillars = [
        ("OPEN DOORS", "Chance collisions sparked ideas", C_TEAL, 3.70),
        ("LONG-TERM FREEDOM", "Years to chase basic science", C_GOLD, 4.15),
        ("THEORY MEETS HARDWARE", "Equations built into silicon", C_INDIGO, 4.60),
    ]
    pw, ph, pgap = 492.0, 86.0, 42.0
    px0 = cx - (3 * pw + 2 * pgap) / 2.0
    py0 = 720.0
    for i, (title, sub, col, t0) in enumerate(pillars):
        u = ease_out_back(seg(lt, t0, t0 + 0.52))
        pa = ease_out_cubic(seg(lt, t0, t0 + 0.34))
        if pa <= 0.01:
            continue
        x0 = px0 + i * (pw + pgap)
        y_off = (1.0 - u) * 22.0
        draw_card(
            ctx,
            x0,
            py0 + y_off,
            pw,
            ph,
            r=43.0,
            fill=C_CARD,
            stroke=col,
            alpha=pa,
            lw=2.2,
        )

        # Glowing pillar indicator dot
        dot_x = x0 + 44.0
        dot_y = py0 + y_off + ph / 2.0
        draw_glow_circle(ctx, dot_x, dot_y, 20, col, alpha=0.35 * pa)
        ctx.new_path()
        ctx.arc(dot_x, dot_y, 8.5, 0, 2 * math.pi)
        ctx.set_source_rgba(col[0], col[1], col[2], pa)
        ctx.fill()

        draw_text(
            ctx,
            title,
            x0 + 72,
            py0 + y_off + 30,
            "Noto Sans Bold 18",
            color=col,
            alpha=pa,
            align="left",
            valign="center",
        )
        draw_text(
            ctx,
            sub,
            x0 + 72,
            py0 + y_off + 58,
            "Noto Sans 14",
            color=C_MUTED,
            alpha=pa * 0.95,
            align="left",
            valign="center",
        )
