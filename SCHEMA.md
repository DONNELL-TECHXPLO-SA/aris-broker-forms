# Form schema contract

Every form lives in `forms/<slug>/` and consists of exactly two files:

```
forms/<slug>/template.pdf   <- the untouched original PDF, exactly as supplied
forms/<slug>/schema.js      <- sets window.FORM_SCHEMA = { ... }
```

`shared/form-renderer.js` turns `FORM_SCHEMA` into the on-screen inputs, and
`shared/fill-engine.js` uses the same schema to stamp the submitted answers
onto a copy of `template.pdf`. **Nothing else needs to change per form** —
if the schema is right, the form just works.

## Top-level shape

```js
window.FORM_SCHEMA = {
  id: 'glass-claim',          // MUST match the folder name under forms/
  insurer: 'Old Mutual',      // shown in the page header/footer and on the landing-page card
  title: 'Glass Claim Form',
  afTitle: 'Glas-Eisvorm',    // optional — second-language title, omit if the form is single-language
  description: 'MUFED 1148 7/00',   // optional — shown under the form title and on the landing-page card
  templateFile: 'template.pdf',     // filename inside this form's folder
  filenameField: 'insuredName',     // id of the field used to build the downloaded PDF's filename

  sections: [
    { id: 'insured', title: 'Insured', afTitle: 'Versekerde' },
    // ... one per visual section/box on the paper form, top to bottom
  ],

  fields: [ /* see below */ ],
};
```

## Fields

Every field needs a globally-unique `id` (used as the HTML input name and the
PDF-fill data key) and a `section` (must match a `sections[].id`).

All coordinates are in **PDF points, top-down** (y = distance from the top of
the page — NOT the native bottom-up PDF convention). The engine flips it for
you using each page's actual height, so multi-page forms with different page
sizes are fine.

### `type: 'text'` (default — covers single- and multi-line blanks)

```js
{
  id: 'insuredName', section: 'insured',
  label: 'Name', afLabel: 'Naam',
  type: 'text',
  required: true,             // optional
  page: 0,                    // optional, zero-indexed, defaults to 0
  x0: 237, x1: 401,           // left/right edges of the blank
  rows: [156.72],             // one entry per available line: the TOP-DOWN y of that line's bottom border
  multiline: false,           // set true (or just give rows.length > 1) to render a <textarea>
  startSize: 8.5,             // optional font-size ceiling (engine default: 8.5)
  floorSize: 5.5,             // optional font-size floor before the engine stops shrinking (default: 5.5)
  placeholder: 'e.g. ...',    // optional
  maxLength: 2,               // optional HTML maxlength — set this on any field whose printed
                               // blank is a fixed-width cell (DD/MM/YY boxes, single-char codes)
                               // so a too-long answer can't overflow past the box
  inputMode: 'numeric',       // optional input mode hint ('numeric', 'tel', etc.)
  pattern: '[0-9]{1,2}',      // optional HTML pattern for extra validation
  align: 'center',            // optional — center text in the box instead of left-aligning.
                               // Use this on any narrow fixed-width cell meant to hold a short
                               // value (a single-/double-digit day or year box, a postal code,
                               // a single-letter code) so it sits centered with visible margin
                               // from both edges — never flush left, never crossing into the
                               // next box. Leave wide free-text blanks left-aligned (the default).
  lineGap: 1.5,                // optional override for how far above `rows[]` the text baseline
                               // sits (engine default: 5.5). The default assumes rows[] marks a
                               // table cell's BOTTOM BORDER (text floats a few pt above it, as
                               // labels do in a bordered cell). Some forms — typically Word-doc
                               // conversions with plain underlines instead of table grids —
                               // measure rows[] off the drawn underline itself, meant to be
                               // written ON like handwriting. Those need a small gap like 1.5,
                               // not 5.5, or the text visibly floats above the line instead of
                               // sitting on it. Set once per field, or set `defaultLineGap` at
                               // the schema root (see below) if every field on the form uses
                               // underlines rather than table borders.
}
```

The engine wraps and shrinks text to fit `rows.length` lines within
`x1 - x0`; if it still doesn't fit at `floorSize` it never truncates —
the last line absorbs the overflow. That's fine for a generous free-text
line, but for a narrow fixed-width cell (a DD/MM/YY box, a single-letter
code) it lets an over-long answer visibly overflow the printed box — set
`maxLength` on those fields instead of relying on shrink-to-fit. Never make
a field required unless
the paper form's declaration genuinely depends on it (name, signature,
capacity, date) — everything else should stay optional, matching a blank
paper line.

### Checkbox/choice mark size on small printed boxes

`markSize` (used by both `checkbox` and `choice`) defaults to 9. The engine
centers the "X" mark on the box's measured center point on both axes, but
if the printed box is smaller than roughly 9pt square, the default mark
will still be too big for it — set `markSize` down (e.g. `6`) to match the
box's actual measured size, the same way you'd tune `startSize`/`floorSize`
for a narrow text cell.

### `defaultLineGap` (schema root, optional)

Sets the default `lineGap` (see above) for every `text` field on the form
that doesn't specify its own. Use this once, at the top of `schema.js`
alongside `id`/`insurer`/`title`, for forms whose blanks are plain drawn
underlines rather than table-cell borders — check which convention a form
uses by rendering a filled test PDF and looking at whether text sits on
the line or floats a few points above it, per `prompt.md` step 7, before
assuming the 5.5pt default is right.

### `type: 'checkbox'` (single yes/no box)

```js
{
  id: 'agreesToTerms', section: 'declaration',
  label: 'I agree', afLabel: 'Ek stem saam',
  type: 'checkbox',
  page: 0,
  x: 300, y: 400,       // top-down point where an "X" is drawn when checked
  markSize: 8,          // optional
}
```

### `type: 'choice'` (pick one — or several, with `multi: true` — of several printed boxes)

```js
{
  id: 'crackedOrShattered', section: 'glass',
  label: 'Cracked or shattered?', afLabel: 'Gekraak of heeltemal verpletter?',
  type: 'choice',
  multi: false,          // true renders checkboxes instead of radio buttons
  options: [
    { value: 'cracked',   label: 'Cracked',   afLabel: 'Gekraak',            x: 300, y: 400 },
    { value: 'shattered', label: 'Shattered', afLabel: 'Heeltemal verpletter', x: 360, y: 400 },
  ],
}
```

Each option needs its own `x`/`y` — wherever its printed box/tick-mark sits.

### Interactive source PDFs: `acroField`

Most source PDFs are flat/scanned and have nothing to fill programmatically —
that's why `checkbox`/`choice` mark an X at printed coordinates. A few source
PDFs (e.g. Guardrisk's) are themselves interactive AcroForms with real
widgets. Those widgets repaint their own "off"/default appearance on top of
the page on every render, so an X or text drawn at their coordinates is
invisibly hidden underneath — check this early with a quick filled-and-
rerendered test if a source PDF looks like it might be a fillable form.

If a field's real, corresponding PDF form-field name is known (inspect with
PyMuPDF's `page.widgets()` — see each widget's `.field_name`), add `acroField`
to select that PDF field's own value via pdf-lib's form API instead of
drawing on the page, giving the form's native selected/checked/dropdown-text
appearance:

```js
// checkbox — real AcroForm checkbox field:
{ id: 'agreesToTerms', section: 'declaration', type: 'checkbox',
  acroField: 'Check1', x: 300, y: 400 }   // x/y kept as a manual-drawing fallback

// choice — real AcroForm radio group: each option needs its own acroValue
// (the widget's "on" export name, from widget.button_states() in PyMuPDF)
{ id: 'premisesOccupied', section: 'occurrence', type: 'choice',
  acroField: 'Group109',
  options: [
    { value: 'yes', label: 'Yes', acroValue: 'Choice3', x: 501, y: 416 },
    { value: 'no',  label: 'No',  acroValue: 'Choice4', x: 550, y: 416 },
  ] }

// text — real AcroForm dropdown/combobox field (value must be one of its options):
{ id: 'otherInsuranceYesNo', section: 'other', type: 'text',
  acroField: 'Dropdown53', x0: 352, x1: 578, rows: [175] }
```

`acroField` is optional and additive — a field without it behaves exactly as
documented above. If the named field doesn't exist on the template, or the
value isn't one of that field's real options, the engine silently falls back
to the manual `x`/`y`/`rows` drawing, so keep those as a real fallback rather
than leftover dead coordinates.

### `type: 'signature'`

```js
{
  id: 'insuredSignature', section: 'declaration',
  label: "Insured's Signature", afLabel: 'Versekerde se Handtekening',
  type: 'signature',
  required: true,
  page: 0,
  x0: 120, x1: 270, bottom: 752, height: 20,   // the box the signature image is scaled into
}
```

`bottom` is the top-down y of the box's bottom edge. The engine renders a
canvas signature pad for this field and embeds the drawn PNG, scaled to fit
inside the box (aspect-preserved).

### `type: 'note'` (static/printed text — no input, nothing gets stamped)

Use this for a form's declaration paragraph or any other block of printed
text that isn't a field to fill in:

```js
{ id: 'declarationNote', section: 'declaration', type: 'note',
  label: 'I/We declare that ... truly made.',
  afLabel: 'Ek/Ons verklaar dat ... afgelê is.' }
```

## Conditional fields

Some forms only need a follow-up field when a specific answer was given
("If No, please provide details of the owner", "If Yes, what station?").
Add `showIf` to that follow-up field:

```js
{ id: 'ownerOfGoods', section: 'cargo', label: 'Are You the Owner of the Goods?',
  type: 'choice', options: [{ value: 'yes', label: 'Yes', x: 331, y: 595 }, { value: 'no', label: 'No', x: 355, y: 595 }] },
{ id: 'ownerDetails', section: 'cargo', label: 'If No, Details of the Owner',
  type: 'text', x0: 230, x1: 558, rows: [631.9],
  showIf: { field: 'ownerOfGoods', equals: 'no' } },
```

`showIf.field` names the controlling field's `id`; `showIf.equals` is the
value that must be currently selected/typed for this field to show (use
`showIf: { field: '...', oneOf: ['a', 'b'] }` for more than one qualifying
value). The dependent field starts hidden on page load and toggles live as
the controlling field changes — implemented in
`shared/form-renderer.js`'s `setupConditionalFields`. Whenever a
conditional field goes back to hidden, its value is cleared automatically,
so an answer typed while the condition was met can't silently linger and
get stamped onto the generated PDF after the user changes their answer.
This works for a controlling field of any type (`choice`, `checkbox`,
`text`) — the follow-up field is what carries `showIf`, not the controller.

## Repeatable row groups

Some forms have a fixed table of identical rows for listing an unknown
number of things (property items, passengers, other vehicles) — often 20+
physical rows on the page even though most claimants only need 2 or 3. Add
`repeat: { group: '<groupName>', row: <n> }` to every field belonging to
one column of that table, one field-set per physical row, same as any other
field (still one `id`/`x0`/`x1`/`rows` per printed cell — `repeat` doesn't
replace normal coordinates, it's an extra rendering hint):

```js
{ id: 'propertyItem1Number', section: 'propertyList', label: 'Number',
  type: 'text', page: 2, x0: 32, x1: 103, rows: [98.0],
  repeat: { group: 'propertyItem', row: 1 } },
{ id: 'propertyItem1Description', section: 'propertyList', label: 'Description of Property',
  type: 'text', page: 2, x0: 110, x1: 418, rows: [98.0],
  repeat: { group: 'propertyItem', row: 1 } },
// ...same two fields again with row: 2, row: 3, ... up to however many
// physical rows the printed table actually has (that count becomes the cap).
```

`shared/form-renderer.js` renders every field sharing a `repeat.group` as a
single growable list — one row of inputs visible at a time, with a
"+ Add item" button to reveal the next row and a "Remove" button per row —
instead of showing every row up front. The cap is automatic: it's just however
many distinct `row` numbers you defined, which should match the number of
blanks physically on the page (never invent more rows than the paper form
has). `shared/fill-engine.js` needs no changes for this — unrendered rows
simply have no corresponding input, so they're skipped when the PDF is
built, exactly like any other untouched optional field.

Generate these with a small loop in your `schema.js` (see
`forms/charter-risk-property-loss-damage-claim/schema.js` for a worked
example) rather than hand-writing dozens of near-identical field objects.

## Multi-page forms

Just set `page` (zero-indexed) on each field. `rows`/`x0`/`x1`/`bottom` etc.
are always relative to that field's own page.

## Registering a finished form

Add one entry to `forms/registry.js` — that's what makes it show up on the
landing page (`index.html`). Don't edit anyone else's entry in that file.
