# CHE2003 virtual labs

Virtual unit operations labs for CHE2003 Unit Operation Laboratory 1 (BEng Chemical Engineering, Level 3). A static site for GitHub Pages: no server, no build step.

| Unit | Lab | Path |
|---|---|---|
| 1 Transport phenomena | Plate-flow simulation, falling-ball viscometry, concentric-cylinder rheometry | `labs/unit1-transport-phenomena/` |
| 2 Mechanical separation | Sedimentation, dead-end and crossflow filtration, particle equivalent diameter | `labs/unit2-mechanical-separation/` |
| 3 Flow and pressure measurement | Orifice plate and Venturi meter | `labs/flow-measurement/` |
| 3 Flow and pressure measurement | Marcet boiler | `labs/marcet-boiler/` |
| 4 Liquid mixing | Scale-up, flow patterns and power, mixing time | `labs/unit4-liquid-mixing/` |

## How it works

- **Students** open the front page, enter their name and student ID, and pick a lab. Each lab's rig, analysis and post-lab quiz stay locked until the student scores at least the pass mark (70 % by default) on the pre-lab quiz. Retakes are allowed; the first score and attempt count are kept.
- **Score codes.** The "Score code" button gives a code holding the student's name, ID and best, first and attempt counts for every quiz. Students paste it into their lab report.
- **Instructor portal** (`/instructor/`): decode a whole class of codes at once and download CSV, change course settings, set up the optional Google Form, and turn on instructor preview (no locks) in your own browser.
- **Google Form (optional).** When set up in the portal, every quiz submission is also posted to a Google Form, so results collect in a Sheet.

All progress is stored in the student's browser (`localStorage`). Equipment sizes are typical textbook values, not the UTech rigs.

## Guides

- Student guide: `guide/students/`
- Instructor guide: `guide/instructors/` (first-time setup, collecting scores, Google Form, settings, lab notes, troubleshooting)

## Settings and security

Course settings live in `config.js`. The portal saves them by committing to this repository with a fine-grained GitHub token (Contents: read and write) that stays in the instructor's browser, so only people with write access to the repository can change them. Everything on a GitHub Pages site is public, including `config.js`: the score-code key stops casual editing of codes, but a student who reads the source could forge one. Treat codes as a convenience check, not proof.

## Run locally

Open `index.html` directly, or run `python3 -m http.server` in this folder and browse to http://localhost:8000.

## Adding a lab

1. Put the page at `labs/<name>/index.html`.
2. In its `<head>`, add `<script src="../../config.js"></script>` and `<script src="../../assets/che2003.js" data-lab="<id>"></script>`.
3. Add the lab to `LABS` in `assets/che2003.js` (unit, title, path, pre-lab hash, and CSS selectors to lock).
4. Call `CHE.score('<id>', 'pre' | 'post', score, total)` when a quiz is submitted.
