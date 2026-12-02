# Street Cricket Points Table

A lightweight, mobile-friendly web application built with plain HTML, CSS, and JavaScript that dynamically calculates and displays a street cricket tournament points table from a JSON data file.

## Live Demo
- **Preview:** https://pothuteja.github.io/street-cricket-points-table/

## Features
- **Dynamic JSON-Driven Data:** All teams and match results live in `data/matches.json`. Updating the JSON file automatically updates the points table, match list, and team selector with no code changes.
- **Automated Standings Calculation:** Computes Matches Played (P), Won (W), Lost (L), Tied (T), Run Difference (RD), and Points (Win = 2, Tie = 1, Loss = 0).
- **Multi-Level Sorting:** Sorts teams by Points (descending), then Run Difference (descending), then Team Name (alphabetical), with teams that have not played placed at the bottom.
- **Strict Missing-Data Handling:** Matches with an empty or `null` score are flagged as `"no data"` and excluded from calculations (never treated as `0`). Teams with zero matches display `"no data"` for all statistics.
- **2-Step Browser-Only Onboarding:** Prompts first-time visitors for their nickname and favourite team, stores preferences in `localStorage`, and highlights their chosen team in the standings.
- **Responsive Design:** Adapts cleanly to mobile screens with horizontal scroll support for the table.

## How to Run Locally
Because the app loads `data/matches.json` using the browser `fetch()` API, it must be served over HTTP rather than opened directly via `file://`.

1. Clone the repository:
   ```bash
   git clone [https://github.com/pothuteja/street-cricket-points-table.git](https://github.com/pothuteja/street-cricket-points-table.git)
   cd street-cricket-points-table

2. Start a local static server using any of the options below:
   ```bash
   VS Code: Install the Live Server extension, right-click index.html, and select Open with Live Server.

   Python 3: Run python -m http.server 8000 and open http://localhost:8000.

   Node.js: Run npx serve . and open the URL shown in the terminal.

3. AI Tools Used
   ```bash
    Gemini: Used for initial project scaffolding, responsive CSS layout, and edge-case review.   
4. One Thing I Checked and Fixed Myself
   ```bash
   In JavaScript, Number(null) and Number("") both coerce to 0, which would falsely count an incomplete match as a 0-run innings and corrupt both points and run difference. I verified this edge case against Match #9 (scoreB: null) by enforcing a strict isValidScore() check so missing scores are always labeled "no data" and excluded from all calculations, and confirmed that the 5th team with zero matches sorts below active teams with "no data" in every stat column.