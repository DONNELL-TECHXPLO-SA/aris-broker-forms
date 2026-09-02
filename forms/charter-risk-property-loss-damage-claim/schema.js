// Schema for the Charter Risk "Property Loss / Damage Claim Form".
// Coordinates measured directly from forms/charter-risk-property-loss-damage-claim/template.pdf
// (595.44 x 842.04pt for pages 1-2, 842.04 x 595.44pt landscape for page 3).
// NOTE: this template.pdf was converted from the source .docx via ilovepdf.com (confirmed
// identical when re-converted with LibreOffice, so it's a defect in the source .docx's table
// layout, not the conversion tool) — the printed Declaration paragraph on page 2 runs past the
// right margin and a few words are cut off mid-letter. Per Eugene's decision, we proceed with
// the template as-is; this is a pre-existing defect in the source document, not something this
// schema introduces, and we never redraw the template.
// See /SCHEMA.md at the project root for the field-type contract this follows.
window.FORM_SCHEMA = {
  id: 'charter-risk-property-loss-damage-claim',
  insurer: 'Charter Risk',
  title: 'Property Loss / Damage Claim Form',
  templateFile: 'template.pdf',
  filenameField: 'insuredName',

  sections: [
    { id: 'header',             title: 'Claim & Policy' },
    { id: 'insured',            title: 'Insured' },
    { id: 'lossDamageOccurrence', title: 'Loss / Damage Occurrence' },
    { id: 'otherPartyCaused',   title: 'If Loss / Damage Was Caused By Another Party' },
    { id: 'previousLossDamage', title: 'Previous Loss / Damage' },
    { id: 'otherInterest',      title: 'Other Interest' },
    { id: 'value',              title: 'Value' },
    { id: 'otherInsurance',     title: 'Other Insurance' },
    { id: 'declaration',        title: 'Declaration And Statement' },
    { id: 'propertyList',       title: 'List of Property Lost, Stolen or Damaged' },
  ],

  fields: [
    // ============ PAGE 1 ============
    // ---------- Claim & Policy ----------
    { id: 'claimNo',    section: 'header', label: 'Claim No', type: 'text', x0: 340, x1: 558, rows: [144.5] },
    { id: 'policyNo',   section: 'header', label: 'Policy No', type: 'text', x0: 330, x1: 414, rows: [171.1], maxLength: 20 },
    { id: 'identityNo', section: 'header', label: 'Identity No', type: 'text', x0: 480, x1: 565, rows: [171.1], maxLength: 13 },

    // ---------- Insured ----------
    { id: 'insuredName', section: 'insured', label: 'Name', type: 'text', required: true, x0: 82, x1: 565, rows: [209.3] },
    { id: 'insuredResidentialAddress', section: 'insured', label: 'Residential Address', type: 'text', multiline: true, x0: 135, x1: 463, rows: [228.0, 242.4] },
    { id: 'insuredPostalCode', section: 'insured', label: 'Code', type: 'text', x0: 504.8, x1: 567.8, rows: [242.4], maxLength: 4 },
    { id: 'insuredTelWork', section: 'insured', label: 'Telephone (W)', type: 'text', x0: 112, x1: 205, rows: [256.8] },
    { id: 'insuredTelHome', section: 'insured', label: 'Telephone (H)', type: 'text', x0: 226, x1: 326, rows: [256.8] },
    { id: 'insuredOccupation', section: 'insured', label: 'Occupation', type: 'text', x0: 391.6, x1: 570.6, rows: [256.8] },
    { id: 'insuredPreviousLossesDamage', section: 'insured', label: 'Details of Previous Losses/Damage', type: 'text', x0: 195, x1: 565, rows: [275.5] },

    // ---------- Loss / Damage Occurrence ----------
    { id: 'dateTimeOfLoss', section: 'lossDamageOccurrence', label: 'Date and Time of Loss/Damage', type: 'text', x0: 182, x1: 283, rows: [318.7], maxLength: 20 },
    { id: 'whenLossDiscovered', section: 'lossDamageOccurrence', label: 'When Was the Loss/Damage Discovered?', type: 'text', x0: 480, x1: 575, rows: [318.7], maxLength: 20 },
    { id: 'whoDiscoveredLoss', section: 'lossDamageOccurrence', label: 'Who Discovered the Loss?', type: 'text', x0: 163, x1: 297, rows: [337.5] },
    { id: 'whoDiscoveredName', section: 'lossDamageOccurrence', label: 'Name (of who discovered the loss)', type: 'text', x0: 344, x1: 575, rows: [337.5] },
    { id: 'whoDiscoveredAddress', section: 'lossDamageOccurrence', label: 'Address (of who discovered the loss)', type: 'text', multiline: true, x0: 82, x1: 473, rows: [351.9, 365.9] },
    { id: 'whoDiscoveredCode', section: 'lossDamageOccurrence', label: 'Code', type: 'text', x0: 513.6, x1: 577.8, rows: [365.9], maxLength: 4 },
    { id: 'placeWhereLossOccurred', section: 'lossDamageOccurrence', label: 'Place Where Loss / Damage Occurred', type: 'text', x0: 209, x1: 575, rows: [385.0] },
    { id: 'werePremisesOccupied', section: 'lossDamageOccurrence', label: 'Were the Premises Occupied?', type: 'text', x0: 170, x1: 291, rows: [403.7] },
    { id: 'byWhomOccupied', section: 'lossDamageOccurrence', label: 'By Whom?', type: 'text', x0: 354, x1: 575, rows: [403.7] },
    { id: 'ifNotOccupiedWhenLast', section: 'lossDamageOccurrence', label: 'If Not Occupied. When Was It Last Occupied?', type: 'text', x0: 245, x1: 575, rows: [418.1] },
    {
      id: 'descriptionOfLossDamage', section: 'lossDamageOccurrence',
      label: 'Describe in Detail How the Loss / Damage Occurred, and How Entry Was Gained to the Premises.',
      type: 'text', multiline: true, x0: 470, x1: 575,
      rows: [437.2, 451.3, 465.3, 479.7, 494.1, 508.5, 522.6, 537.0, 551.0],
    },
    {
      id: 'precautionaryMeasures', section: 'lossDamageOccurrence',
      label: 'Describe the Nature of the Precautionary Measures Taken to Prevent Such Loss in the Future.',
      type: 'text', multiline: true, x0: 470, x1: 575,
      rows: [570.1, 584.2, 598.6, 613.0],
    },

    // ---------- If Loss / Damage Was Caused By Another Party ----------
    { id: 'otherPartyName', section: 'otherPartyCaused', label: 'Name', type: 'text', x0: 82, x1: 575, rows: [651.2] },
    { id: 'otherPartyResidentialAddress', section: 'otherPartyCaused', label: 'Residential Address', type: 'text', multiline: true, x0: 136, x1: 473, rows: [665.6, 679.6] },
    { id: 'otherPartyCode', section: 'otherPartyCaused', label: 'Code', type: 'text', x0: 520.6, x1: 577.8, rows: [679.6], maxLength: 4 },
    { id: 'otherPartyTelWork', section: 'otherPartyCaused', label: 'Telephone (W)', type: 'text', x0: 114, x1: 335, rows: [691.8] },
    { id: 'otherPartyTelHome', section: 'otherPartyCaused', label: 'Telephone (H)', type: 'text', x0: 357, x1: 575, rows: [691.8] },
    { id: 'policeReferenceNo', section: 'otherPartyCaused', label: 'Police Reference No', type: 'text', x0: 137, x1: 238, rows: [710.6], maxLength: 20 },
    { id: 'policeStation', section: 'otherPartyCaused', label: 'Police Station', type: 'text', x0: 326, x1: 409, rows: [710.6] },
    { id: 'dateReported', section: 'otherPartyCaused', label: 'Date Reported', type: 'text', x0: 497, x1: 575, rows: [710.6], maxLength: 10, placeholder: 'DD/MM/YYYY' },

    // ============ PAGE 2 ============
    // ---------- Previous Loss / Damage ----------
    { id: 'hasSufferedLossBefore', section: 'previousLossDamage', label: 'Have You Suffered Any Loss / Damage Before?', type: 'text', page: 1, x0: 250.6, x1: 577.8, rows: [46.8] },
    {
      id: 'ifSoSupplyDetails', section: 'previousLossDamage', label: 'If So, Supply Details',
      type: 'text', multiline: true, page: 1, x0: 134.6, x1: 577.8,
      rows: [61.0, 75.4, 89.65, 104.0, 118.25, 132.55, 146.85, 161.25, 175.55, 189.75, 204.15],
    },
    {
      id: 'insurerNameIfInsured', section: 'previousLossDamage', label: 'If You Were Insured, Indicate Name of Insurer',
      type: 'text', multiline: true, page: 1, x0: 250.6, x1: 577.8,
      rows: [218.4, 232.65, 247.05, 261.35, 275.65, 290.0],
    },

    // ---------- Other Interest ----------
    { id: 'otherPartyHasInterest', section: 'otherInterest', label: 'Does Any Other Party Have Interest in the Insured Property, eg Credit Agreement?', type: 'text', page: 1, x0: 408, x1: 565, rows: [333.1] },
    {
      id: 'otherInterestDetails', section: 'otherInterest', label: 'If So, State Name and Interest',
      type: 'text', multiline: true, page: 1, x0: 180, x1: 565, rows: [351.9, 366.3, 380.7],
    },

    // ---------- Value ----------
    { id: 'estimateTotalValue', section: 'value', label: 'What is Your Estimate of the Total Value of the Property Insured Under the Policy (With the Exclusion of Motor Vehicles)?', type: 'text', page: 1, x0: 452, x1: 565, rows: [434.7] },
    { id: 'whenLastValued', section: 'value', label: 'When Was It Last Valued?', type: 'text', page: 1, x0: 162, x1: 358, rows: [449.1] },
    { id: 'byWhomValued', section: 'value', label: 'By Whom', type: 'text', page: 1, x0: 417, x1: 565, rows: [449.1] },

    // ---------- Other Insurance ----------
    { id: 'otherInsuranceCovering', section: 'otherInsurance', label: 'Is There Any Other Insurance Covering This Loss / Damage?', type: 'text', page: 1, x0: 302, x1: 565, rows: [496.7] },
    { id: 'otherInsurerName', section: 'otherInsurance', label: 'If So, State Name of Insurer', type: 'text', page: 1, x0: 171, x1: 565, rows: [515.7] },
    { id: 'otherInsurancePolicyNo', section: 'otherInsurance', label: 'Policy No', type: 'text', page: 1, x0: 92, x1: 294, rows: [529.8], maxLength: 20 },
    { id: 'otherInsuranceBranchOffice', section: 'otherInsurance', label: 'Branch Office', type: 'text', page: 1, x0: 383, x1: 565, rows: [529.8] },

    // ---------- Declaration and Statement ----------
    {
      id: 'declarationNote', section: 'declaration', type: 'note', page: 1,
      label: 'I/We acknowledge the sharing of claims information by insurers is essential to enable the insurance industry to underwrite policies and assess risks fairly and reduce the incidence of fraudulent claims. In the public interest and with a view to limiting premiums, I/We hereby waive any right to privacy in any insurance or claims information supplied by me or on my behalf in respect of any insurance application or claim made or lodged by me/us and I/we consent to such information being disclosed to any other insurance company or its agent. I/We also waive any rights to privacy and consent to disclosure of any information relevant to any insurance claim concerning me or any person I/We represent. I/We further declare that all the particulars to be true in every respect and correct and I/We understand that if any claim lodged under this policy be in any respect fraudulent or if any fraudulent means of devices be used by me/us or anyone acting on my/our behalf or with my/our knowledge or consent to obtain any benefit under this policy or if any event be occasioned by the wilful act or with the connivance of me/us, the benefit afforded under this policy in respect of such claim shall be forfeited.',
    },
    {
      id: 'insuredSignature', section: 'declaration', label: "Insured's Signature",
      type: 'signature', required: true, page: 1, x0: 32, x1: 224, bottom: 760.3, height: 10,
    },
    { id: 'insuredSignDate', section: 'declaration', label: 'Date', type: 'text', required: true, page: 1, x0: 328, x1: 574, rows: [760.3] },

    // ============ PAGE 3 (landscape) ============
    {
      id: 'propertyListNote', section: 'propertyList', type: 'note', page: 2,
      label: "NB: Claims in respect of damage to building must be accompanied by a builder's estimate.",
    },
  ],
};

// The "List of Property Lost, Stolen or Damaged" table on page 3 is a fixed 31-row x 5-column
// grid (measured off the template's row/column borders) — generated here rather than
// hand-written to keep 155 near-identical field definitions in sync and typo-free.
// Each field carries a `repeat` marker so shared/form-renderer.js renders this as a growable
// "+ Add Item" list (starting with 1 row, capped at the 31 physical rows on the page) instead
// of showing all 31 blanks up front — see SCHEMA.md's "Repeatable row groups" section.
(function addPropertyListRows() {
  const rowBottoms = [
    98.0, 112.0, 126.1, 139.8, 153.8, 167.9, 181.6, 195.6, 209.6, 223.3,
    237.4, 251.4, 265.1, 279.2, 292.8, 306.9, 320.9, 334.6, 348.7, 362.4,
    376.4, 390.5, 404.5, 418.2, 432.3, 445.9, 460.0, 474.1, 487.7, 501.8, 515.8,
  ];
  const columns = [
    { key: 'Number', label: 'Number', x0: 32, x1: 103, maxLength: 4 },
    { key: 'Description', label: 'Description of Property', x0: 110, x1: 418 },
    { key: 'DateAcquired', label: 'Date Acquired', x0: 425, x1: 499, maxLength: 10, placeholder: 'DD/MM/YYYY' },
    { key: 'FromWhom', label: 'From Whom Purchased or Acquired', x0: 506, x1: 706 },
    { key: 'Value', label: 'Value', x0: 713, x1: 796, maxLength: 15 },
  ];
  rowBottoms.forEach((bottom, i) => {
    const rowNum = i + 1;
    columns.forEach((col) => {
      window.FORM_SCHEMA.fields.push({
        id: `propertyItem${rowNum}${col.key}`,
        section: 'propertyList',
        label: col.label,
        type: 'text',
        page: 2,
        x0: col.x0,
        x1: col.x1,
        rows: [bottom],
        repeat: { group: 'propertyItem', row: rowNum },
        ...(col.key === 'Number' ? { defaultValue: String(rowNum) } : {}),
        ...(col.maxLength ? { maxLength: col.maxLength } : {}),
        ...(col.placeholder ? { placeholder: col.placeholder } : {}),
      });
    });
  });
})();
