# Personal site

Plain HTML, CSS and JavaScript. Nothing to install or build.

## Put it online

1. On GitHub, create a public repository named exactly `YOUR-USERNAME.github.io`.
2. Choose **uploading an existing file** and drag in every file from this folder (the files, not the folder).
3. Commit. If the site is not live after a few minutes, open **Settings > Pages** and set the source to **Deploy from a branch**, `main`, `/ (root)`.

## Change things

| To change | Edit |
| --- | --- |
| Email, LinkedIn, GitHub, Scholar links | the `LINKS` block at the top of `script.js` |
| Portrait | add `photo.jpg` (4:5 crop works best) |
| Bio and "Now" | `index.html` |
| Projects | `research.html` (copy a `<details>` block) |
| Share a paper openly | add its PDF to this folder, then in `research.html` change that paper's `mailto:...` address to the PDF's file name and the link text to `Read the paper (PDF)` |
| CV page | `cv.html` |
| CV download | replace `Mahith-Vasudevan-Unni-CV.pdf`, keeping the same file name |
| Colours | the top of `style.css` |
| Animation softness, size, number of lines | `LAG`, `SPREAD` and `GAP` in `script.js` |

The fonts are Source Serif 4 and Source Sans 3 by Adobe, under the SIL Open Font License.
