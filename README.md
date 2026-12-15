# CHE2003 virtual labs

Virtual unit operations labs for CHE2003 Unit Operations Laboratory 1 (BEng Chemical Engineering, Level 3). A static site for GitHub Pages with no server and no build step. It can be installed as an app (PWA) on phones, tablets and laptops.

Each lab has its own manual, laid out like the UTech lab sheets, and its own pre-lab and post-lab quizzes. The pre-lab quiz opens after the student confirms they have read the manual. The rig opens after they pass the pre-lab quiz.

| Unit | Exercise | Lab | Path |
|---|---|---|---|
| 1 Transport phenomena | 1.1 | Momentum transport simulation | `labs/u1-momentum-simulation/` |
| | 1.2 | Falling-ball viscometry | `labs/u1-falling-ball-viscometer/` |
| | 1.3 | Rheometry (concentric-cylinder viscometer) | `labs/u1-rheometry/` |
| 2 Mechanical separation | 2.1 | Sedimentation | `labs/u2-sedimentation/` |
| | 2.2 | Membrane filtration | `labs/u2-filtration/` |
| | 2.3 | Particle size and equivalent diameter | `labs/u2-particle-size/` |
| 3 Flow and pressure measurement | 4 | Flow measuring apparatus | `labs/flow-measurement/` |
| | 1 | Marcet boiler | `labs/marcet-boiler/` |
| | 8 | Laminar and turbulent flow in a pipe | `labs/pipe-friction/` |
| | 9 | Centrifugal pump characteristics | `labs/centrifugal-pump/` |
| 4 Liquid mixing | 4.1 | Mixing scale-up | `labs/u4-scale-up/` |
| | 4.2 | Flow patterns, power consumption and mixing time | `labs/u4-power-mixing/` |

Every lab's manual is at `<lab path>manual/`.

## How it works

- **Students** sign in on the front page with their name, student ID and the class code from their instructor (for example `SYM-25S2-K7Q`). The class decides which labs they see, when each opens and closes, and the pass marks.
- **Scores.** Once a quiz's best score reaches the class's submit mark, the student presses "Submit to instructor". The submission goes to the course gradebook, a Google Sheet behind an Apps Script web app owned by the course owner. Unsent submissions are queued and retried.
- **Instructor portal** (`/instructor/`, linked as "Instructor login" on the front page): each instructor logs in with a code. The Apps Script checks the code, not the website. Instructors manage their classes (lab release, open/close dates, pass marks) and read a gradebook laid out like an LMS export, with Excel download. The course owner also issues and revokes instructor codes, starts a new term (archiving the old submissions to their own tab), and edits site settings. The instructor guide is served by the gradebook after login.

Readings, manual confirmations and quiz attempts are stored on the student's device (`localStorage`).

## Settings and security

`config.js` holds only public site settings (course title, default marks, the gradebook web-app link). The portal saves it through a fine-grained GitHub token kept in the owner's browser. The gradebook script is **not** in this repository: the owner keeps it privately and sets their own owner code in it. Instructor codes are stored as salted hashes. Everything on a GitHub Pages site is public, so quiz locks run in the browser and a determined student could get round them. Treat the quizzes as low-stakes.

## Offline app

`sw.js` caches every student page. After changing any page, run `python3 tools/make-sw.py` so installed apps pick up the change. Install instructions for students are at `guide/install/`.

## Run locally

Run `python3 -m http.server` in this folder and browse to http://localhost:8000.

## Adding a lab

1. Put the page at `labs/<name>/index.html` and its manual at `labs/<name>/manual/index.html` (copy an existing manual page).
2. In the lab's `<head>`, add `<script src="../../config.js"></script>` and `<script src="../../assets/che2003.js" data-lab="<id>"></script>`.
3. Add the lab to `LABS` in `assets/che2003.js`: unit, number, title, path, pre-lab hash, the quiz container to lock until the manual is read, and the parts to lock until the pre-lab is passed.
4. Call `CHE.score('<id>', 'pre' | 'post', score, total)` when a quiz attempt is complete.
5. Run `python3 tools/make-sw.py`.
