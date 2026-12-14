# CHE2003 virtual labs

Virtual unit operations labs for CHE2003 Unit Operation Laboratory 1 (BEng Chemical Engineering, Level 3). A static site for GitHub Pages: no server, no build step.

| Unit | Lab | Path |
|---|---|---|
| 1 Transport phenomena | Plate-flow simulation, falling-ball viscometry, concentric-cylinder rheometry | `labs/unit1-transport-phenomena/` |
| 2 Mechanical separation | Sedimentation, dead-end and crossflow filtration, particle equivalent diameter | `labs/unit2-mechanical-separation/` |
| 3 Flow and pressure measurement | Flow measuring apparatus: Venturi, orifice, rotameter, enlargement and bend | `labs/flow-measurement/` |
| 3 Flow and pressure measurement | Marcet boiler | `labs/marcet-boiler/` |
| 3 Flow and pressure measurement | Laminar and turbulent pipe flow (Exercise 8) | `labs/pipe-friction/` |
| 3 Flow and pressure measurement | Centrifugal pump characteristics (Exercise 9) | `labs/centrifugal-pump/` |
| 4 Liquid mixing | Scale-up, flow patterns and power, mixing time | `labs/unit4-liquid-mixing/` |

## How it works

- **Students** open the front page, enter their name and student ID, and pick a lab. Each lab's rig, analysis and post-lab quiz stay locked until the student scores at least the pass mark (70 % by default) on the pre-lab quiz. Retakes are allowed; the first score and attempt count are kept.
- **Submitting scores.** When a quiz's best score reaches the submit mark (70 % by default), the student presses "Submit to instructor". The best score, first score and attempt count are posted to the instructor's Google Sheet through a small Apps Script web app (script text and setup in the portal). Unsent submissions are queued and retried.
- **Instructor portal** (`/instructor/`): a live gradebook laid out like an LMS grade export (optionally merged into the instructor's own export), Excel/CSV download, gradebook setup, course settings, and instructor preview (no locks).

Readings and lock status are stored in the student's browser (`localStorage`). The flow measuring apparatus follows the UTech handout; other labs use typical textbook equipment sizes.

## Guides

- Student guide: `guide/students/`
- Instructor guide: `guide/instructors/` (gradebook setup, grading, settings, lab notes, troubleshooting)

## Settings and security

Course settings live in `config.js`. The portal saves them by committing to this repository with a fine-grained GitHub token (Contents: read and write) that stays in the instructor's browser, so only people with write access to the repository can change them. Everything on a GitHub Pages site is public, including `config.js` and the gradebook web app link, so a determined student could post a made-up submission. Reading grades needs the instructor's gradebook key, which is kept in the Apps Script and the instructor's browser only.

## Run locally

Open `index.html` directly, or run `python3 -m http.server` in this folder and browse to http://localhost:8000.

## Adding a lab

1. Put the page at `labs/<name>/index.html`.
2. In its `<head>`, add `<script src="../../config.js"></script>` and `<script src="../../assets/che2003.js" data-lab="<id>"></script>`.
3. Add the lab to `LABS` in `assets/che2003.js` (unit, title, path, pre-lab hash, and CSS selectors to lock).
4. Call `CHE.score('<id>', 'pre' | 'post', score, total)` when a quiz attempt is complete.
