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
    if (field.maxLength) input.setAttribute('maxlength', String(field.maxLength));
    if (field.inputMode) input.setAttribute('inputmode', field.inputMode);
    if (field.pattern) input.setAttribute('pattern', field.pattern);
    if (field.defaultValue) input.value = field.defaultValue;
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

  // Attaches any deferred signature pad(s) found under `root` right away. Used both for the
  // initial render (batched at the end, for a tiny startup-order win) and for rows added later
  // by a repeat group's "+ Add" button, which has no later batch pass to piggyback on.
  function attachDeferredSignatures(nodes, sigPads) {
    nodes.forEach((node) => {
      if (!node._deferredSignature) return;
      const { canvas, clearBtn, fieldId } = node._deferredSignature;
      const pad = attachSignaturePad(canvas);
      clearBtn.addEventListener('click', () => pad.clear());
      sigPads.set(fieldId, pad);
    });
  }

  // Renders a group of fields sharing `field.repeat.group` as a growable list: one row of
  // fields is revealed at a time via an "+ Add" button, up to the number of rows the schema
  // defined (i.e. however many physical blanks the printed form actually has), instead of
  // showing every row up front. Each row can also be removed again before submitting.
  // See SCHEMA.md's "Repeatable row groups" section for the schema-side contract.
  function renderRepeatGroup(groupName, fieldsByRow, sigPads) {
    const rowNumbers = Array.from(fieldsByRow.keys()).sort((a, b) => a - b);
    const maxRows = rowNumbers.length;
    const wrap = el('div', { class: 'repeat-group' });
    const rowsEl = el('div', { class: 'repeat-rows' });
    const addBtn = el('button', { type: 'button', class: 'btn' }, [document.createTextNode('+ Add item')]);
    wrap.appendChild(rowsEl);
    wrap.appendChild(addBtn);

    let addedCount = 0;

    function updateAddButton() {
      const atMax = addedCount >= maxRows;
      addBtn.style.display = atMax ? 'none' : '';
    }

    function addRow() {
      if (addedCount >= maxRows) return;
      const rowNumber = rowNumbers[addedCount];
      addedCount += 1;
      const rowEl = el('div', { class: 'repeat-row' });
      const rowHeader = el('div', { class: 'repeat-row-header' }, [
        el('span', { class: 'repeat-row-title', text: `Item ${addedCount}` }),
      ]);
      const removeBtn = el('button', { type: 'button', class: 'btn btn-remove' }, [document.createTextNode('Remove')]);
      rowHeader.appendChild(removeBtn);
      rowEl.appendChild(rowHeader);

      const rowNodes = fieldsByRow.get(rowNumber).map((field) => renderField(field, sigPads));
      rowNodes.forEach((node) => rowEl.appendChild(node));
      attachDeferredSignatures(rowNodes, sigPads);

      removeBtn.addEventListener('click', () => {
        rowEl.remove();
        addedCount -= 1;
        // Renumber the remaining "Item N" headers so they stay sequential after a removal
        // in the middle of the list, even though the underlying field ids don't change.
        Array.from(rowsEl.children).forEach((child, i) => {
          child.querySelector('.repeat-row-title').textContent = `Item ${i + 1}`;
        });
        updateAddButton();
      });

      rowsEl.appendChild(rowEl);
      updateAddButton();
    }

    addBtn.addEventListener('click', addRow);
    addRow(); // start with one row visible, like a blank paper form's first line

    return wrap;
  }

  function getCurrentValue(containerEl, fieldId) {
    const inputs = containerEl.querySelectorAll(`[name="${fieldId}"]`);
    if (!inputs.length) return undefined;
    // A radio's own .value is its static option value regardless of checked state, so an
    // unchecked group must resolve to undefined here — not the first option's value — or a
    // showIf condition like `equals: 'yes'` reads as already satisfied before anything's picked.
    if (inputs[0].type === 'radio') {
      const checked = containerEl.querySelector(`input[type="radio"][name="${fieldId}"]:checked`);
      return checked ? checked.value : undefined;
    }
    if (inputs[0].type === 'checkbox') {
      if (inputs.length === 1) return inputs[0].checked;
      return Array.from(inputs).filter((i) => i.checked).map((i) => i.value);
    }
    return inputs[0].value;
  }

  function clearFieldValue(wrap) {
    wrap.querySelectorAll('input[type="text"], textarea').forEach((input) => { input.value = ''; });
    wrap.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach((input) => { input.checked = false; });
  }

  function conditionMet(condition, value) {
    if (Object.prototype.hasOwnProperty.call(condition, 'equals')) return value === condition.equals;
    if (condition.oneOf) return condition.oneOf.includes(value);
    return true;
  }

  // Wires up `field.showIf` (see SCHEMA.md's "Conditional fields" section): a dependent field's
  // wrapper is hidden until its controlling field's current value satisfies the condition, and
  // its value is cleared whenever it goes back to hidden — so an answer typed while a condition
  // was met doesn't silently leak into the generated PDF after the user changes their mind.
  function setupConditionalFields(containerEl) {
    const conditionalWraps = Array.from(containerEl.querySelectorAll('[data-show-if-field]'));
    if (!conditionalWraps.length) return;

    function refresh(fieldId) {
      conditionalWraps.forEach((wrap) => {
        if (wrap.dataset.showIfField !== fieldId) return;
        const condition = JSON.parse(wrap.dataset.showIfCondition);
        const shouldShow = conditionMet(condition, getCurrentValue(containerEl, fieldId));
        const isHidden = wrap.classList.contains('conditional-hidden');
        if (shouldShow === isHidden) {
          wrap.classList.toggle('conditional-hidden', !shouldShow);
          if (!shouldShow) clearFieldValue(wrap);
        }
      });
    }

    const controllingIds = new Set(conditionalWraps.map((w) => w.dataset.showIfField));
    containerEl.addEventListener('change', (evt) => {
      if (evt.target.name && controllingIds.has(evt.target.name)) refresh(evt.target.name);
    });
    controllingIds.forEach(refresh); // initial state — everything starts hidden since nothing's answered yet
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

      // Group consecutive repeat-marked fields by their `repeat.group` key so each group
      // renders once as a growable list, instead of once per underlying row field.
      const repeatGroups = new Map();
      fields.forEach((field) => {
        if (!field.repeat) return;
        if (!repeatGroups.has(field.repeat.group)) repeatGroups.set(field.repeat.group, new Map());
        const byRow = repeatGroups.get(field.repeat.group);
        if (!byRow.has(field.repeat.row)) byRow.set(field.repeat.row, []);
        byRow.get(field.repeat.row).push(field);
      });
      const renderedGroups = new Set();

      fields.forEach((field) => {
        if (field.repeat) {
          if (renderedGroups.has(field.repeat.group)) return; // already rendered with the group
          renderedGroups.add(field.repeat.group);
          card.appendChild(renderRepeatGroup(field.repeat.group, repeatGroups.get(field.repeat.group), sigPads));
          return;
        }
        const node = renderField(field, sigPads);
        if (field.showIf) {
          node.dataset.showIfField = field.showIf.field;
          node.dataset.showIfCondition = JSON.stringify(field.showIf);
        }
        if (node._deferredSignature) deferredSignatures.push(node._deferredSignature);
        card.appendChild(node);
      });
      containerEl.appendChild(card);
    });

    attachDeferredSignatures(deferredSignatures.map((d) => ({ _deferredSignature: d })), sigPads);
    setupConditionalFields(containerEl);

    return sigPads;
  }

  return { render };
})();
