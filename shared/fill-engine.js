// Generic engine: loads a form's template PDF and stamps the submitted data onto it
// at the coordinates given in that form's schema.js. The template is never redrawn --
// only text/marks/images are added on top of a copy of it. See SCHEMA.md for the
// field-type contract this reads.

function wrapToWidth(font, size, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? current + ' ' + word : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function linesFitWidth(font, lines, size, maxWidth) {
  return lines.every((line) => font.widthOfTextAtSize(line, size) <= maxWidth);
}

// Fits `text` into `maxLines` lines within `maxWidth`, shrinking font size as needed.
// Never drops content: if it still doesn't fit at the floor size, the final line
// absorbs the remainder rather than truncating it.
function fitTextBlock(font, text, maxWidth, maxLines, startSize, floorSize) {
  text = (text || '').trim();
  if (!text) return { size: startSize, lines: [] };
  for (let size = startSize; size >= floorSize; size -= 0.25) {
    const lines = wrapToWidth(font, size, text, maxWidth);
    // wrapToWidth always puts at least one (possibly overlong) word on a line even
    // if it doesn't fit, so a single unbroken token (a VIN, a plate with no spaces)
    // can satisfy the line-count check at the starting size without ever being
    // measured against maxWidth. Require the rendered width to actually fit too,
    // so those tokens keep shrinking toward floorSize like any other text does.
    if (lines.length <= maxLines && linesFitWidth(font, lines, size, maxWidth)) return { size, lines };
  }
  const lines = wrapToWidth(font, floorSize, text, maxWidth);
  if (lines.length > maxLines) {
    const head = lines.slice(0, maxLines - 1);
    const tail = lines.slice(maxLines - 1).join(' ');
    head.push(tail);
    return { size: floorSize, lines: head };
  }
  return { size: floorSize, lines };
}

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

const DEFAULT_START_SIZE = 8.5;
const DEFAULT_FLOOR_SIZE = 5.5;
const LINE_GAP = 5.5; // space above each row's bottom border, matches printed labels' baseline
// (measured directly off the printed baselines in all three templates: consistently ~5.2-5.6pt
// above the row's bottom border, not the ~3.5pt this used to assume)

// Some source PDFs are themselves interactive AcroForms (real radio/checkbox/dropdown
// widgets), not just printed lines. Those widgets repaint their own "off"/default
// appearance on top of the page content on every render, so anything drawn at their
// coordinates via drawText/drawImage is invisibly hidden underneath them. When a field
// in schema.js names the real PDF field via `acroField` (see SCHEMA.md), this selects
// that field's own value through pdf-lib's form API instead of drawing on the page —
// giving the form's own native selected/checked appearance. Returns false (and changes
// nothing) if there's no AcroForm, the named field doesn't exist, or the value isn't
// one of that field's real options, so callers can fall back to manual drawing.
function applyAcroField(form, name, value) {
  if (!form || !name || value === undefined || value === null || value === '') return false;
  try {
    const field = form.getField(name);
    if (typeof field.select === 'function') {
      field.select(value);
      return true;
    }
    if (typeof field.check === 'function' && typeof field.uncheck === 'function') {
      if (value) field.check();
      else field.uncheck();
      return true;
    }
  } catch (e) {
    // Named field missing, or value isn't one of its real options — fall back to manual drawing.
  }
  return false;
}

async function buildFilledPdf(schema, data, slug) {
  const { PDFDocument, StandardFonts, rgb } = PDFLib;

  const templateUrl = `forms/${slug}/${schema.templateFile}`;
  const templateBytes = await fetch(templateUrl).then((r) => {
    if (!r.ok) throw new Error(`Could not load ${templateUrl} (${r.status})`);
    return r.arrayBuffer();
  });

  const pdfDoc = await PDFDocument.load(templateBytes);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const ink = rgb(0.05, 0.09, 0.35);
  let form = null;
  try {
    form = pdfDoc.getForm();
  } catch (e) {
    form = null; // no AcroForm in this template — acroField-backed fields just fall back
  }

  const pageCache = new Map();
  const pageFor = (index) => {
    const i = index || 0;
    if (!pageCache.has(i)) pageCache.set(i, pdfDoc.getPage(i));
    return pageCache.get(i);
  };

  for (const field of schema.fields || []) {
    if (field.type === 'note') continue; // static/printed text, nothing to stamp

    const page = pageFor(field.page);
    const pageHeight = page.getHeight();
    const raw = data[field.id];

    // drawText's y is the glyph's BASELINE, but field.x/field.y (and opt.x/opt.y) mark the
    // printed box's CENTER — an "X" has no descender, so its baseline sits ~0.36*size below
    // that center. Nudging both axes by that same fraction keeps the mark centered in the
    // box (and off its borders) regardless of box size, instead of just approximating the
    // horizontal center and drawing the baseline AT the vertical center (which pushes the
    // whole glyph, and its visual center, above the box).
    if (field.type === 'checkbox') {
      if (field.acroField && applyAcroField(form, field.acroField, !!raw)) continue;
      if (!raw) continue;
      const size = field.markSize || 9;
      page.drawText('X', { x: field.x - size * 0.35, y: pageHeight - field.y - size * 0.36, size, font, color: ink });
      continue;
    }

    if (field.type === 'choice') {
      const selected = Array.isArray(raw) ? raw : [raw].filter(Boolean);
      if (field.acroField) {
        const opt = (field.options || []).find((o) => selected.includes(o.value) && o.acroValue);
        if (opt && applyAcroField(form, field.acroField, opt.acroValue)) continue;
      }
      (field.options || []).forEach((opt) => {
        if (!selected.includes(opt.value)) return;
        const size = field.markSize || 9;
        page.drawText('X', { x: opt.x - size * 0.35, y: pageHeight - opt.y - size * 0.36, size, font, color: ink });
      });
      continue;
    }

    if (field.type === 'signature') {
      if (!raw) continue; // raw is a data: URL PNG here
      const pngBytes = dataUrlToBytes(raw);
      const pngImage = await pdfDoc.embedPng(pngBytes);
      const targetW = field.x1 - field.x0;
      const targetH = field.height;
      const scale = Math.min(targetW / pngImage.width, targetH / pngImage.height);
      const w = pngImage.width * scale;
      const h = pngImage.height * scale;
      const y = pageHeight - field.bottom;
      page.drawImage(pngImage, { x: field.x0, y, width: w, height: h });
      continue;
    }

    // default: 'text' (single- or multi-line)
    if (!raw) continue;
    if (field.acroField && applyAcroField(form, field.acroField, String(raw))) continue;
    const maxWidth = field.x1 - field.x0 - 2;
    const maxLines = (field.rows || [0]).length;
    const { size, lines } = fitTextBlock(
      font, String(raw), maxWidth, maxLines,
      field.startSize || DEFAULT_START_SIZE, field.floorSize || DEFAULT_FLOOR_SIZE
    );
    // LINE_GAP assumes rows[] marks a table cell's bottom BORDER (text floats a few pt above
    // it, matching where labels sit in a bordered cell). Some forms instead measure rows[] off
    // a literal drawn underline meant to be written ON (baseline sitting right at the rule,
    // like handwriting) — those need a much smaller gap. Override per-field or for the whole
    // schema with `lineGap` when rows[] came from an underline, not a cell border.
    const lineGap = field.lineGap != null ? field.lineGap : (schema.defaultLineGap != null ? schema.defaultLineGap : LINE_GAP);
    lines.forEach((line, i) => {
      const rowBottomTopDown = field.rows[Math.min(i, field.rows.length - 1)];
      const baselineTopDown = rowBottomTopDown - lineGap;
      const y = pageHeight - baselineTopDown;
      let x = field.x0;
      if (field.align === 'center') {
        const lineWidth = font.widthOfTextAtSize(line, size);
        x = field.x0 + Math.max(0, (field.x1 - field.x0 - lineWidth) / 2);
      }
      page.drawText(line, { x, y, size, font, color: ink });
    });
  }

  return pdfDoc.save();
}

function sanitizeFilenamePart(s) {
  return (s || '').trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'form';
}

function triggerDownload(bytes, filename) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

const OMForms = (() => {
  function collectFormData(schema, form, sigPads) {
    const data = {};
    (schema.fields || []).forEach((field) => {
      if (field.type === 'signature') {
        const pad = sigPads.get(field.id);
        data[field.id] = pad && pad.hasSignature() ? pad.toDataURL() : null;
        return;
      }
      if (field.type === 'choice' && field.multi) {
        data[field.id] = Array.from(form.elements[field.id] || [])
          .filter((el) => el.checked)
          .map((el) => el.value);
        return;
      }
      const el = form.elements[field.id];
      if (!el) return;
      if (el.type === 'checkbox') data[field.id] = el.checked;
      else if (el.type === 'radio') {
        const checked = form.querySelector(`input[name="${field.id}"]:checked`);
        data[field.id] = checked ? checked.value : null;
      } else data[field.id] = el.value;
    });
    return data;
  }

  function init(schema, slug) {
    document.title = schema.title + (schema.afTitle ? ' / ' + schema.afTitle : '');
    const insurerEl = document.getElementById('insurerName');
    if (insurerEl && schema.insurer) insurerEl.textContent = schema.insurer;
    const footerEl = document.getElementById('pageFooter');
    if (footerEl && schema.insurer) footerEl.textContent = schema.insurer + ' · Internal claim-form tool';
    const titleEl = document.getElementById('formTitle');
    if (titleEl) {
      titleEl.textContent = schema.title;
      if (schema.afTitle) {
        const af = document.createElement('span');
        af.className = 'af-title';
        af.textContent = schema.afTitle;
        titleEl.appendChild(document.createElement('br'));
        titleEl.appendChild(af);
      }
    }
    const introEl = document.getElementById('introText');
    if (introEl && schema.description) introEl.textContent = schema.description;

    const sectionsContainer = document.getElementById('formSections');
    const sigPads = FormRenderer.render(schema, sectionsContainer);

    const form = document.getElementById('claimForm');
    const statusEl = document.getElementById('status');
    const submitBtn = document.getElementById('submitBtn');

    form.addEventListener('submit', async (evt) => {
      evt.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const requiredSignatures = (schema.fields || []).filter((f) => f.type === 'signature' && f.required);
      for (const f of requiredSignatures) {
        const pad = sigPads.get(f.id);
        if (!pad || !pad.hasSignature()) {
          statusEl.className = 'error';
          statusEl.textContent = `Please sign "${f.label}" before submitting.`;
          return;
        }
      }

      submitBtn.disabled = true;
      statusEl.className = '';
      statusEl.textContent = 'Generating your completed form…';
      try {
        const data = collectFormData(schema, form, sigPads);
        const bytes = await buildFilledPdf(schema, data, slug);
        const nameHint = data[schema.filenameField] || schema.title;
        const filename = `${sanitizeFilenamePart(schema.id)}-${sanitizeFilenamePart(nameHint)}.pdf`;
        triggerDownload(bytes, filename);
        statusEl.textContent = 'Done — your completed form has downloaded.';
      } catch (err) {
        console.error(err);
        statusEl.className = 'error';
        statusEl.textContent = 'Something went wrong generating the PDF: ' + err.message;
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  return { init };
})();
