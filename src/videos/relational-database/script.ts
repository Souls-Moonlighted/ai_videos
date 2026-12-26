/**
 * Narration script source of truth for the Relational Database deep-dive video.
 * 6 scenes, 24 beats (~7:00–7:30 total runtime) using a single recurring bookstore dataset.
 */

export const RD_VOICE = "en-US-AndrewMultilingualNeural";
export const RD_RATE = "-2%";

export type SceneKey =
  | "scene_01_hook"
  | "scene_02_relations_keys"
  | "scene_03_normalization"
  | "scene_04_algebra_sql"
  | "scene_05_btree_acid"
  | "scene_06_outro";

export const RD_SCENE_ORDER: readonly SceneKey[] = [
  "scene_01_hook",
  "scene_02_relations_keys",
  "scene_03_normalization",
  "scene_04_algebra_sql",
  "scene_05_btree_acid",
  "scene_06_outro",
];

export type BeatId =
  | "S01_B01"
  | "S01_B02"
  | "S01_B03"
  | "S01_B04"
  | "S02_B01"
  | "S02_B02"
  | "S02_B03"
  | "S02_B04"
  | "S03_B01"
  | "S03_B02"
  | "S03_B03"
  | "S03_B04"
  | "S04_B01"
  | "S04_B02"
  | "S04_B03"
  | "S04_B04"
  | "S05_B01"
  | "S05_B02"
  | "S05_B03"
  | "S05_B04"
  | "S05_B05"
  | "S06_B01"
  | "S06_B02"
  | "S06_B03";

export interface ScriptBeat {
  readonly id: BeatId;
  readonly scene: SceneKey;
  readonly pauseAfter: number;
  readonly text: string;
}

export const SCRIPT_BEATS: readonly ScriptBeat[] = [
  // ── Scene 1: The 1970 Breakthrough ──────────────────────────────────────────
  {
    id: "S01_B01",
    scene: "scene_01_hook",
    pauseAfter: 0.55,
    text: "Every time you buy a book online, transfer money to a friend, or book a flight, your request quietly hits one of the most resilient inventions in software history. Beneath glossy apps and cloud dashboards sits an idea more than fifty-five years old: the relational database.",
  },
  {
    id: "S01_B02",
    scene: "scene_01_hook",
    pauseAfter: 0.6,
    text: "Before 1970, databases worked like rigid mazes of physical pointers. Hierarchical systems like IMS forced data into strict trees, while network models like CODASYL wired records into tangled graphs. Whenever someone asked a brand-new business question, programmers had to rewrite low-level code just to walk the disk differently.",
  },
  {
    id: "S01_B03",
    scene: "scene_01_hook",
    pauseAfter: 0.6,
    text: "Then in June 1970, IBM researcher Edgar F. Codd published a landmark paper: 'A Relational Model of Data for Large Shared Data Banks.' His radical insight was simple—separate what your data logically means from how it is physically stored. Programs should talk to clean mathematical tables, never raw disk pointers.",
  },
  {
    id: "S01_B04",
    scene: "scene_01_hook",
    pauseAfter: 0.85,
    text: "To see how that one insight powers modern software, we'll follow a single online bookstore across four pillars: relations and keys, normalization, relational algebra and SQL, and finally what happens under the hood with B-tree indexes and ACID transactions.",
  },

  // ── Scene 2: Relations, Keys & Integrity ────────────────────────────────────
  {
    id: "S02_B01",
    scene: "scene_02_relations_keys",
    pauseAfter: 0.55,
    text: "First, let's clear up a classic myth. 'Relational' doesn't mean 'lines between tables.' It comes from mathematics: a relation is an unordered set of tuples—what we call rows—built over typed domains, or columns. For our bookstore, the Customers relation holds tuples of id, name, email, and city.",
  },
  {
    id: "S02_B02",
    scene: "scene_02_relations_keys",
    pauseAfter: 0.55,
    text: "Because a mathematical set cannot contain duplicate elements, every row needs an unmistakable identity. That's the Primary Key. In Customers, the id column guarantees each customer is uniquely identifiable and never null. If someone tries to insert a second customer with id 101, the database rejects it on the spot.",
  },
  {
    id: "S02_B03",
    scene: "scene_02_relations_keys",
    pauseAfter: 0.6,
    text: "Tables connect safely through Foreign Keys. Each row in Orders stores a customer_id that must point to a real id in Customers. This rule—referential integrity—prevents ghost records. Try inserting an order for nonexistent customer 999, or deleting Alice while her orders exist, and the engine stops the bug before bad data ever lands.",
  },
  {
    id: "S02_B04",
    scene: "scene_02_relations_keys",
    pauseAfter: 0.85,
    text: "Put together, your schema becomes an enforceable data contract. Constraints like NOT NULL, UNIQUE, CHECK, and FOREIGN KEY move correctness out of scattered app code and right into the database itself—so every service reading that data can trust it.",
  },

  // ── Scene 3: Data Anomalies & Normalization ─────────────────────────────────
  {
    id: "S03_B01",
    scene: "scene_03_normalization",
    pauseAfter: 0.6,
    text: "Now ask: why split our bookstore into multiple tables at all? Watch what happens if we cram everything into one flat spreadsheet called FlatOrders. Update Alice's email on one row and forget the other two—boom, an update anomaly and contradicting facts. Try adding a new book nobody has bought yet—an insert anomaly. Delete the only order for a book—and the book vanishes completely.",
  },
  {
    id: "S03_B02",
    scene: "scene_03_normalization",
    pauseAfter: 0.55,
    text: "Normalization is the step-by-step cure for those anomalies. First Normal Form, or 1NF, says every cell must hold one atomic value—no comma-separated lists like 'Dune, 1984' stuffed inside a single box. Breaking repeating items into separate rows makes every value clean, searchable, and unambiguous.",
  },
  {
    id: "S03_B03",
    scene: "scene_03_normalization",
    pauseAfter: 0.55,
    text: "Second Normal Form, or 2NF, tackles composite keys. When a row is uniquely identified by both order_id and book_id, the book's title and price depend only on book_id—just part of the key. Pulling Books into its own table eliminates repeating titles across thousands of orders.",
  },
  {
    id: "S03_B04",
    scene: "scene_03_normalization",
    pauseAfter: 0.85,
    text: "Third Normal Form, or 3NF, removes transitive dependencies—like customer_city sneaking into Orders through customer_id. Split Customers out, and we arrive at four crisp tables: Customers, Orders, OrderItems, and Books. Database designers sum up 3NF with an oath: every non-key attribute depends on the key, the whole key, and nothing but the key—so help me Codd.",
  },

  // ── Scene 4: Relational Algebra & SQL JOINs ─────────────────────────────────
  {
    id: "S04_B01",
    scene: "scene_04_algebra_sql",
    pauseAfter: 0.55,
    text: "Splitting data cleanly solves anomalies—but now our bookstore facts live in four separate tables. To ask real questions, Codd gave us Relational Algebra: a compact set of mathematical operators that take relations as input and always return a brand-new relation as output, so operations snap together cleanly.",
  },
  {
    id: "S04_B02",
    scene: "scene_04_algebra_sql",
    pauseAfter: 0.55,
    text: "Two workhorse operators handle filtering and shaping. Selection, written with sigma—and spelled WHERE in SQL—slices horizontally, keeping only rows matching a condition like total over fifty dollars. Projection, written with pi—or SELECT—slices vertically, keeping just the columns you actually need.",
  },
  {
    id: "S04_B03",
    scene: "scene_04_algebra_sql",
    pauseAfter: 0.6,
    text: "To stitch tables back together, we use JOIN. Matching Customers.id to Orders.customer_id pairs each buyer with their purchases. With an INNER JOIN, only customers who actually placed orders appear. Switch to a LEFT JOIN, and even a brand-new customer with zero orders stays in the result—filled gracefully with NULL.",
  },
  {
    id: "S04_B04",
    scene: "scene_04_algebra_sql",
    pauseAfter: 0.85,
    text: "In 1974, Donald Chamberlin and Raymond Boyce turned that algebra into SQL—originally called SEQUEL. Its superpower is being declarative: you describe what result you want, not the loops to fetch it. Behind the scenes, a cost-based query optimizer translates your SQL into the fastest execution plan automatically.",
  },

  // ── Scene 5: Under the Hood: B-Tree Indexes & ACID ──────────────────────────
  {
    id: "S05_B01",
    scene: "scene_05_btree_acid",
    pauseAfter: 0.5,
    text: "Now peek under the hood. When our bookstore grows to ten million orders, finding Alice's latest purchase by reading every single row—a full table scan—scales linearly with data size. Waiting seconds for a single lookup would bring any app to its knees.",
  },
  {
    id: "S05_B02",
    scene: "scene_05_btree_acid",
    pauseAfter: 0.6,
    text: "That's why databases build B-plus-tree indexes. Instead of scanning ten million rows, the engine hops from a root page through one internal page straight to the target leaf—just three or four disk page reads in logarithmic time. Better yet, leaf pages link sideways to each other, turning date-range queries into effortless linear glides.",
  },
  {
    id: "S05_B03",
    scene: "scene_05_btree_acid",
    pauseAfter: 0.55,
    text: "Speed alone isn't enough if the data turns corrupt. Imagine two shoppers hitting 'Buy' on the last signed copy of Dune at the exact same millisecond—or the power cord yanking out halfway through transferring fifty dollars from Alice's account to Bob's.",
  },
  {
    id: "S05_B04",
    scene: "scene_05_btree_acid",
    pauseAfter: 0.6,
    text: "Transactions protect you with four guarantees called ACID. Atomicity means all-or-nothing: crash mid-transfer and the database rolls back completely. Consistency ensures rules like non-negative balances always hold. Isolation uses MVCC snapshots or locks so concurrent queries don't see half-finished edits. And Durability writes every change to a Write-Ahead Log on disk before saying COMMIT.",
  },
  {
    id: "S05_B05",
    scene: "scene_05_btree_acid",
    pauseAfter: 0.85,
    text: "Of course, engineering is all tradeoffs. Every extra index speeds up reads but slows down inserts and updates because the tree must stay balanced. And stricter isolation prevents subtle race conditions at the cost of lower concurrency. Good database design balances those forces deliberately.",
  },

  // ── Scene 6: Modern Legacy & Outro ──────────────────────────────────────────
  {
    id: "S06_B01",
    scene: "scene_06_outro",
    pauseAfter: 0.55,
    text: "More than half a century after Codd's paper, relational databases are stronger than ever. PostgreSQL and MySQL power the backbone of the web, SQLite quietly runs trillions of times inside phones and browsers, and modern systems blend SQL seamlessly with JSON, distributed consensus, and AI vector search.",
  },
  {
    id: "S06_B02",
    scene: "scene_06_outro",
    pauseAfter: 0.6,
    text: "Look at how cleanly the four pillars fit together: sets and keys enforce truth, normalization eliminates contradictions, relational algebra and declarative SQL turn questions into optimized plans, and B-trees with ACID guarantees deliver both blazing speed and unbreakable trust.",
  },
  {
    id: "S06_B03",
    scene: "scene_06_outro",
    pauseAfter: 2.5,
    text: "Frameworks and trends reinvent themselves every few years. Yet a clear mathematical model—simple enough to teach in one video, strong enough to run the global economy—still sits right at the heart of software. That is the quiet genius of the relational database.",
  },
];
