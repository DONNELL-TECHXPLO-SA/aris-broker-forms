# Claim Form Filler

A small static site that reproduces insurers' paper claim forms exactly —
currently 18 forms across Old Mutual, Guardrisk, Bryte, HDI, Sintelum,
Santam, AIG, Charter Risk, Saws Capital Alliance, and Horizon. A client
fills in a web form and clicking submit generates a PDF of the **original
form**, with their answers stamped into the correct blanks — the form itself
is never redrawn or altered, so the output is pixel-identical to the paper
version, just completed.

Built to scale to many forms from many insurers: one shared rendering/fill
engine, and each form is just a folder with the original PDF plus a
coordinate map. See `ASSIGNMENTS.md` for who's building which form and
`prompt.md` for the process.

## Structure

```
index.html            landing page listing every form in forms/registry.js
form.html             generic form page — renders whichever form is in ?form=<slug>
SCHEMA.md             the schema.js contract (field types, coordinate format)
prompt.md             step-by-step playbook for digitizing one more form
ASSIGNMENTS.md         who's building which form

shared/
  styles.css
  form-renderer.js     builds the on-screen inputs from a form's schema.js
  fill-engine.js       stamps submitted data onto that form's template.pdf
  signature.js         canvas signature pad
  vendor/pdf-lib.min.js

forms/
  registry.js          list of forms shown on the landing page
  glass-claim/
    template.pdf       the original PDF, untouched
    schema.js          coordinate map + section/field labels for this form
  <next-form>/
    template.pdf
    schema.js
  ...
```

Adding a new form never touches `shared/`, `form.html`, or `index.html` —
see `prompt.md` for the full process, and `SCHEMA.md` for the exact
`schema.js` format.

## Running it

The page `fetch()`es each template PDF, so it must be served over
`http(s)://`, not opened as a `file://` URL:

```
python3 -m http.server 8000
```

then open `http://localhost:8000/index.html`.

## Deploying

Upload the whole folder to any static host (Netlify, Vercel, GitHub Pages,
your own server). No build step, no backend.
