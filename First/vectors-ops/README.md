# Linear Algebra: Vectors Operations (BSIT 2-2N Group 3)

```
vectors-ops/
├── index.html         HOME page (opens the calculator in a new tab)
├── calculator.html    all 5 operations (mode chosen by URL hash)
├── styles.css
├── script.js          calculator logic
├── decor.js           doodles + toggle
├── errors.js          >>> EDIT THIS to customize the error pop-ups <<<
├── README.md
└── assets/
    ├── error-unequal-1.png  -2.png  -3.png
    └── error-empty-1.png    -2.png  -3.png
```

## Run
Unzip, then double-click `index.html`. No build step. Fonts need internet (Georgia is the fallback).

## Customize the error pop-ups (errors.js)
- Each error has a list of variants; one is picked at random (never the same twice in a row).
- Change `media` to any image (.png .jpg .gif .webp) or video (.mp4 .webm). Videos auto-play muted + loop.
- Change `title`, `oops`, `message`, `sub` to change the text.
- Add a variant by copying one `{ ... }` block; delete a block to remove it.
- Easiest swap: overwrite the placeholder files in `assets/` using the same filenames.

## Notes
- Sidebar items are indicator-only; the Back button closes the tab (or goes to index.html).
- Operations: Add, Subtract, Dot product (up to 6 vectors per operation).
