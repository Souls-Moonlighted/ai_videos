"""Path-safe PyCairo vector drawing primitives."""

from __future__ import annotations

import math

import cairo

from core.palette import C_CARD, C_GOLD, C_STROKE, RGB


def round_rect(
    ctx: cairo.Context, x: float, y: float, w: float, h: float, r: float
) -> None:
    r = max(0.0, min(r, w / 2.0, h / 2.0))
    ctx.new_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    ctx.close_path()


def draw_card(
    ctx: cairo.Context,
    x: float,
    y: float,
    w: float,
    h: float,
    r: float = 18,
    fill: RGB | None = C_CARD,
    stroke: RGB | None = C_STROKE,
    alpha: float = 1.0,
    lw: float = 2.0,
) -> None:
    if alpha <= 0.001:
        return
    round_rect(ctx, x, y, w, h, r)
    if fill is not None:
        ctx.set_source_rgba(fill[0], fill[1], fill[2], alpha)
        if stroke is not None and lw > 0:
            ctx.fill_preserve()
        else:
            ctx.fill()
    if stroke is not None and lw > 0:
        ctx.set_source_rgba(stroke[0], stroke[1], stroke[2], alpha)
        ctx.set_line_width(lw)
        ctx.stroke()
    else:
        ctx.new_path()


def draw_glow_circle(
    ctx: cairo.Context,
    cx: float,
    cy: float,
    r: float,
    color: RGB,
    alpha: float = 0.28,
) -> None:
    if alpha <= 0.001 or r <= 0.5:
        return
    g = cairo.RadialGradient(cx, cy, r * 0.08, cx, cy, r)
    g.add_color_stop_rgba(0, color[0], color[1], color[2], alpha)
    g.add_color_stop_rgba(1, color[0], color[1], color[2], 0.0)
    ctx.set_source(g)
    ctx.new_path()
    ctx.arc(cx, cy, r, 0, 2 * math.pi)
    ctx.fill()


def draw_arrow_head(
    ctx: cairo.Context,
    x: float,
    y: float,
    angle: float,
    size: float = 12,
    color: RGB = C_GOLD,
    alpha: float = 1.0,
) -> None:
    if alpha <= 0.001:
        return
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.new_path()
    ctx.move_to(0, 0)
    ctx.line_to(-size, -size * 0.55)
    ctx.line_to(-size * 0.72, 0)
    ctx.line_to(-size, size * 0.55)
    ctx.close_path()
    ctx.set_source_rgba(color[0], color[1], color[2], alpha)
    ctx.fill()
    ctx.restore()
