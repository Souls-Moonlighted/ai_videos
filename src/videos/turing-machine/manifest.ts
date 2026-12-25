export const TM_FPS = 60;

export type SceneKey =
  | "scene_01_hook"
  | "scene_02_turing_machine"
  | "scene_03_universal_machine"
  | "scene_04_turing_completeness"
  | "scene_05_halting_problem"
  | "scene_06_implications_outro";

export type BeatId =
  | "S01_B01"
  | "S01_B02"
  | "S01_B03"
  | "S01_B04"
  | "S02_B01"
  | "S02_B02"
  | "S02_B03"
  | "S02_B04"
  | "S02_B05"
  | "S02_B06"
  | "S03_B01"
  | "S03_B02"
  | "S03_B03"
  | "S03_B04"
  | "S04_B01"
  | "S04_B02"
  | "S04_B03"
  | "S04_B04"
  | "S04_B05"
  | "S04_B06"
  | "S05_B01"
  | "S05_B02"
  | "S05_B03"
  | "S05_B04"
  | "S05_B05"
  | "S05_B06"
  | "S05_B07"
  | "S05_B08"
  | "S06_B01"
  | "S06_B02"
  | "S06_B03";

export interface BeatTiming {
  id: BeatId;
  scene: SceneKey;
  localStartFrame: number;
  globalStartFrame: number;
  audioDuration: number;
  pauseAfter: number;
  totalDuration: number;
  totalFrames: number;
  audioSrc: string;
  text: string;
}

export interface SceneTiming {
  key: SceneKey;
  beatIds: BeatId[];
  startFrame: number;
  durationInFrames: number;
  durationSeconds: number;
}

interface RawBeat {
  id: BeatId;
  scene: SceneKey;
  duration: number;
  pauseAfter: number;
  text: string;
}

// Embedded directly from turing_machine/audio/manifest.json (zero JSON import risk)
const RAW_BEATS: readonly RawBeat[] = [
  {
    id: "S01_B01",
    scene: "scene_01_hook",
    duration: 16.296,
    pauseAfter: 0.5,
    text: "Right now, you are watching this video on a device executing billions of operations per second—decoding video, rendering pixels, maybe even running an AI model in another tab. It feels like modern computers can do almost anything.",
  },
  {
    id: "S01_B02",
    scene: "scene_01_hook",
    duration: 22.728,
    pauseAfter: 0.6,
    text: "Yet there is a bizarre secret sitting at the foundation of computer science. Strip away the graphics cards, the silicon transistors, and every programming language ever invented—and at its mathematical core, your computer is no more powerful than a ridiculous toy machine made of a pencil, a rulebook, and an infinitely long strip of paper.",
  },
  {
    id: "S01_B03",
    scene: "scene_01_hook",
    duration: 15.648,
    pauseAfter: 0.5,
    text: "That toy is the Turing machine—invented in 1936 by a twenty-three-year-old Alan Turing, years before electronic computers even existed. He wasn't trying to build hardware. He was trying to answer one of the boldest questions in mathematics.",
  },
  {
    id: "S01_B04",
    scene: "scene_01_hook",
    duration: 21.12,
    pauseAfter: 0.8,
    text: "David Hilbert had asked whether there exists a mechanical procedure that can decide the truth of any mathematical statement. To answer him, Turing had to define what 'computation' even means—and in doing so, he discovered both the universal power of software, and an unbreakable wall that no algorithm can ever cross.",
  },
  {
    id: "S02_B01",
    scene: "scene_02_turing_machine",
    duration: 17.52,
    pauseAfter: 0.4,
    text: "When Turing looked at a human mathematician doing calculations—back then, literally called a 'computer'—he noticed they only ever did a few tiny things: look at a symbol on paper, write a new symbol, move their eyes left or right, and keep a small mental state in mind.",
  },
  {
    id: "S02_B02",
    scene: "scene_02_turing_machine",
    duration: 25.056,
    pauseAfter: 0.5,
    text: "So he stripped the entire process down to three parts. First, an infinite tape divided into squares, each holding a single symbol—say zero, one, or blank. Second, a read-write head positioned over one square at a time. And third, a finite table of rules—the machine's brain—telling it what to do based on its current state and the symbol it sees.",
  },
  {
    id: "S02_B03",
    scene: "scene_02_turing_machine",
    duration: 15.84,
    pauseAfter: 0.5,
    text: "Each rule has the exact same shape: if you are in this state and read this symbol, write a new symbol, step one square left or right, and switch to a new state. And there is one special state called HALT—when the machine enters it, the computation is done.",
  },
  {
    id: "S02_B04",
    scene: "scene_02_turing_machine",
    duration: 12.216,
    pauseAfter: 0.4,
    text: "Let's watch one actually run. Suppose we want a machine that adds one to any binary number on the tape—for instance, turning 1011, which is eleven, into 1100, which is twelve.",
  },
  {
    id: "S02_B05",
    scene: "scene_02_turing_machine",
    duration: 25.704,
    pauseAfter: 0.6,
    text: "First, in state SCAN_RIGHT, the machine simply walks rightward over every zero and one until it hits a blank space at the end of the number. Then it steps one square left and switches into CARRY mode. Now it flips every 1 it sees into a 0 and keeps moving left—propagating the carry—until it finally encounters a 0, flips it to 1, and halts.",
  },
  {
    id: "S02_B06",
    scene: "scene_02_turing_machine",
    duration: 19.56,
    pauseAfter: 0.7,
    text: "That looked almost embarrassingly simple. Just two states and a handful of rules. You might assume that to do anything harder—sorting a database, rendering 3D graphics, or training a neural network—you would need a radically different kind of machine. Instead, Turing made a leap that invented modern software.",
  },
  {
    id: "S03_B01",
    scene: "scene_03_universal_machine",
    duration: 14.64,
    pauseAfter: 0.5,
    text: "Notice one awkward limitation of our binary adder: its rules are hard-wired. If you want to multiply numbers instead, you have to build a brand-new machine. Want to sort a list? Another machine. One fixed device per task.",
  },
  {
    id: "S03_B02",
    scene: "scene_03_universal_machine",
    duration: 16.152,
    pauseAfter: 0.5,
    text: "Then Turing asked a transformative question: a machine's rule table is just finite text—so why not encode the entire blueprint of any machine M as a string of zeros and ones, and write it directly onto the tape right next to its input?",
  },
  {
    id: "S03_B03",
    scene: "scene_03_universal_machine",
    duration: 14.208,
    pauseAfter: 0.5,
    text: "Then you only ever need one fixed machine—the Universal Turing Machine. It reads the encoded rules of M from the tape, simulates what machine M would do on input x step by step, and produces the exact same result.",
  },
  {
    id: "S03_B04",
    scene: "scene_03_universal_machine",
    duration: 14.592,
    pauseAfter: 0.8,
    text: "Look closely at what just happened: programs became data. You no longer rewire a machine to change its behavior—you just load a different file into memory. That is the exact blueprint of every stored-program computer on Earth.",
  },
  {
    id: "S04_B01",
    scene: "scene_04_turing_completeness",
    duration: 16.416,
    pauseAfter: 0.5,
    text: "Once you have universality, a wild idea follows. If another computing system—a programming language, a circuit, or even a board game—can simulate any Turing machine given enough time and memory, we call that system Turing complete.",
  },
  {
    id: "S04_B02",
    scene: "scene_04_turing_completeness",
    duration: 19.248,
    pauseAfter: 0.5,
    text: "And here is the stunning consequence: in terms of what is computable in principle, Python, C++, and a minimalist 1936 tape machine are completely equivalent. Faster hardware and modern syntax give you speed and sanity—never new mathematical reach.",
  },
  {
    id: "S04_B03",
    scene: "scene_04_turing_completeness",
    duration: 17.064,
    pauseAfter: 0.5,
    text: "Even more shocking is how tiny the ingredients for Turing completeness actually are. You don't need objects, floating-point math, or fancy libraries. You only need conditional branching—an 'if'—a way to read and write memory, and unbounded loops.",
  },
  {
    id: "S04_B04",
    scene: "scene_04_turing_completeness",
    duration: 19.944,
    pauseAfter: 0.5,
    text: "Because that threshold is so low, Turing completeness pops up in the strangest places. Take Rule 110: a one-dimensional strip of cells where each pixel's next color depends only on itself and its two neighbors—just eight tiny rules—yet it is proven Turing complete.",
  },
  {
    id: "S04_B05",
    scene: "scene_04_turing_completeness",
    duration: 17.424,
    pauseAfter: 0.5,
    text: "Or Conway's Game of Life: four simple birth-and-death rules on a 2D grid. From those alone, enthusiasts have built gliders that act as wires, logic gates, memory registers—and even a working Turing machine running inside the Game of Life itself.",
  },
  {
    id: "S04_B06",
    scene: "scene_04_turing_completeness",
    duration: 24.768,
    pauseAfter: 0.8,
    text: "One subtle nuance: real computers have finite RAM, so strictly speaking they're enormous finite-state machines—while Turing completeness assumes unbounded memory. And sometimes engineers deliberately avoid it: regular expressions and Bitcoin's script language restrict loops on purpose, because once a system is Turing complete, you inherit a terrifying curse.",
  },
  {
    id: "S05_B01",
    scene: "scene_05_halting_problem",
    duration: 22.656,
    pauseAfter: 0.5,
    text: "Every programmer has felt this pain: you write a loop, forget to update a counter, hit run, and your program freezes forever. Now imagine building the ultimate debugging tool—an algorithm called Halt that takes any program P and any input I, inspects it, and guarantees an answer: either P will eventually halt, or it will loop forever.",
  },
  {
    id: "S05_B02",
    scene: "scene_05_halting_problem",
    duration: 17.352,
    pauseAfter: 0.5,
    text: "Notice why you can't solve this just by running the program. If P stops after three seconds, great—you know it halts. But if it's still running after ten hours, or ten billion years, how do you know whether it's trapped in an infinite loop, or about to finish on the very next step?",
  },
  {
    id: "S05_B03",
    scene: "scene_05_halting_problem",
    duration: 19.896,
    pauseAfter: 0.6,
    text: "Still, couldn't some super-clever static analyzer—or a future superintelligent AI—read the source code and always figure it out? In 1936, Turing proved the answer is no. Not 'not yet'. Not 'too slow'. It is mathematically impossible, and the proof fits on a napkin.",
  },
  {
    id: "S05_B04",
    scene: "scene_05_halting_problem",
    duration: 26.184,
    pauseAfter: 0.6,
    text: "Suppose, just for the sake of argument, that this magical decider H actually exists. Since programs are just data, we can build a tiny mischievous wrapper program around H—let's call it Paradox. Paradox takes a single program P as input, duplicates it, and feeds P into both inputs of H—asking: 'Does P halt when given its own source code as input?'",
  },
  {
    id: "S05_B05",
    scene: "scene_05_halting_problem",
    duration: 23.256,
    pauseAfter: 0.7,
    text: "Now we wire Paradox to do the exact opposite of whatever H predicts. If H outputs HALTS, Paradox intentionally enters an infinite loop and runs forever. If H outputs LOOPS, Paradox immediately stops and halts. Every piece here is completely valid code—if H exists, then Paradox definitely exists too.",
  },
  {
    id: "S05_B06",
    scene: "scene_05_halting_problem",
    duration: 12.6,
    pauseAfter: 0.9,
    text: "Now comes the twist. Since Paradox is itself a valid program, we can pass Paradox's own source code into itself—and ask: what happens when we run Paradox of Paradox?",
  },
  {
    id: "S05_B07",
    scene: "scene_05_halting_problem",
    duration: 21.936,
    pauseAfter: 0.6,
    text: "Watch both possibilities collapse. Suppose H predicts that Paradox of Paradox will halt. Then Paradox follows the top wire—and loops forever! So H was wrong. Okay, suppose instead H predicts it will loop forever. Then Paradox follows the bottom wire—and halts immediately! Once again, H was wrong.",
  },
  {
    id: "S05_B08",
    scene: "scene_05_halting_problem",
    duration: 11.736,
    pauseAfter: 0.8,
    text: "Every single step of our construction was rock solid except one: our initial assumption that H could exist. Therefore, no universal halting decider can ever be built.",
  },
  {
    id: "S06_B01",
    scene: "scene_06_implications_outro",
    duration: 22.512,
    pauseAfter: 0.5,
    text: "This isn't just a quirky logic puzzle. Through a result called Rice's Theorem, the Halting Problem knocks over an entire row of real-world dreams: no compiler can perfectly optimize every program, no antivirus can catch every possible piece of malware with zero false alarms, and no automated tool can verify every bug in arbitrary code.",
  },
  {
    id: "S06_B02",
    scene: "scene_06_implications_outro",
    duration: 25.44,
    pauseAfter: 0.5,
    text: "It even gives birth to functions that outgrow every algorithm imaginable—like the Busy Beaver function, which asks for the longest a halting n-state Turing machine can possibly run. Just proving the fifth value—over forty-seven million steps—took decades and a formal computer proof in 2024; the sixth already collides with unsolved problems in pure mathematics.",
  },
  {
    id: "S06_B03",
    scene: "scene_06_implications_outro",
    duration: 24.984,
    pauseAfter: 2.0,
    text: "And Hilbert's dream of a universal truth machine? Turing's paper answered it with a permanent 'no', echoing Kurt Gödel's incompleteness theorem just five years earlier. That is the quiet poetry of computer science: the exact same trick—code acting on code—that gives a humble strip of paper infinite versatility is the very reason computation can never fully know itself.",
  },
];

const SCENE_ORDER: readonly SceneKey[] = [
  "scene_01_hook",
  "scene_02_turing_machine",
  "scene_03_universal_machine",
  "scene_04_turing_completeness",
  "scene_05_halting_problem",
  "scene_06_implications_outro",
];

function computeTimings() {
  const beats = {} as Record<BeatId, BeatTiming>;
  const scenes = {} as Record<SceneKey, SceneTiming>;

  let globalCursor = 0;

  for (const sceneKey of SCENE_ORDER) {
    const sceneRaw = RAW_BEATS.filter((b) => b.scene === sceneKey);
    const sceneStart = globalCursor;
    let localCursor = 0;
    const beatIds: BeatId[] = [];

    for (const raw of sceneRaw) {
      const totalDuration = raw.duration + raw.pauseAfter;
      const totalFrames = Math.round(totalDuration * TM_FPS);
      beats[raw.id] = {
        id: raw.id,
        scene: raw.scene,
        localStartFrame: localCursor,
        globalStartFrame: sceneStart + localCursor,
        audioDuration: raw.duration,
        pauseAfter: raw.pauseAfter,
        totalDuration,
        totalFrames,
        audioSrc: `audio/turing-machine/mp3/${raw.id}.mp3`,
        text: raw.text,
      };
      localCursor += totalFrames;
      beatIds.push(raw.id);
    }

    scenes[sceneKey] = {
      key: sceneKey,
      beatIds,
      startFrame: sceneStart,
      durationInFrames: localCursor,
      durationSeconds: localCursor / TM_FPS,
    };

    globalCursor += localCursor;
  }

  return { beats, scenes, totalFrames: globalCursor };
}

const COMPUTED = computeTimings();

export const BEATS: Record<BeatId, BeatTiming> = COMPUTED.beats;
export const SCENE_TIMINGS: Record<SceneKey, SceneTiming> = COMPUTED.scenes;
export const TM_TOTAL_FRAMES: number = COMPUTED.totalFrames;
export const TM_SCENE_ORDER: readonly SceneKey[] = SCENE_ORDER;
