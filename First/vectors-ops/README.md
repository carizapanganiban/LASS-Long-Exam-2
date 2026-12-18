# Linear Algebra: Vectors Operations (BSIT 2-2N Group 3)

```
vectors-ops/
├── index.html        # HOME page (title + launchers, opens calculator in a new tab)
├── calculator.html   # all 5 operations (mode chosen by URL hash)
├── decor.js          # doodles + toggle (shared)
├── styles.css        # theme, brackets, pills, modals, doodles
├── script.js         # calculator logic
├── README.md
└── assets/
    ├── error-unequal.png   # placeholder: unequal lengths modal
    └── error-empty.png     # placeholder: empty input modal
```

## Run
Unzip, then double-click `index.html` (any modern browser). No build step.
Fonts load from Google Fonts when online; Georgia is the offline fallback.
Optional local server: `python3 -m http.server 8000` then open http://localhost:8000

## Swap the error media
1. Image: overwrite `assets/error-unequal.png` / `assets/error-empty.png` (keep the names, square works best).
2. Video: in `index.html`, find the `media-slot` of the modal and replace the `<img ...>` with
   `<video src="assets/error-empty.mp4" autoplay loop muted playsinline></video>`.
3. Message text lives in the same modal block (`.msg` and `.sub`).

## Edit the home screen
`index.html` → `<p class="group">BSIT 2-2N GROUP 3</p>`; a commented member-list example sits right below it.

## Notes
- Sidebar items are indicator-only; switch operations with the dark Home/Back button, then pick from the home screen.
- Doodles can be switched off with the "Doodles" button; they never receive pointer events.
