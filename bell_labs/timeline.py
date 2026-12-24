"""12-scene timeline specification, lookup, and SRT subtitle generation."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from config import SRT_PATH
from core.palette import C_CORAL, C_GOLD, C_INDIGO, C_SKY, C_TEAL, RGB


@dataclass(frozen=True)
class SceneSpec:
    id: int
    start: float
    end: float
    header_left: str | None
    header_right: str | None
    accent: RGB
    caption: str

    @property
    def duration(self) -> float:
        return self.end - self.start


SCENES: tuple[SceneSpec, ...] = (
    SceneSpec(
        id=1,
        start=0.0,
        end=9.0,
        header_left=None,
        header_right=None,
        accent=C_GOLD,
        caption=(
            "Every time you type a message and hit send, you trigger seven hidden "
            "layers of computer science—all invented under one roof: Bell Labs."
        ),
    ),
    SceneSpec(
        id=2,
        start=9.0,
        end=18.0,
        header_left="INTRO 1 / 3  •  MEET BELL LABS",
        header_right="FOUNDED 1925  •  MURRAY HILL, NJ",
        accent=C_GOLD,
        caption=(
            "Founded in 1925 as AT&T's research arm, Bell Labs became known as "
            "'The Idea Factory'—headquartered at Murray Hill, New Jersey."
        ),
    ),
    SceneSpec(
        id=3,
        start=18.0,
        end=27.0,
        header_left="INTRO 2 / 3  •  THE SECRET CULTURE",
        header_right="OPEN CORRIDORS  •  CROSS-DISCIPLINARY",
        accent=C_TEAL,
        caption=(
            "Its famous 700-foot Murray Hill corridor forced physicists, mathematicians, "
            "and engineers to cross paths—sparking bold, long-term ideas."
        ),
    ),
    SceneSpec(
        id=4,
        start=27.0,
        end=36.0,
        header_left="INTRO 3 / 3  •  A RECORD WITHOUT EQUAL",
        header_right="NOBEL PRIZES  •  TURING AWARDS",
        accent=C_INDIGO,
        caption=(
            "Inside those walls: 10+ Nobel Prizes, 5 Turing Awards, and over 30,000 patents. "
            "Let's peel back its 7 layers of computer science."
        ),
    ),
    SceneSpec(
        id=5,
        start=36.0,
        end=45.0,
        header_left="LAYER 1 / 7  •  UNIVERSAL TEXT (UTF-8)",
        header_right="1992  •  KEN THOMPSON & ROB PIKE",
        accent=C_TEAL,
        caption=(
            "First, how does a computer read every language on Earth? In 1992, "
            "Ken Thompson and Rob Pike sketched UTF-8 on a diner placemat."
        ),
    ),
    SceneSpec(
        id=6,
        start=45.0,
        end=55.0,
        header_left="LAYER 2 / 7  •  PROGRAMMING LANGUAGES (C & C++)",
        header_right="1972 & 1979  •  DENNIS RITCHIE & BJARNE STROUSTRUP",
        accent=C_GOLD,
        caption=(
            "Next, what code powers the app itself? Dennis Ritchie built C for speed "
            "and portability—then Bjarne Stroustrup extended it into C++."
        ),
    ),
    SceneSpec(
        id=7,
        start=55.0,
        end=65.0,
        header_left="LAYER 3 / 7  •  THE OPERATING SYSTEM (UNIX)",
        header_right="1969  •  KEN THOMPSON & DENNIS RITCHIE",
        accent=C_TEAL,
        caption=(
            "Beneath every app lies the operating system. UNIX introduced hierarchical "
            "files and modular pipes—inspiring Linux, macOS, and Android."
        ),
    ),
    SceneSpec(
        id=8,
        start=65.0,
        end=75.0,
        header_left="LAYER 4 / 7  •  INFORMATION THEORY & THE BIT",
        header_right="1948  •  CLAUDE SHANNON",
        accent=C_SKY,
        caption=(
            "Now turn words, sound, and video into pure math. Claude Shannon defined "
            "the 'bit' and proved how to transmit data at maximum efficiency."
        ),
    ),
    SceneSpec(
        id=9,
        start=75.0,
        end=85.0,
        header_left="LAYER 5 / 7  •  ERROR-CORRECTING CODES",
        header_right="1950  •  RICHARD HAMMING",
        accent=C_CORAL,
        caption=(
            "Real-world signals get hit by noise. Richard Hamming invented parity codes "
            "so computers can pinpoint flipped bits and heal them automatically."
        ),
    ),
    SceneSpec(
        id=10,
        start=85.0,
        end=95.0,
        header_left="LAYER 6 / 7  •  CONVOLUTIONAL NEURAL NETWORKS",
        header_right="1989  •  YANN LECUN (LENET)",
        accent=C_INDIGO,
        caption=(
            "And what if your message is an image? At Bell Labs in 1989, Yann LeCun's "
            "LeNet taught neural networks to see—sparking modern AI."
        ),
    ),
    SceneSpec(
        id=11,
        start=95.0,
        end=105.0,
        header_left="LAYER 7 / 7  •  THE TRANSISTOR",
        header_right="1947  •  BARDEEN, BRATTAIN & SHOCKLEY",
        accent=C_GOLD,
        caption=(
            "At the very foundation lies pure physics. In 1947, the transistor replaced "
            "bulky glass vacuum tubes—unlocking microchips with billions of switches."
        ),
    ),
    SceneSpec(
        id=12,
        start=105.0,
        end=117.0,
        header_left=None,
        header_right=None,
        accent=C_GOLD,
        caption=(
            "Seven breakthroughs. One laboratory. Almost every line of code and every "
            "message on Earth traces back to Bell Labs."
        ),
    ),
)


def find_scene(t: float) -> SceneSpec:
    for sc in SCENES:
        if sc.start <= t < sc.end:
            return sc
    return SCENES[-1]


def fmt_srt(sec: float) -> str:
    total_ms = int(round(sec * 1000))
    total_s, ms = divmod(total_ms, 1000)
    total_m, s = divmod(total_s, 60)
    h, m = divmod(total_m, 60)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt(output_path: Path = SRT_PATH) -> Path:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    lines = []
    for sc in SCENES:
        t0 = sc.start + 0.35
        t1 = sc.end - 0.35
        lines.append(f"{sc.id}\n{fmt_srt(t0)} --> {fmt_srt(t1)}\n{sc.caption}\n")
    output_path.write_text("\n".join(lines), encoding="utf-8")
    return output_path
