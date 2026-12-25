import { C_CORAL, C_GOLD, C_INDIGO, C_SKY, C_TEAL } from "./palette";

export interface SceneSpec {
  readonly id: number;
  readonly start: number;
  readonly end: number;
  readonly duration: number;
  readonly headerLeft: string | null;
  readonly headerRight: string | null;
  readonly accent: string;
  readonly caption: string;
}

function scene(
  id: number,
  start: number,
  end: number,
  headerLeft: string | null,
  headerRight: string | null,
  accent: string,
  caption: string,
): SceneSpec {
  return { id, start, end, duration: end - start, headerLeft, headerRight, accent, caption };
}

export const SCENES: readonly SceneSpec[] = [
  scene(
    1,
    0.0,
    9.0,
    null,
    null,
    C_GOLD,
    "Every time you type a message and hit send, you trigger seven hidden layers of computer science—all invented under one roof: Bell Labs.",
  ),
  scene(
    2,
    9.0,
    18.0,
    "INTRO 1 / 3  •  MEET BELL LABS",
    "FOUNDED 1925  •  MURRAY HILL, NJ",
    C_GOLD,
    "Founded in 1925 as AT&T's research arm, Bell Labs became known as 'The Idea Factory'—headquartered at Murray Hill, New Jersey.",
  ),
  scene(
    3,
    18.0,
    27.0,
    "INTRO 2 / 3  •  THE SECRET CULTURE",
    "OPEN CORRIDORS  •  CROSS-DISCIPLINARY",
    C_TEAL,
    "Its famous 700-foot Murray Hill corridor forced physicists, mathematicians, and engineers to cross paths—sparking bold, long-term ideas.",
  ),
  scene(
    4,
    27.0,
    36.0,
    "INTRO 3 / 3  •  A RECORD WITHOUT EQUAL",
    "NOBEL PRIZES  •  TURING AWARDS",
    C_INDIGO,
    "Inside those walls: 10+ Nobel Prizes, 5 Turing Awards, and over 30,000 patents. Let's peel back its 7 layers of computer science.",
  ),
  scene(
    5,
    36.0,
    45.0,
    "LAYER 1 / 7  •  UNIVERSAL TEXT (UTF-8)",
    "1992  •  KEN THOMPSON & ROB PIKE",
    C_TEAL,
    "First, how does a computer read every language on Earth? In 1992, Ken Thompson and Rob Pike sketched UTF-8 on a diner placemat.",
  ),
  scene(
    6,
    45.0,
    55.0,
    "LAYER 2 / 7  •  PROGRAMMING LANGUAGES (C & C++)",
    "1972 & 1979  •  DENNIS RITCHIE & BJARNE STROUSTRUP",
    C_GOLD,
    "Next, what code powers the app itself? Dennis Ritchie built C for speed and portability—then Bjarne Stroustrup extended it into C++.",
  ),
  scene(
    7,
    55.0,
    65.0,
    "LAYER 3 / 7  •  THE OPERATING SYSTEM (UNIX)",
    "1969  •  KEN THOMPSON & DENNIS RITCHIE",
    C_TEAL,
    "Beneath every app lies the operating system. UNIX introduced hierarchical files and modular pipes—inspiring Linux, macOS, and Android.",
  ),
  scene(
    8,
    65.0,
    75.0,
    "LAYER 4 / 7  •  INFORMATION THEORY & THE BIT",
    "1948  •  CLAUDE SHANNON",
    C_SKY,
    "Now turn words, sound, and video into pure math. Claude Shannon defined the 'bit' and proved how to transmit data at maximum efficiency.",
  ),
  scene(
    9,
    75.0,
    85.0,
    "LAYER 5 / 7  •  ERROR-CORRECTING CODES",
    "1950  •  RICHARD HAMMING",
    C_CORAL,
    "Real-world signals get hit by noise. Richard Hamming invented parity codes so computers can pinpoint flipped bits and heal them automatically.",
  ),
  scene(
    10,
    85.0,
    95.0,
    "LAYER 6 / 7  •  CONVOLUTIONAL NEURAL NETWORKS",
    "1989  •  YANN LECUN (LENET)",
    C_INDIGO,
    "And what if your message is an image? At Bell Labs in 1989, Yann LeCun's LeNet taught neural networks to see—sparking modern AI.",
  ),
  scene(
    11,
    95.0,
    105.0,
    "LAYER 7 / 7  •  THE TRANSISTOR",
    "1947  •  BARDEEN, BRATTAIN & SHOCKLEY",
    C_GOLD,
    "At the very foundation lies pure physics. In 1947, the transistor replaced bulky glass vacuum tubes—unlocking microchips with billions of switches.",
  ),
  scene(
    12,
    105.0,
    117.0,
    null,
    null,
    C_GOLD,
    "Seven breakthroughs. One laboratory. Almost every line of code and every message on Earth traces back to Bell Labs.",
  ),
];

export function findScene(t: number): SceneSpec {
  for (const sc of SCENES) {
    if (t >= sc.start && t < sc.end) return sc;
  }
  return SCENES[SCENES.length - 1];
}
