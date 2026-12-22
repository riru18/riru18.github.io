# ricardoruiz.tech

The career and resume site of **Ricardo Ruiz**: AI agents, workflow automation and data.

- Live at https://ricardoruiz.tech (GitHub Pages, root of `main`).
- Plain HTML, CSS and JavaScript. No build step, no third-party requests; fonts and images are in the repo.
- `resume.pdf` is served as is. Replace the file to update it.

## Editing

- Every text is in `index.html` twice, side by side: `<span lang="en">` and `<span lang="es">`. CSS shows the one that matches `<html lang>`. `?lang=es` or `?lang=en` opens the page in that language.
- The career line is drawn by `app.js` from the `data-from`, `data-to` and `data-lane` of each item in `#plot`. A job without `data-to` is current and shows in orange. Lane 0 is the main line; positive lanes go above it and negative ones below.
- `data-fit` on each achievement lists the roles it fits: `fde`, `agents`, `financial`, `analytics`.
- After changing `styles.css` or `app.js`, change the `?v=` date in `index.html` and `404.html`.
- The version before this design is the tag `pre-rediseno-2026-12-21`.
