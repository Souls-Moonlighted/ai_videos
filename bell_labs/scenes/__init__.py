"""Registry mapping scene IDs (1..12) to their draw functions."""

from __future__ import annotations

from collections.abc import Callable

import cairo

from scenes.s01_hook import draw_hook
from scenes.s02_intro_founded import draw_intro_founded
from scenes.s03_intro_culture import draw_intro_culture
from scenes.s04_intro_legacy import draw_intro_legacy
from scenes.s05_utf8 import draw_utf8
from scenes.s06_c_cpp import draw_c_cpp
from scenes.s07_unix import draw_unix
from scenes.s08_shannon import draw_shannon
from scenes.s09_hamming import draw_hamming
from scenes.s10_cnn import draw_cnn
from scenes.s11_transistor import draw_transistor
from scenes.s12_closing import draw_closing

SceneDrawFn = Callable[[cairo.Context, float, float], None]

SCENE_FUNCS: dict[int, SceneDrawFn] = {
    1: draw_hook,
    2: draw_intro_founded,
    3: draw_intro_culture,
    4: draw_intro_legacy,
    5: draw_utf8,
    6: draw_c_cpp,
    7: draw_unix,
    8: draw_shannon,
    9: draw_hamming,
    10: draw_cnn,
    11: draw_transistor,
    12: draw_closing,
}
