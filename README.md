# Sorting Visualizer

An interactive browser-based learning tool that demonstrates how classic sorting algorithms arrange data. Animated bars represent array elements, making comparisons, swaps and the progression of each algorithm easier to understand.

## Features

- Visualize Bubble, Selection, Insertion, Merge and Quick Sort.
- Generate randomized arrays containing 5 to 100 elements.
- Adjust animation speed from 0.5× to 4×.
- Follow active elements, selected minima/pivots and sorted elements through color-coded bars.
- Runs directly in a web browser without a backend or build step.

## Algorithms and complexity

| Algorithm | Best time | Average time | Worst time | Auxiliary space |
| --- | --- | --- | --- | --- |
| Bubble Sort | O(n²) | O(n²) | O(n²) | O(1) |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n) average, O(n) worst |

Complexities describe the implemented sorting logic, excluding browser rendering and animation delays. Bubble Sort does not use an early-exit optimization.

## Technology stack

- HTML5: interface structure
- CSS3: responsive layout, bar styling and visual states
- JavaScript (ES6+): sorting logic, event handling and asynchronous animations

## Run locally

1. Download the repository or clone it using GitHub's **Code** menu.
2. Open the downloaded project folder.
3. Open `index.html` in a modern browser.

Choose an algorithm, array size and speed. Select **Generate array** and click **Sort** to begin the visualization. Let the current animation finish before starting another run or generating a new array.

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
└── README.md
```

- `app.js`: UI events, random array generation and algorithm selection.
- `helper.js`: timing, comparisons, swaps and visual state changes.
- `sort-algorithms.js`: implementations of the five sorting algorithms.

## Author

**Sourabh** — [GitHub](https://github.com/Sourabh2505)

An earlier copy of this project was hosted at [RaviB20313/Sorting-Visualizer](https://github.com/RaviB20313/Sorting-Visualizer). The author credit in this repository reflects the project owner's supplied attribution.
