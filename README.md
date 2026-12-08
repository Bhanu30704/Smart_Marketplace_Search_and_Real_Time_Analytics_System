# Smart Marketplace Search and Real Time Analytics System

**Algorithm Engineering for Data Systems · Modules 1–2 · Milestones M1 and M2 (Sessions 1–12)**

This browser-based local prototype combines marketplace catalogue management, exact product filtering, algorithm experiments, historical snapshots, substring lookup, category-tree queries and offline analytics. The existing Sessions 1–6 implementation is retained and extended with Sessions 7–12 from the supplied AEDS Project Based Session Plan.

## Run locally

1. Extract the ZIP.
2. Open `index.html` in a modern browser, or serve the folder with VS Code Live Server / another static HTTP server.
3. No database, paid API, network service or package installation is required for the browser application.
4. To run the algorithm unit tests, install Node.js and execute:

```bash
npm test
```

`OPEN_DASHBOARD.bat` remains an optional Windows shortcut; it is not required.

## Project progress

- Sessions implemented: **12 / 36 (33.33%)**
- CO milestones completed: **CO1 and CO2 (2 / 6)**
- Current release: **M2**
- Modules: Module 1 — Algorithm Engineering and Hardware Aware Analysis; Module 2 — Advanced Data Structures.

## Implemented sessions

| Session | PDF topic | Application capability / evidence |
| --- | --- | --- |
| 01 | Computational models and project baseline | Exact scan, oracle, RAM/I/O/work-span counts |
| 02 | Hardware performance bottlenecks | Sequential/scattered access and branch-form comparison |
| 03 | Amortised analysis of growing event storage | Doubling buffer, copy counts, accounting and potential |
| 04 | Expected complexity and fingerprints | Fingerprint candidate checks, forced collisions and exact verification |
| 05 | Profiling driven optimisation | Repeated before/after text-normalization profile |
| 06 | Choosing a computational model | Scan/index/batch comparison and M1 |
| 07 | Range queries and lazy updates | Fenwick point update/range sum; lazy segment-tree range add/range sum |
| 08 | Persistent catalogue snapshots | Path-copying segment tree with V0, V1 and V2 historical roots |
| 09 | Suffix arrays and longest common prefixes | Suffix array, LCP and exact substring lookup with document separators |
| 10 | Suffix automata for description text | Suffix automaton transitions, suffix links, clones and membership checks |
| 11 | Category tree queries and dynamic forests | Heavy-light decomposition path sums and cycle-safe forest move; link-cut trace notes |
| 12 | Offline query processing and exact service review | Mo's algorithm, range-distinct oracle and sorted-block decomposition; M2 |

## M2 implementation notes

- **Session 7:** Fenwick trees support point updates and prefix/range sums. Lazy segment trees support range-add/range-sum operations. Both are checked against direct array results.
- **Session 8:** Persistent segment-tree path copying preserves earlier versions while sharing unchanged nodes.
- **Session 9:** The small browser fixture uses a straightforward suffix sort and LCP calculation. DC3 construction stages are included as a guided trace; this is not presented as a DC3 implementation.
- **Session 10:** The suffix automaton is constructed with states, transitions, suffix links and clone states; membership is checked against direct substring search.
- **Session 11:** Heavy-light decomposition is implemented for static path sums. Cycle-safe forest moves are implemented. Link-cut tree operations are a guided trace, not a full link-cut-tree implementation.
- **Session 12:** Mo's algorithm reorders a known offline query batch. Sorted-block range sums are compared with direct sums.

## Shared data and evaluation

Product records contain `id`, `title`, `description`, `category`, `price`, `stock` and `version`. Events contain `id`, ISO timestamp, activity type, anonymous user ID, product ID and optional query text. The seeded catalogue has 1,000 products; the hand-trace fixture has 20 products. CSV fixtures and the schema are in `data/`.

The reference query is **in-stock laptops costing at most ₹60,000**. The manually checked IDs in the 20-product fixture are `P00001`, `P00003`, `P00006`, `P00007` and `P00008`.

Timings are browser-local observations. Algorithmic counts, illustrative hardware traces and estimated memory are identified as models rather than hardware telemetry. Exact methods are compared with direct oracles. Approximate algorithms are not introduced until later modules.

## Evidence and tests

The Evidence & Exports area contains twelve session records, individual explanation fields and a JSON export. `artifacts/` contains `L01_T01` through `L12_T12` plus reference measurements. Automated tests cover the M1 baseline and the M2 Fenwick, lazy segment tree, persistent snapshots, suffix array/LCP, suffix automaton, HLD, forest move, Mo and block-decomposition operations.

## Repository map

```text
Smart Marketplace/
├── index.html
├── assets/styles.css
├── src/data.js
├── src/engine.js
├── src/app.js
├── data/
├── artifacts/                 # L01_T01 through L12_T12
├── examples/layout_profile.cpp
├── tests/engine.test.js
├── package.json
└── OPEN_DASHBOARD.bat         # Optional Windows shortcut
```

## Verification

Run:

```bash
npm test
```

The current automated suite contains **17 passing checks** covering the shared M1 and M2 algorithm services.

**Release scope:** M2 covers Sessions 1–12. Probabilistic data structures, vector retrieval, streaming analytics and production search integration belong to later milestones and are not represented as completed.

**Source attribution:** The initial M1 application and algorithm work was based on the supplied MarketLens M1 project and has been extended for the Smart Marketplace project. Retain relevant contributor credit when submitting or redistributing.
