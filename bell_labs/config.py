"""Project paths, video/audio specifications, and shared layer metadata."""

from __future__ import annotations

from pathlib import Path

from core.palette import C_CORAL, C_GOLD, C_INDIGO, C_SKY, C_TEAL, RGB

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "output"
SOUNDTRACK_PATH = OUTPUT_DIR / "soundtrack.wav"
OUTPUT_MP4 = OUTPUT_DIR / "bell_labs_2d_explainer.mp4"
SRT_PATH = OUTPUT_DIR / "bell_labs_2d_subtitles.srt"

W, H = 1920, 1080
FPS = 30
TOTAL_DURATION = 117.0
TOTAL_FRAMES = int(TOTAL_DURATION * FPS)  # 3510
SAMPLE_RATE = 48000

STACK_LAYERS: tuple[tuple[str, str, RGB], ...] = (
    ("UTF-8 ENCODING", "1992", C_TEAL),
    ("C & C++", "1972 / 1979", C_GOLD),
    ("UNIX OS", "1969", C_TEAL),
    ("INFORMATION & BITS", "1948", C_SKY),
    ("ERROR CORRECTION", "1950", C_CORAL),
    ("NEURAL NETWORKS", "1989", C_INDIGO),
    ("THE TRANSISTOR", "1947", C_GOLD),
)
