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
}
```

The engine wraps and shrinks text to fit `rows.length` lines within
`x1 - x0`; if it still doesn't fit at `floorSize` it never truncates —
the last line absorbs the overflow. Never make a field required unless
the paper form's declaration genuinely depends on it (name, signature,
capacity, date) — everything else should stay optional, matching a blank
paper line.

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

## Multi-page forms

Just set `page` (zero-indexed) on each field. `rows`/`x0`/`x1`/`bottom` etc.
are always relative to that field's own page.

## Registering a finished form

Add one entry to `forms/registry.js` — that's what makes it show up on the
landing page (`index.html`). Don't edit anyone else's entry in that file.
