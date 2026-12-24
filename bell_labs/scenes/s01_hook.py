"""Scene 1 (0..9s): Hook — One Everyday Message."""

from __future__ import annotations

import math

import cairo
from config import STACK_LAYERS, W
from core.drawing import draw_card, draw_glow_circle, round_rect
from core.easing import (
    clamp01,
    ease_in_out_cubic,
    ease_out_back,
    ease_out_cubic,
    lerp,
    lerp_rgb,
    seg,
)
from core.palette import (
    C_BG_DARK,
    C_CARD,
    C_CARD_HI,
    C_CORAL,
    C_EMERALD,
    C_GOLD,
    C_INK,
    C_MUTED,
    C_STROKE,
    C_TEAL,
)
from core.text import draw_pill, draw_text


def draw_hook(ctx: cairo.Context, lt: float, dur: float) -> None:
    cx, cy = W / 2.0, 480.0
    enter = ease_out_back(seg(lt, 0.15, 0.95))
    split = ease_in_out_cubic(seg(lt, 4.45, 5.45))

    # Chat window fades/shrinks gently as 7 layers emerge
    chat_alpha = 1.0 - ease_out_cubic(seg(lt, 4.45, 5.15))
    if chat_alpha > 0.01:
        ctx.save()
        scale = lerp(0.84, 1.0, enter) * lerp(1.0, 0.90, split)
        ctx.translate(cx, cy - 10 + (1.0 - enter) * 60)
        ctx.scale(scale, scale)

        # Ambient glow
        draw_glow_circle(ctx, 0, 0, 480, C_TEAL, alpha=0.14 * chat_alpha)

        # Outer minimalist title above chat card
        title_a = ease_out_cubic(seg(lt, 0.25, 0.9)) * chat_alpha
        draw_text(
            ctx,
            "ONE EVERYDAY MESSAGE",
            0,
            -255,
            "Noto Sans Bold 34",
            color=C_INK,
            alpha=title_a,
            align="center",
            valign="center",
        )
        draw_text(
            ctx,
            "How many breakthroughs does it take to press Send?",
            0,
            -210,
            "Noto Sans 18",
            color=C_MUTED,
            alpha=title_a,
            align="center",
            valign="center",
        )

        # Main chat window frame
        mw, mh = 960, 310
        draw_card(
            ctx,
            -mw / 2,
            -mh / 2 + 20,
            mw,
            mh,
            r=28,
            fill=C_CARD,
            stroke=C_STROKE,
            alpha=chat_alpha,
            lw=2.5,
        )
        # Window chrome dots
        for k, col in enumerate([C_CORAL, C_GOLD, C_EMERALD]):
            ctx.arc(-mw / 2 + 42 + k * 28, -mh / 2 + 54, 7, 0, 2 * math.pi)
            ctx.set_source_rgba(col[0], col[1], col[2], chat_alpha * 0.9)
            ctx.fill()
        draw_text(
            ctx,
            "MESSAGES  •  GLOBAL CHAT",
            0,
            -mh / 2 + 54,
            "Noto Sans Bold 13",
            color=C_MUTED,
            alpha=chat_alpha,
            align="center",
            valign="center",
        )

        # Subtle divider
        ctx.set_source_rgba(C_STROKE[0], C_STROKE[1], C_STROKE[2], chat_alpha)
        ctx.set_line_width(1.5)
        ctx.move_to(-mw / 2, -mh / 2 + 86)
        ctx.line_to(mw / 2, -mh / 2 + 86)
        ctx.stroke()

        # Incoming sample bubble
        draw_card(
            ctx,
            -mw / 2 + 46,
            -mh / 2 + 114,
            390,
            56,
            r=18,
            fill=C_CARD_HI,
            stroke=None,
            alpha=chat_alpha * 0.9,
        )
        draw_text(
            ctx,
            "Ready to send around the world?",
            -mw / 2 + 68,
            -mh / 2 + 142,
            "Noto Sans 16",
            color=C_MUTED,
            alpha=chat_alpha,
            align="left",
            valign="center",
        )

        # Input box
        ix, iy, iw, ih = -mw / 2 + 46, -mh / 2 + 196, 680, 84
        draw_card(
            ctx,
            ix,
            iy,
            iw,
            ih,
            r=22,
            fill=C_BG_DARK,
            stroke=C_TEAL,
            alpha=chat_alpha,
            lw=2.2,
        )

        full_msg = "Hello, Thế giới! こんにちは"
        type_prog = seg(lt, 1.0, 3.2)
        n_chars = int(round(type_prog * len(full_msg)))
        shown = full_msg[:n_chars]
        tw, _ = draw_text(
            ctx,
            shown,
            ix + 28,
            iy + ih / 2.0,
            "Noto Sans Bold 22",
            color=C_INK,
            alpha=chat_alpha,
            align="left",
            valign="center",
        )
        # Blinking caret
        if lt < 4.1 and int(lt * 2.5) % 2 == 0:
            ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], chat_alpha)
            ctx.rectangle(ix + 34 + tw, iy + 22, 3.5, 40)
            ctx.fill()

        # SEND button
        bx, by, bw, bh = ix + iw + 22, iy, 166, 84
        click_t = seg(lt, 3.80, 4.05)
        press_scale = 1.0 - 0.08 * math.sin(click_t * math.pi)
        ctx.save()
        ctx.translate(bx + bw / 2, by + bh / 2)
        ctx.scale(press_scale, press_scale)
        btn_col = lerp_rgb(C_TEAL, C_GOLD, clamp01(seg(lt, 3.85, 4.05)))
        draw_card(
            ctx,
            -bw / 2,
            -bh / 2,
            bw,
            bh,
            r=22,
            fill=btn_col,
            stroke=None,
            alpha=chat_alpha,
        )
        draw_text(
            ctx,
            "SEND  ➤",
            0,
            0,
            "Noto Sans Bold 18",
            color=C_BG_DARK,
            alpha=chat_alpha,
            align="center",
            valign="center",
        )
        ctx.restore()

        # Click ripple ring
        if lt >= 3.80:
            rp = seg(lt, 3.80, 4.65)
            rad = lerp(30, 190, ease_out_cubic(rp))
            ra = (1.0 - rp) * 0.85 * chat_alpha
            ctx.set_source_rgba(C_GOLD[0], C_GOLD[1], C_GOLD[2], ra)
            ctx.set_line_width(4.0 * (1.0 - rp) + 1.0)
            ctx.arc(bx + bw / 2, by + bh / 2, rad, 0, 2 * math.pi)
            ctx.stroke()

        # Vector mouse cursor gliding to SEND
        cur_u = ease_in_out_cubic(seg(lt, 2.7, 3.72))
        cur_x = lerp(220, bx + bw / 2 - 4, cur_u)
        cur_y = lerp(240, by + bh / 2 - 4, cur_u)
        cur_a = ease_out_cubic(seg(lt, 2.6, 2.95)) * chat_alpha
        ctx.save()
        ctx.translate(cur_x, cur_y)
        ctx.scale(1.15, 1.15)
        ctx.move_to(0, 0)
        ctx.line_to(0, 28)
        ctx.line_to(8, 21)
        ctx.line_to(14, 32)
        ctx.line_to(19, 29)
        ctx.line_to(13, 18)
        ctx.line_to(22, 18)
        ctx.close_path()
        ctx.set_source_rgba(C_INK[0], C_INK[1], C_INK[2], cur_a)
        ctx.fill_preserve()
        ctx.set_source_rgba(C_BG_DARK[0], C_BG_DARK[1], C_BG_DARK[2], cur_a)
        ctx.set_line_width(2.0)
        ctx.stroke()
        ctx.restore()

        ctx.restore()

    # Phase 2: Reveal the 7 Hidden Layers Stack (4.5s .. 9.0s)
    if lt >= 4.4:
        draw_glow_circle(ctx, cx, 725, 420, C_GOLD, alpha=0.18 * split)
        draw_text(
            ctx,
            "7 HIDDEN LAYERS BENEATH ONE MESSAGE",
            cx,
            188,
            "Noto Sans Bold 26",
            color=C_INK,
            alpha=split,
            align="center",
            valign="center",
        )

        bar_w = 880
        bar_h = 62
        gap = 12
        top_y = 240
        for i, (label, year, col) in enumerate(STACK_LAYERS):
            delay = i * 0.08
            u = ease_out_back(seg(lt, 4.55 + delay, 5.25 + delay))
            bar_a = ease_out_cubic(seg(lt, 4.50 + delay, 4.90 + delay))
            target_y = top_y + i * (bar_h + gap)
            y_cur = lerp(470, target_y, u)
            bx = cx - bar_w / 2.0
            draw_card(
                ctx,
                bx,
                y_cur,
                bar_w,
                bar_h,
                r=14,
                fill=C_CARD,
                stroke=col,
                alpha=bar_a,
                lw=2.2,
            )
            # Left color stripe
            round_rect(ctx, bx + 10, y_cur + 10, 12, bar_h - 20, 6)
            ctx.set_source_rgba(col[0], col[1], col[2], bar_a)
            ctx.fill()
            # Layer tag + label + year
            draw_text(
                ctx,
                f"0{i + 1}",
                bx + 42,
                y_cur + bar_h / 2,
                "Fira Code SemiBold 18",
                color=col,
                alpha=bar_a,
                align="left",
                valign="center",
            )
            draw_text(
                ctx,
                label,
                bx + 98,
                y_cur + bar_h / 2,
                "Noto Sans Bold 20",
                color=C_INK,
                alpha=bar_a,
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
                alpha=bar_a,
                align="right",
                valign="center",
            )

        # BELL LABS badge underneath
        bl_a = ease_out_cubic(seg(lt, 5.65, 6.45))
        draw_pill(
            ctx,
            cx,
            795,
            "ALL INVENTED AT BELL LABS  •  MURRAY HILL, NJ",
            font_desc="Noto Sans Bold 16",
            text_color=C_BG_DARK,
            bg_color=C_GOLD,
            border_color=None,
            pad_x=32,
            pad_y=12,
            alpha=bl_a,
        )
