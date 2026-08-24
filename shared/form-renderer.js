// Generic renderer: turns a form schema (see SCHEMA.md) into HTML inputs.
// Returns a Map<fieldId, sigPad> for any 'signature' fields, so the fill engine
// can read their ink back out at submit time.
const FormRenderer = (() => {
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === 'text') node.textContent = v;
      else if (k === 'html') node.innerHTML = v;
      else node.setAttribute(k, v);
    });
    (children || []).forEach((c) => c && node.appendChild(c));
    return node;
  }

  function fieldLabel(field) {
    const label = el('label', {}, [document.createTextNode(field.label)]);
    if (field.afLabel) label.appendChild(el('span', { class: 'af', text: field.afLabel }));
    return label;
  }

  function renderTextField(field) {
    const wrap = el('div', { class: 'field' }, [fieldLabel(field)]);
    const isMultiline = field.multiline || (field.rows && field.rows.length > 1);
    const input = isMultiline
      ? el('textarea', { name: field.id, rows: String(field.rows ? field.rows.length + 1 : 2) })
      : el('input', { type: 'text', name: field.id });
    if (field.required) input.setAttribute('required', 'required');
    if (field.placeholder) input.setAttribute('placeholder', field.placeholder);
    wrap.appendChild(input);
    return wrap;
  }

  function renderCheckboxField(field) {
    const wrap = el('div', { class: 'field field-checkbox' });
    const input = el('input', { type: 'checkbox', name: field.id, id: 'chk-' + field.id });
    const lbl = el('label', { for: 'chk-' + field.id, class: 'inline' }, [
      document.createTextNode(field.label),
    ]);
    if (field.afLabel) lbl.appendChild(el('span', { class: 'af', text: field.afLabel }));
    wrap.appendChild(input);
    wrap.appendChild(lbl);
    return wrap;
  }

  function renderChoiceField(field) {
    const wrap = el('div', { class: 'field' }, [fieldLabel(field)]);
    const optionsWrap = el('div', { class: 'choice-options' });
    (field.options || []).forEach((opt, i) => {
      const inputId = `choice-${field.id}-${i}`;
      const inputType = field.multi ? 'checkbox' : 'radio';
      const input = el('input', { type: inputType, name: field.id, id: inputId, value: opt.value });
      const lbl = el('label', { for: inputId, class: 'inline' }, [document.createTextNode(opt.label)]);
      if (opt.afLabel) lbl.appendChild(el('span', { class: 'af', text: opt.afLabel }));
      optionsWrap.appendChild(el('span', { class: 'choice-option' }, [input, lbl]));
    });
    wrap.appendChild(optionsWrap);
    return wrap;
  }

  function renderSignatureField(field, sigPads) {
    const wrap = el('div', { class: 'field' }, [fieldLabel(field)]);
    const canvasId = 'sig-' + field.id;
    const canvas = el('canvas', { id: canvasId, class: 'sig-pad', width: '760', height: '120' });
    const clearBtn = el('button', { type: 'button', class: 'btn' }, [document.createTextNode('Clear signature')]);
    wrap.appendChild(canvas);
    wrap.appendChild(el('div', { class: 'sig-actions' }, [clearBtn]));
    // Deferred: attachSignaturePad needs the canvas laid out with real dimensions,
    // so callers attach after insertion into the document.
    wrap._deferredSignature = { canvas, clearBtn, fieldId: field.id };
    return wrap;
  }

  function renderNoteField(field) {
    const wrap = el('div', { class: 'declaration-text' }, [document.createTextNode(field.label)]);
    if (field.afLabel) wrap.appendChild(el('div', { class: 'af', text: field.afLabel }));
    return wrap;
  }

  function renderField(field, sigPads) {
    switch (field.type) {
      case 'note':
        return renderNoteField(field);
      case 'checkbox':
        return renderCheckboxField(field);
      case 'choice':
        return renderChoiceField(field);
      case 'signature':
        return renderSignatureField(field, sigPads);
      case 'text':
      default:
        return renderTextField(field);
    }
  }

  // render(schema, containerEl) -> Map<fieldId, sigPad>
  function render(schema, containerEl) {
    containerEl.innerHTML = '';
    const sigPads = new Map();
    const deferredSignatures = [];
    const sections = schema.sections && schema.sections.length ? schema.sections : [{ id: '__default', title: schema.title }];
    const fieldsBySection = new Map(sections.map((s) => [s.id, []]));
    const orphanFields = [];
    (schema.fields || []).forEach((f) => {
      if (fieldsBySection.has(f.section)) fieldsBySection.get(f.section).push(f);
      else orphanFields.push(f);
    });
    if (orphanFields.length) fieldsBySection.set('__orphans', orphanFields);

    sections.concat(orphanFields.length ? [{ id: '__orphans', title: 'Other' }] : []).forEach((section) => {
      const fields = fieldsBySection.get(section.id) || [];
      if (!fields.length) return;
      const card = el('div', { class: 'card' });
      const h2 = el('h2', {}, [document.createTextNode(section.title || '')]);
      if (section.afTitle) h2.appendChild(el('span', { class: 'af', text: section.afTitle }));
      card.appendChild(h2);
      fields.forEach((field) => {
        const node = renderField(field, sigPads);
        if (node._deferredSignature) deferredSignatures.push(node._deferredSignature);
        card.appendChild(node);
      });
      containerEl.appendChild(card);
    });

    deferredSignatures.forEach(({ canvas, clearBtn, fieldId }) => {
      const pad = attachSignaturePad(canvas);
      clearBtn.addEventListener('click', () => pad.clear());
      sigPads.set(fieldId, pad);
    });

    return sigPads;
  }

  return { render };
})();
