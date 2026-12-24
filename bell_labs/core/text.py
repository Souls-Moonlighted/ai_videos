"""PangoCairo typography and pill-label helpers."""

from __future__ import annotations

import cairo
import gi

gi.require_version("Pango", "1.0")
gi.require_version("PangoCairo", "1.0")
from gi.repository import Pango, PangoCairo  # noqa: E402

from core.drawing import draw_card
from core.palette import C_CARD_HI, C_INK, C_STROKE, RGB

_FONT_CACHE: dict[str, Pango.FontDescription] = {}


def get_font(desc: str) -> Pango.FontDescription:
    if desc not in _FONT_CACHE:
        _FONT_CACHE[desc] = Pango.FontDescription.from_string(desc)
    return _FONT_CACHE[desc]


def draw_text(
    ctx: cairo.Context,
    text: str,
    x: float,
    y: float,
    font_desc: str = "Noto Sans Bold 24",
    color: RGB = C_INK,
    alpha: float = 1.0,
    align: str = "left",
    valign: str = "top",
    max_width: float | None = None,
    line_spacing: float = 0.0,
    markup: bool = False,
) -> tuple[float, float]:
    if alpha <= 0.001 or not text:
        return (0.0, 0.0)
    layout = PangoCairo.create_layout(ctx)
    layout.set_font_description(get_font(font_desc))
    if max_width is not None:
        layout.set_width(int(max_width * Pango.SCALE))
        layout.set_wrap(Pango.WrapMode.WORD_CHAR)
    if line_spacing:
        layout.set_spacing(int(line_spacing * Pango.SCALE))

    if align == "center":
        layout.set_alignment(Pango.Alignment.CENTER)
    elif align == "right":
        layout.set_alignment(Pango.Alignment.RIGHT)
    else:
        layout.set_alignment(Pango.Alignment.LEFT)

    if markup:
        layout.set_markup(text, -1)
    else:
        layout.set_text(text, -1)

    lw, lh = layout.get_pixel_size()
    if max_width is not None:
        if align == "center":
            dx = x - max_width / 2.0
        elif align == "right":
            dx = x - max_width
        else:
            dx = x
    else:
        if align == "center":
            dx = x - lw / 2.0
        elif align == "right":
            dx = x - lw
        else:
            dx = x

    if valign == "center":
        dy = y - lh / 2.0
    elif valign == "bottom":
        dy = y - lh
    else:
        dy = y

    ctx.save()
    ctx.new_path()
    ctx.move_to(dx, dy)
    ctx.set_source_rgba(color[0], color[1], color[2], alpha)
    PangoCairo.show_layout(ctx, layout)
    ctx.new_path()
    ctx.restore()
    return (float(lw), float(lh))


def measure_text(
    ctx: cairo.Context,
    text: str,
    font_desc: str,
    max_width: float | None = None,
) -> tuple[int, int]:
    layout = PangoCairo.create_layout(ctx)
    layout.set_font_description(get_font(font_desc))
    if max_width is not None:
        layout.set_width(int(max_width * Pango.SCALE))
        layout.set_wrap(Pango.WrapMode.WORD_CHAR)
    layout.set_text(text, -1)
    return layout.get_pixel_size()


def draw_pill(
    ctx: cairo.Context,
    cx: float,
    cy: float,
    text: str,
    font_desc: str = "Noto Sans Bold 16",
    text_color: RGB = C_INK,
    bg_color: RGB | None = C_CARD_HI,
    border_color: RGB | None = C_STROKE,
    pad_x: float = 22,
    pad_y: float = 10,
    alpha: float = 1.0,
    align: str = "center",
    lw: float = 2.0,
) -> tuple[float, float]:
    if alpha <= 0.001:
        return (0.0, 0.0)
    tw, th = measure_text(ctx, text, font_desc)
    pw = tw + pad_x * 2
    ph = th + pad_y * 2
    if align == "left":
        x0 = cx
    elif align == "right":
        x0 = cx - pw
    else:
        x0 = cx - pw / 2.0
    y0 = cy - ph / 2.0
    draw_card(
        ctx,
        x0,
        y0,
        pw,
        ph,
        r=ph / 2.0,
        fill=bg_color,
        stroke=border_color,
        alpha=alpha,
        lw=lw,
    )
    draw_text(
        ctx,
        text,
        x0 + pw / 2.0,
        y0 + ph / 2.0,
        font_desc=font_desc,
        color=text_color,
        alpha=alpha,
        align="center",
        valign="center",
    )
    return (pw, ph)
