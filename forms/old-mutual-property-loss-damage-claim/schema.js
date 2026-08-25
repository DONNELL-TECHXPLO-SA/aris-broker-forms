// Schema for the Old Mutual "Property Loss / Damage Claim Form" (MUFED 1599 11/04).
// Coordinates measured directly from forms/old-mutual-property-loss-damage-claim/template.pdf
// (page 0: 595x842pt portrait, page 1: 842x595pt landscape) using PyMuPDF word/grid extraction
// + zoomed visual verification. See /SCHEMA.md at the project root for the field-type contract.
//
// NOTE: several rows on page 0 have long, wrapped English/Afrikaans labels that fill almost the
// entire row height (e.g. "Describe fully how the Loss or Damage occurred...", "Has any other
// party an interest..."). The writable blank in those rows is a single short line squeezed in
// at the very bottom of the row, not a big multi-line area — verified by rendering and looking,
// per prompt.md step 3.
//
// NOTE: the "Statement of Property Lost, Stolen or Damaged" table on page 1 is drawn as one big
// unruled rectangle per column (no printed row lines) rather than a ruled grid of item rows.
// Since this is a fixed paper layout (not a dynamic table), it's modelled as 8 evenly-spaced
// item rows across that space — enough for a typical claim without inventing UI for adding rows.
window.FORM_SCHEMA = (function () {
  const sections = [
    { id: 'header',          title: 'Policy & Broker Details' },
    { id: 'insured',         title: 'Insured',                                   afTitle: 'Versekerde' },
    { id: 'occurrence',      title: 'Loss / Damage Occurrence',                  afTitle: 'Verlies / Skade Voorval' },
    { id: 'address',         title: 'Loss / Damage Address',                     afTitle: 'Verlies / Skade Adres' },
    { id: 'cause',           title: 'Cause of Loss / Damage',                    afTitle: 'Oorsaak van Verlies / Skade' },
    { id: 'previousLoss',    title: 'Previous Loss / Damage',                    afTitle: 'Vorige Verlies / Skade' },
    { id: 'police',          title: 'Police',                                    afTitle: 'Polisie' },
    { id: 'otherInterest',   title: 'Other Interest',                            afTitle: 'Ander Belang' },
    { id: 'otherInsurance',  title: 'Other Insurances',                          afTitle: 'Ander Versekering' },
    { id: 'value',           title: 'Value',                                     afTitle: 'Waarde' },
    { id: 'declaration',     title: 'Declaration',                               afTitle: 'Verklaring' },
    { id: 'propertySchedule',title: 'Statement of Property Lost, Stolen or Damaged', afTitle: 'Opgawe van Eiendom wat Verloor, Gesteel of Beskadig is' },
  ];

  const fields = [
    // ========== Header: Policy & Broker Details (page 0) ==========
    { id: 'policyNo',    section: 'header', label: 'Policy No.',   afLabel: 'Polisnr.',      type: 'text', x0: 236, x1: 380, rows: [91.48] },
    { id: 'claimNo',     section: 'header', label: 'Claim No.',    afLabel: 'Eisnr.',        type: 'text', x0: 233, x1: 390, rows: [113.08] },
    { id: 'brokerAgent', section: 'header', label: 'Broker/Agent', afLabel: 'Makelaar/Agent',type: 'text', x0: 190, x1: 416, rows: [130.36] },

    // ========== Insured / Versekerde ==========
    { id: 'insuredNameOccupation', section: 'insured', label: 'Name and Occupation', afLabel: 'Naam en Beroep', type: 'text', required: true, x0: 190, x1: 416, rows: [145.72] },
    { id: 'vatRegistrationNo',     section: 'insured', label: 'VAT Registration No.', afLabel: 'BTW Registrasienr', type: 'text', x0: 190, x1: 416, rows: [162.28] },
    { id: 'addressAndDayTelephone',section: 'insured', label: 'Address and Day Telephone No.', afLabel: 'Adres en Dag Telefoonnr.', type: 'text', multiline: true, x0: 190, x1: 416, rows: [178.84, 195.16] },

    // ========== Loss / Damage Occurrence / Verlies / Skade Voorval ==========
    { id: 'dateTimeOfLossDamage', section: 'occurrence', label: 'Date and Time of Loss/Damage', afLabel: 'Tyd en Datum van Verlies/Skade', type: 'text', x0: 190, x1: 416, rows: [215.56] },
    { id: 'whenLossDamageDiscovered', section: 'occurrence', label: 'When was Loss/Damage discovered?', afLabel: 'Wanneer is Verlies/Skade ontdek?', type: 'text', x0: 190, x1: 416, rows: [253.72] },

    // ========== Loss / Damage Address / Verlies / Skade Adres ==========
    { id: 'addressWhereOccurred', section: 'address', label: 'Address where Loss / Damage occurred', afLabel: 'Adres waar Verlies / Skade plaasgevind het', type: 'text', multiline: true, x0: 190, x1: 416, rows: [271.0, 288.52] },
    { id: 'premisesOccupiedByWhom', section: 'address', label: 'Were premises occupied? By whom?', afLabel: 'Was perseel bewoon? Deur wie?', type: 'text', x0: 190, x1: 416, rows: [307.96] },
    { id: 'ifNotOccupiedWhenLast', section: 'address', label: 'If not occupied, when last occupied?', afLabel: 'Indien onbewoon, wanneer laas was dit bewoon?', type: 'text', x0: 190, x1: 416, rows: [327.4] },
    { id: 'purposeOfOccupation', section: 'address', label: 'Purpose of occupation', afLabel: 'Met watter doel was die perseel gebruik?', type: 'text', x0: 190, x1: 416, rows: [348.04] },

    // ========== Cause of Loss / Damage / Oorsaak van Verlies / Skade ==========
    { id: 'describeCauseOfLossDamage', section: 'cause', label: 'Describe fully how the Loss or Damage occurred. (If applicable state how entry was gained to premises).', afLabel: 'Beskryf volledig hoe die Verlies of Skade plaasgevind het. (Indien van toepassing meld wyse waarop toegang tot die perseel verky is).', type: 'text', x0: 190, x1: 416, rows: [391.24] },
    { id: 'burglarAlarmActivated', section: 'cause', label: 'Was burglar alarm activated?', afLabel: 'Was die diefalarm geaktiveer?', type: 'text', x0: 190, x1: 416, rows: [408.76] },
    { id: 'ifCausedByOtherParty', section: 'cause', label: 'If loss / Damage caused by another party, give name and address', afLabel: "Indien Verlies / Skade deur 'n ander persoon veroorsaak is, meld naam en adres", type: 'text', x0: 190, x1: 416, rows: [435.16] },

    // ========== Previous Loss / Damage / Vorige Verlies / Skade ==========
    { id: 'previouslySufferedLoss', section: 'previousLoss', label: 'Have you previously suffered a Loss / Damage?', afLabel: 'Het u vantevore verlies of skade gely?', type: 'text', x0: 190, x1: 416, rows: [455.56] },
    { id: 'ifSoGiveDetails', section: 'previousLoss', label: 'If so, give details', afLabel: 'Indien wel, verskaf besonderhede', type: 'text', x0: 190, x1: 416, rows: [475.96] },
    { id: 'ifInsuredNameOfInsurer', section: 'previousLoss', label: 'If insured, provide name of insurer', afLabel: 'Indien verseker, verstrek naam van versekeraar', type: 'text', x0: 190, x1: 416, rows: [497.56] },

    // ========== Police / Polisie ==========
    { id: 'policeReferenceNumber', section: 'police', label: 'Police Reference Number', afLabel: 'Polisie Versysingsnommer', type: 'text', x0: 190, x1: 416, rows: [506.8], startSize: 7 },
    { id: 'policeStation', section: 'police', label: 'Police Station', afLabel: 'Polisiestasie', type: 'text', x0: 190, x1: 416, rows: [515.4], startSize: 7 },
    { id: 'policeDateReported', section: 'police', label: 'Date reported', afLabel: 'Datum gerapporteer', type: 'text', x0: 190, x1: 416, rows: [523.8], startSize: 7 },

    // ========== Other Interest / Ander Belang ==========
    { id: 'otherPartyInterest', section: 'otherInterest', label: 'Has any other party an interest in the insured property, e.g. Hire Purchase or other Credit Agreement?', afLabel: "Het enige ander persoon 'n belang in die versekerde eiendom, bv. Huurkoop of ander Krediet-ooreenkoms", type: 'text', x0: 190, x1: 416, rows: [569.8] },
    { id: 'ifSoNameAndInterest', section: 'otherInterest', label: 'If so, give name and interest', afLabel: 'Indien wel, meld naam en belang', type: 'text', x0: 190, x1: 416, rows: [588.28] },

    // ========== Other Insurances / Ander Versekering ==========
    { id: 'otherInsuranceCovering', section: 'otherInsurance', label: 'Is there any other insurance covering this Loss/Damage?', afLabel: 'Is daar enige ander versekering wat hierdie Verlies / Skade dek?', type: 'text', x0: 190, x1: 416, rows: [607.72] },
    { id: 'ifSoNameOfInsurer', section: 'otherInsurance', label: 'If so, give name of Insurer', afLabel: 'Indien wel, meld naam van Versekeraar', type: 'text', multiline: true, x0: 190, x1: 416, rows: [627.76, 647.08] },

    // ========== Value / Waarde ==========
    { id: 'estimatedTotalValue', section: 'value', label: 'Estimated total value of all property insured under the policy', afLabel: 'Beraamde totale waarde van al die eiendom verseker onder die polis', type: 'text', x0: 190, x1: 416, rows: [675.16] },
    { id: 'whenLastValued', section: 'value', label: 'When last valued?', afLabel: 'Wanneer laas is dit gewaardeer?', type: 'text', x0: 190, x1: 416, rows: [694.6] },

    // ========== Declaration / Verklaring ==========
    {
      id: 'declarationNote', section: 'declaration', type: 'note',
      label: 'I/We solemnly declare that I/We have suffered loss of or damage to the property enumerated on the reverse hereof and that the said property was in my/our possession immediately prior to the said loss/damage which occurred in the circumstances described above.',
      afLabel: 'Ek/Ons verklaar plegtig dat ek/ons die verlies van of skade aan eiendom, wat agterop beskryf is, gely het en dat genoemde eiendom onmiddellik voor die verlies/skade in my/ons besit was en dat die verlies/skade plaasgevind het as gevolg van die omstandighede hierbo uiteengesit.',
    },
    // height kept to the clear space below the "Versekerde se Handtekening" caption (which
    // ends at y=778.2) so the drawn signature lands on the blank line instead of crossing
    // through the caption text above it -- confirmed by rendering a filled sample and
    // comparing against the original template's caption/line positions.
    { id: 'insuredSignature', section: 'declaration', label: "Insured's Signature", afLabel: 'Versekerde se Handtekening', type: 'signature', required: true, x0: 63.9, x1: 175.9, bottom: 786.76, height: 8 },
    { id: 'capacity', section: 'declaration', label: 'Capacity', afLabel: 'Hoedanigheid', type: 'text', required: true, x0: 284, x1: 376, rows: [786.76], startSize: 7, floorSize: 5 },
    { id: 'signDate', section: 'declaration', label: 'Date', afLabel: 'Datum', type: 'text', required: true, x0: 432, x1: 520, rows: [786.76], startSize: 6.5, floorSize: 5 },

    // ========== Statement of Property Lost, Stolen or Damaged (page 1) ==========
    {
      id: 'propertyScheduleNote', section: 'propertySchedule', type: 'note', page: 1,
      label: 'STATEMENT OF PROPERTY LOST, STOLEN OR DAMAGED. N.B. Claims in respect of damage to buildings must be accompanied by a builder’s estimate.',
      afLabel: "OPGAWE VAN EIENDOM WAT VERLOOR, GESTEEL OF BESKADIG IS. L.W. Eise ten opsigte van skade aan geboue moet van 'n raming van 'n bouer vergesel wees.",
    },
  ];

  // 7-column item table, page 1: Number / Description / Date Acquired / From whom purchased or
  // acquired / Current Replacement Value / Deduction for wear & tear or depreciation or value of
  // salvage / Amount Claimed. The printed table is one unruled block (no row lines) from y=134.92
  // to y=581.56 — split here into 8 evenly-spaced item rows.
  const columns = [
    { key: 'number',            label: 'Number',                                             afLabel: 'Getal',                        x0: 23,  x1: 80 },
    { key: 'description',       label: 'Description',                                        afLabel: 'Omskrywing van eiendom',       x0: 87,  x1: 286 },
    { key: 'dateAcquired',      label: 'Date Acquired',                                       afLabel: 'Datum Verkry',                 x0: 293, x1: 370, startSize: 7 },
    { key: 'fromWhomAcquired',  label: 'From whom purchased or acquired',                     afLabel: 'Van wie gekoop of verkry',     x0: 377, x1: 484, startSize: 7 },
    { key: 'replacementValue',  label: 'Current Replacement Value',                           afLabel: 'Huidige Vervangingswaarde',    x0: 491, x1: 598, startSize: 7 },
    { key: 'wearTearDeduction', label: 'Deduction for wear and tear or depreciation (if applicable) or value of salvage', afLabel: 'Aftrekking vir slytasie of waardevermindering (indien van toepassing) of waarde van wrakgoed', x0: 605, x1: 747, startSize: 6.5, floorSize: 5 },
    { key: 'amountClaimed',     label: 'Amount Claimed',                                      afLabel: 'Bedrag geëis',            x0: 754, x1: 805, startSize: 7 },
  ];
  const rowTop = 134.92, rowBottom = 581.56, rowCount = 8;
  const rowHeight = (rowBottom - rowTop) / rowCount;
  for (let i = 1; i <= rowCount; i++) {
    const y = rowTop + i * rowHeight;
    for (const col of columns) {
      fields.push({
        id: `${col.key}${i}`,
        section: 'propertySchedule',
        label: `${col.label} (Item ${i})`,
        afLabel: `${col.afLabel} (Item ${i})`,
        type: 'text',
        page: 1,
        x0: col.x0, x1: col.x1,
        rows: [y],
        startSize: col.startSize,
        floorSize: col.floorSize,
      });
    }
  }

  return {
    id: 'old-mutual-property-loss-damage-claim',
    insurer: 'Old Mutual',
    title: 'Property Loss / Damage Claim Form',
    afTitle: 'Eiendomsverlies / -Skade Eisvorm',
    description: 'MUFED 1599 11/04',
    templateFile: 'template.pdf',
    filenameField: 'insuredNameOccupation',
    sections,
    fields,
  };
})();
