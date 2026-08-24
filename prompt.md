# Prompt: digitize one claim form

Paste this whole file (or `/prompt.md`) into a Claude Code session, one form
at a time, with the source file available locally. It assumes the repo
already has the shared engine set up (`shared/`, `form.html`, `index.html`,
`forms/registry.js`, `SCHEMA.md`) — you are only ever adding a new
`forms/<slug>/` folder plus uncommenting one line in `forms/registry.js`.

---

You are digitizing one insurer's paper claim form so that filling in a web
form and clicking submit produces a completed PDF of the **exact original
form** — same layout, same printed text, same borders, same insurer
branding — with the answers stamped into the correct blanks. The form
itself must never be redrawn or recreated; you always stamp onto a copy of
the original file.

This repo already has a shared, generic engine that does the rendering and
PDF-filling for *any* form, driven entirely by a per-form `schema.js`. Read
`/SCHEMA.md` now — it's the complete field-type contract (`text`,
`checkbox`, `choice`, `signature`, `note`) and the exact shape `schema.js`
must have. Read `/forms/glass-claim/schema.js` as a worked example of a
finished, tested schema.

**Do not modify** `shared/*`, `form.html`, `index.html`, or any other
folder under `forms/` besides the one you're creating. If this form needs a
field type `SCHEMA.md` doesn't cover, stop and flag it — don't patch the
shared engine yourself, since that affects everyone else's forms too.

## The form you're digitizing

Check `/ASSIGNMENTS.md` for your row — it already has the source filename,
insurer, and the **exact slug** to use (matching the commented-out entry
already waiting for you in `forms/registry.js`). Use that slug as given;
don't invent your own, so the two stay in sync.

Source file: `<path to the file you were given>`
Slug: `<from ASSIGNMENTS.md>`
Insurer: `<from ASSIGNMENTS.md>`

## Process

### 0. If the source isn't already a PDF

A couple of the source files are `.doc`/`.docx`. Convert to PDF first —
don't try to measure coordinates out of a Word doc:

```
soffice --headless --convert-to pdf --outdir /tmp "<source file>"
```

(LibreOffice; install with `brew install --cask libreoffice` if you don't
have it.) If you don't have LibreOffice, open it in Word/Pages and export
as PDF instead. Either way, visually compare the exported PDF against the
original doc afterwards — check page breaks, tables, and any header/footer
didn't shift — before treating it as the source of truth.

### 1. Set up the folder

```
mkdir -p forms/<slug>
cp "<source pdf>" forms/<slug>/template.pdf
```

### 2. Measure — never eyeball coordinates from a screenshot alone

Use PyMuPDF (`pip install pymupdf` if missing) to get ground truth. Page
size and every label's position:

```python
import fitz
doc = fitz.open("forms/<slug>/template.pdf")
for i, page in enumerate(doc):
    print(i, page.rect)
    for w in page.get_text("words"):
        print(i, [round(v,1) if isinstance(v,float) else v for v in w])
```

Grid lines (many insurer forms draw borders as thin filled rectangles,
not stroked lines — check both):

```python
page = doc[0]
for d in page.get_drawings():
    for item in d["items"]:
        if item[0] == "re":
            r = item[1]
            print(round(r.x0,2), round(r.y0,2), round(r.x1,2), round(r.y1,2))
```

Classify the thin rectangles into vertical/horizontal grid lines (width < 1pt
= vertical, height < 1pt = horizontal) to get exact column/row boundaries —
this is far more reliable than reading label bounding boxes alone,
especially for tables, checkboxes, and multi-line label wraps.

### 3. Visually verify before trusting any number

Render the page (and zoomed crops of any ambiguous area) to PNG and actually
look at them — don't proceed on inferred coordinates alone:

```python
pix = page.get_pixmap(matrix=fitz.Matrix(2,2))
pix.save("/tmp/preview.png")
# for a tight area, e.g. a header table or a signature block:
pix = page.get_pixmap(matrix=fitz.Matrix(6,6), clip=fitz.Rect(x0, y0, x1, y1))
pix.save("/tmp/zoom.png")
```

Then view the PNG. This step caught real mistakes on the reference form —
a grid line that looked like a column divider turned out to be decorative,
and a signature line's true blank was one text-row lower than its label.
Don't skip it, especially around: multi-line label wraps, any row that's
taller than its neighbors (usually means 2 lines of answer, not 1), and
signature/declaration blocks (labels and blanks are often on separate
stacked lines, not the same line).

### 4. Decide each field's type

For every blank on the form, pick the right `SCHEMA.md` type:
- A single writable line/box → `text` (set `rows` to how many physical
  lines are available).
- A printed tick-box for yes/no → `checkbox`.
- A small set of printed options where the user picks one (or a few) →
  `choice`, with per-option `x`/`y`.
- A signature line → `signature`.
- Printed paragraph text with nothing to fill in (declarations, notes) →
  `note`.

Model every visible blank line as its own field, even ones that are part of
a visually "table-like" block — these forms are fixed layouts, not
dynamic tables, so you never need to build row-adding UI.

### 5. Write `forms/<slug>/schema.js`

Follow `SCHEMA.md` exactly. Set `insurer` to the name from `ASSIGNMENTS.md`
— that's what shows in the page header/footer instead of any hardcoded
branding. Group fields into `sections` matching the form's visual boxes,
top to bottom. Set `filenameField` to whichever field best identifies the
submitter (usually a name field). Only mark a field `required` if the
form's declaration genuinely depends on it — normally just: primary name,
signature, capacity/role, date. Everything else stays optional, exactly
like a blank paper line.

### 6. Register it

`forms/registry.js` already has a commented-out line for your form —
find it (matching your slug) and uncomment it, filling in `title`/`afTitle`/
`description` if they're not already right. Don't touch any other entry.

### 7. Test — for every field, not a sample of them

```
python3 -m http.server 8000
```

Open `http://localhost:8000/form.html?form=<slug>`. Fill in **every single
field** with realistic sample data (including every checkbox/choice option
and the signature pad), submit, and locate the downloaded PDF.

Render it back to images and actually inspect them:

```python
import fitz
doc = fitz.open("<downloaded pdf>")
for i, page in enumerate(doc):
    page.get_pixmap(matrix=fitz.Matrix(2,2)).save(f"/tmp/filled_p{i}.png")
```

Check every section for: text overlapping a printed label, text bleeding
outside its blank's borders, wrong page for a multi-page field, and
checkbox/choice marks landing off their printed box. Zoom into anything
that looks tight (declaration/signature blocks especially — see step 3).
Fix `schema.js` and re-test until every field is clean. Don't move on with
a known misalignment "close enough" — coordinates are cheap to fix now and
expensive to fix after 5 more forms copy the same mistake.

### 8. Definition of done

- [ ] `forms/<slug>/template.pdf` is the untouched original file
- [ ] `forms/<slug>/schema.js` covers every field on the form
- [ ] One entry added to `forms/registry.js`
- [ ] Filled a full test submission and visually verified every section of
      the output PDF — no overlaps, nothing off its blank, nothing on the
      wrong page
- [ ] Nothing outside `forms/<slug>/` and that one registry line was
      touched
- [ ] Updated your row in `ASSIGNMENTS.md` to `✅ Done`
