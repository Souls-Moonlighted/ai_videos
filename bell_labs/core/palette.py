"""Color palette and hex conversion helpers."""

from __future__ import annotations

RGB = tuple[float, float, float]


def hex_rgb(h: str) -> RGB:
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0)


def rgb_hex(c: RGB) -> str:
    return f"{int(c[0] * 255):02X}{int(c[1] * 255):02X}{int(c[2] * 255):02X}"


C_BG_DARK: RGB = hex_rgb("#0E1420")
C_BG_MID: RGB = hex_rgb("#162136")
C_INK: RGB = hex_rgb("#F6F1E7")
C_MUTED: RGB = hex_rgb("#9AA8C0")
C_GOLD: RGB = hex_rgb("#F4B942")
C_TEAL: RGB = hex_rgb("#2EC4B6")
C_CORAL: RGB = hex_rgb("#E76F51")
C_INDIGO: RGB = hex_rgb("#8B80F9")
C_EMERALD: RGB = hex_rgb("#4ADE80")
C_SKY: RGB = hex_rgb("#56B4E9")
C_CARD: RGB = hex_rgb("#182235")
C_CARD_HI: RGB = hex_rgb("#1F2C44")
C_STROKE: RGB = hex_rgb("#2A3955")
C_BLUEPRINT: RGB = hex_rgb("#101B2E")
