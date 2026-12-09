# Coding Digital Companion

A static website built from the Year 9 and Year 10 Coding course resources (lesson slides, tutorials, exercises, projects, tests and exams):

- **Year 9:** 09ICSP Coding Spark (Semester 1: HTML, CSS and JavaScript websites; Arduino C++ electronics with LED strips) and 09ICIG Coding Ignite (Semester 2: 3D games in Unity)
- **Year 10:** 10ICOU Coding Unleashed (Semester 1: advanced JavaScript and web development) and 10ICOR Coding Realms (Semester 2: 2D games in Unity)

It is a separate site from the Science Digital Companion, and isn't linked to it, but it is built the same way and follows the same design.

## Opening the site

Open `index.html` in any browser. No server is needed. Some external links, such as Google Drive starter files, need a school login. To publish the site, copy the whole `Website` folder (minus `_source` if you like) to any web host, SharePoint/Teams site or LMS that serves HTML files.

- **Home page** (`index.html`): choose a semester (Yr 9 Sem 1, Yr 9 Sem 2, Yr 10 Sem 1, Yr 10 Sem 2), continue where you left off, open the Getting Started chapter (welcome, installing Unity, publishing a game), see **Profiles and saved progress** (profiles, export, import or reset) and the **Themes** panel (see **Styles and themes** below).
- **Semester pages** (`icsp.html`, `icig.html`, `icou.html`, `icor.html`): one per semester course, with only that semester's topics and tests. `year9.html` and `year10.html` now just redirect to the home page.
- **About** (`about.html`): what the site is, credits (built by James Vo), the copyright statement (all course content © Camberwell Grammar School, all rights reserved, used with permission), credits for third-party game assets, and how saved data works. Every page's footer links to it. The author and owner are set by `AUTHOR` and `OWNER` in `_source/build.py`.
- **Chapter pages** (`web-1.html`, `ss-3.html` …): one page per lesson, tutorial or project. The sidebar lists only the chapters of the current topic, plus links to Home and the semester page; Previous/Next links stay within the semester.
- **Code playground** (`playground.html`, script `assets/playground.js`): a free HTML/CSS/JavaScript workspace with `index.html`, `style.css` and `script.js` tabs, a live preview, a console, and any number of projects saved in localStorage (`cgscode-playground`). Projects can be duplicated, downloaded as one `.html` file and opened again. It's linked from the top bar, the home page and every semester page.
- **Code**: every code block has syntax highlighting and a **Copy** button. HTML, CSS and JavaScript examples marked **Try it** open an editor that runs the code on the page; edited code is saved on the device.
- **Exercises** are checklists of steps that students tick off, often with a model solution to reveal. **Revision checklists** for each semester's tests and exam link to the relevant lessons.
- **Practice questions** are marked when the student clicks **Check answer** (multiple choice, true/false, matching, fill-the-blank, dropdowns). For written answers and code, the student compares their answer with the model answer.
- **Tests & exams** (`test-*.html`): 15 past theory tests, exams and practice papers. Students can check as they go, or sit the paper in exam conditions with a timer and then mark it. Auto-marked questions score themselves; written answers are self-marked against the model answer and marking guide. Scores are saved and shown on the semester pages.
- **Saved progress**: everything is kept in the browser's localStorage (keys starting `cgscode-`): answers, self-marks, ticked steps, edited code, chapters finished, test scores, timers, playground projects and the theme. Nothing is sent anywhere. Students can export it to a file and import it on another device.
- **Profiles** (`assets/profiles.js`): several people can use the site in one browser, each with their own profile (progress and theme). Profiles are added, renamed, switched, deleted and exported on the home page; the profile in use is shown in the top bar once there is more than one. **Export** saves one profile, or all of them, as a JSON file (`{"app", "version": 2, "profiles": [{"name", "data"}]}`); **Import a file** adds the profiles in it, or replaces the progress of the profile in use. Older single-progress files (version 1) still import. The profile in use keeps its data in the normal `cgscode-` keys; the others are stored as snapshots under `cgscode:profile:<id>`, listed in `cgscode:profiles`.

## Styles and themes

The site has two styles, chosen with the **New style / Legacy style** button beside the Themes heading on the home page:

- **New style** (the default, `assets/gallery.css`): the site as a museum. Each course has its own colour, which fills its course page, chapter labels and the sidebar's route line (stations fill in as chapters are seen and finished). It uses the Archivo and Atkinson Hyperlegible Next fonts (in `assets/fonts`) and has its own themes: Gallery, Concrete, Specimen, After hours, Planetarium and High contrast. Students can also use one colour everywhere, change the text size and reduce animations. The animations also switch off when the device asks for reduced motion.
- **Legacy style** (`assets/style.css`): the original look, with its original presets and custom colours, corner radius and borders.

`assets/theme.js` loads both stylesheets and turns one off before the page is drawn. The choice is saved in localStorage: `cgscode-style`, `cgscode-gallery` (new-style theme) and `cgscode-theme` (legacy theme). Course colours are set near the top of `gallery.css` (`course zones`).

## Editing content

All content lives in `_source/content/*.txt` (one file per topic) and `_source/tests/*.txt` (one file per paper). After editing, rebuild:

```
python _source/build.py
```

The build prints each topic's chapter and question count, plus warnings (for example, a missing image). Images live in `img/<topic>/` and `img/tests/`. `_source/syncimg.py <folder>` copies any newly referenced images across from the folder of extracted source images.

See `_source/FORMAT.md` for the content format.
