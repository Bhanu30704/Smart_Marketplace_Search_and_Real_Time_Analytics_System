# Smart Marketplace Search and Real Time Analytics System

**Smart Marketplace Search and Real Time Analytics System**  
*Algorithm Engineering for Data Systems · Module 1 · Milestone M1 (Sessions 1–6)*

Smart Marketplace Search and Real Time Analytics System is a browser-based marketplace catalogue and algorithm workbench. It combines catalogue management, exact product filtering, reproducible algorithm experiments and performance evaluation in one dashboard. This release focuses on establishing a correct, measured baseline before adding more advanced data structures and retrieval methods.

## Dashboard

The application opens locally at `index.html`; `OPEN_DASHBOARD.bat` provides a Windows shortcut. There are no external API calls, hosted services, libraries or package installations. The interface also works when hosted as a static website.

The navigation includes the overview, a catalogue manager, six interactive algorithm sessions, and an evidence/export area. Every experiment uses the shared product schema and deterministic input data. Experimental timings are measured in the current browser rather than copied from static examples.

## Implemented modules

| Session | Component | Observable result |
| --- | --- | --- |
| 01 | Exact linear scan, correctness oracle, RAM/I/O/parallel models | Matching IDs, 20-record trace, block transfers, three-size experiment |
| 02 | Contiguous vs scattered memory, branch forms, hardware reasoning | Measured medians, equal-count check, cache/SIMD notes, modelled NUMA/GPU trace |
| 03 | Doubling event buffer and amortised analysis | Capacity/copy timeline, accounting credits, potential and amortised cost |
| 04 | Seeded fingerprints and exact duplicate verification | Forced collisions, confirmed duplicate pairs, candidate vs all-pairs work |
| 05 | Profile-guided text normalization | Baseline stage profile, cache-build overhead, repeated before/after timings |
| 06 | Scan vs sorted category/price index and batch comparison | Fifteen scenarios, exact ID-set checks, build/query cost and crossover analysis |

## Catalogue and evaluation data

Product records contain `id`, `title`, `description`, `category`, `price`, `stock` and `version`. Events contain `id`, ISO timestamp, activity type, anonymous user ID, product ID and optional query text. The reference set consists of 20 manually traceable products; a seeded generator supplies the 1,000-item catalogue and larger evaluation sets. Corresponding CSV snapshots are in `data/`.

The reference query is **in-stock laptops costing at most ₹60,000**. On the 20-product fixture its manually verified IDs are:

`P00001`, `P00003`, `P00006`, `P00007`, `P00008`

The catalogue manager supports exact filters, editable stock, CSV export, validated imports and duplicate-review approval. Imported IDs are checked for uniqueness; candidate descriptions must pass exact verification. Stock edits increment product and catalogue versions. Data changes stay in the open browser session; exports persist them outside it.

## Evaluation design

Measured durations use a clock-calibrated batch of repeated calls and medians over several trials. The layout experiment preserves visited-record counts and predicates across access patterns. Profiling compares identical queries and record sets before and after precomputing normalized product text. The milestone benchmark includes index construction time as well as query time and checks sorted product-ID sets against the full scan.

Analytical counts and hardware assumptions are kept separate from timings. RAM operations, block I/O and parallel span are models; the NUMA/GPU figures are a worked calculation, not device telemetry. Index memory is an estimated entry-size model. All timings depend on browser, runtime and machine load.

The `artifacts/` directory contains L01_T01 through L06_T06 engineering records and an example benchmark capture with its measurement environment. The **Evidence & Exports** area can run the six experiments, record individual explanations and export a fresh structured M1 evaluation as JSON. Browser measurements are preferable for a live demonstration on the presentation machine.

## Repository map

```text
Smart Marketplace M1/
├── index.html                 # Dashboard entry point
├── OPEN_DASHBOARD.bat         # Windows launcher
├── assets/styles.css         # Dashboard layout and responsive styles
├── src/data.js               # Reference fixture, seeded catalogue and events
├── src/engine.js             # Search, cost models, buffers, hashing and benchmarks
├── src/app.js                # Dashboard screens and event handling
├── data/                     # CSV fixtures and data contract
├── artifacts/                # Six session records and reference measurements
├── examples/layout_profile.cpp
└── tests/engine.test.js       # Deterministic algorithm tests
```

## Verification

The implementation requires no JavaScript dependencies. The standalone algorithm tests can also be run with an installed Node.js runtime:

```bash
npm test
```

The tests cover the hand-checked reference query, model arithmetic, exact index agreement at multiple sizes, layout-result equality, amortised bounds, forced collisions, import validation, profiling correctness and milestone correctness.

**Release scope:** Milestone M1 covers sessions 1–6. Persistent data structures, vector search, probabilistic analytics, live streaming services and distributed retrieval belong to subsequent course milestones and are not represented as implemented here.

## Source attribution

Smart Marketplace uses the MarketLens M1 algorithm engine, data fixtures, session implementations, engineering records and tests, with an updated application interface. Credit the original contributors when submitting or redistributing this project.
