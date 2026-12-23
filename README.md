# SortLab — Interactive Sorting Visualizer

An interactive learning tool for exploring classic sorting algorithms. Compare their behavior on different input patterns, inspect each operation, and track the work performed in real time.

**Live Demo:** [Open SortLab](https://sourabh2505.github.io/Sorting-Visualizer/)

**Source Code:** [GitHub Repository](https://github.com/Sourabh2505/Sorting-Visualizer)

## Features

- Six instrumented sorting algorithms: Bubble, Selection, Insertion, Merge, Quick, and Heap Sort.
- Quick Sort pivot strategies: first, last, middle, random, and median of three. The selected pivot remains highlighted during partitioning, and median-candidate comparisons count in the metrics.
- Heap Sort visualizes max-heap construction, maximum extraction, sift-down and the sorted suffix. Expand the heap tree to inspect up to the first 31 active nodes in level order.
- Play, pause, resume, step forward, step backward, reset, and replay.
- Live comparison, swap, array-write, finalized-element, and trace-progress counters.
- Seven animation speeds from 0.25× to 8×. High speeds batch operations for faster playback; manual stepping visits each operation.
- Random, descending, nearly sorted, sorted, and few-unique-value input patterns.
- Custom arrays of 5–100 integers (1–999) with validation and animated, indexed number tiles. Swap animations move the actual numeric values; merge writes show the temporary buffer. Generated arrays retain the original bar-only display.
- Algorithm descriptions, time and space complexity, stability tags, and highlighted pseudocode.
- Responsive interface, dark/light theme, keyboard shortcuts, and reduced-motion support.
- Static HTML, CSS, and JavaScript; no backend or build process required.

## Algorithm complexity

| Algorithm | Best time | Average time | Worst time | Auxiliary space |
| --- | --- | --- | --- | --- |
| Bubble Sort (early exit) | O(n) | O(n²) | O(n²) | O(1) |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Quick Sort (selectable pivot) | O(n log n) | O(n log n) | O(n²) | O(log n) average, O(n) worst |
| Heap Sort (iterative) | O(n) all equal; O(n log n) distinct | O(n log n) | O(n log n) | O(1) |

Complexities describe the underlying sorting logic and exclude the stored visualization snapshots, which enable backward stepping. A swap counts as two array writes; merge-buffer construction is not counted as a write to the displayed array.

## Getting started

Open the live demo, or clone/download this repository and open `index.html` in a modern browser.

Choose an algorithm and input pattern. Use the sliders to adjust size and playback speed, then start sorting. Pause at any moment and use the step buttons to inspect individual operations. Reset restores the original input, making it easy to compare algorithms on the same data. Apply a custom array to reveal the numeric movement panel (including duplicate values and reverse steps); Generate new array switches back to bars only. Custom mode plays every operation, including at the highest speed, to preserve the sequence.

Quick Sort: change the pivot strategy to reset the trace on the same array. Random pivot choices remain fixed during replay and backward stepping, and median of three falls back to the last element when fewer than three candidates remain.

Keyboard shortcuts (when focus is outside a control): **Space** play/pause, **←/→** step, **R** reset.

## Project structure

```text
.
├── index.html
├── css/
│   └── style.css
├── scripts/
│   ├── app.js
│   ├── helper.js
│   └── sort-algorithms.js
├── tests/
│   ├── algorithms.test.js
│   └── ui.test.js
└── README.md
```

- **app.js** — interface state, playback, themes, rendering and controls.
- **helper.js** — input patterns and custom-array validation.
- **sort-algorithms.js** — instrumented sorting implementations and operation snapshots.

## Tests

With Node.js 18 or newer, run:

```sh
node --test tests/*.test.js
```

Tests cover all six algorithms with sorted, reversed, duplicate-heavy, mixed and 100-element arrays, plus input validation, array generation, and playback state transitions in a simulated DOM.

## Author

**Sourabh** — [GitHub](https://github.com/Sourabh2505)
