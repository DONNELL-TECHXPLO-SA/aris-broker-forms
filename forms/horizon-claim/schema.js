// Schema for the Horizon Underwriting Managers "Transit Claim Form".
// Source was already a PDF, exported directly from Word (no third-party converter round-trip).
// Coordinates measured directly from template.pdf (595.3 x 841.9pt, 2 pages).
//
// This form's blanks are plain dotted-ellipsis characters typed inline right after their label
// on the SAME line (e.g. "Insured's Name: …………………"), not drawn underlines or table borders.
// Getting the gap right took three tries, each checked by rendering an actual test fill (not
// estimated from font theory):
//   1. The table-bordered default (5.5) left the answer floating visibly higher than its label.
//   2. Matching the label's exact baseline (2.8, read via PyMuPDF's per-span `origin`) fixed
//      that, but put the answer's baseline exactly where the dots sit — round-bottomed letters
//      (u, s, i, o...) naturally overshoot their own baseline slightly, so at that exact gap they
//      visibly strike through the dots instead of sitting above them.
//   3. `defaultLineGap: 8` below is a deliberate compromise: sits a bit higher than dead-level
//      with the label (like handwriting a touch above a ruled line — not perceptible as
//      "misaligned" at normal reading size) while fully clearing the dots underneath. Values
//      between 2.8 and ~5.5 all still showed visible dot strike-through on round letters at
//      normal zoom; only a bigger jump gave a clean gap.
//
// A handful of fields (ownerDetails, otherInsuranceDetails, policeStationIncidentNumber,
// policeDate) are answered inline in leftover whitespace on the SAME printed line as their
// label — e.g. "...Incident Number:   [answer]   Date:  [answer]" — with no dots at all. Those
// don't need `defaultLineGap`'s dot-clearing lift (there's nothing to clear) and look wrong with
// it: the answer floats above the label instead of sitting level with it. Each gets its own
// `lineGap: 2.8` (the exact-baseline-match value from step 2 above) so it reads as part of the
// same line as its label, the way plain "label: answer" text naturally would.
// The "Details of a claim" table is a real bordered table (rows[] measured off its drawn cell
// borders via get_drawings(), not off any text), so its 24 cells explicitly opt back into the
// engine's normal 5.5 default — see the `lineGap: 5.5` on each one — that convention is
// unaffected by any of the above.
//
// The three "Yes /No" questions are printed as plain inline words with no checkbox — modelled as
// `choice` fields whose two options each mark a small X centered just above "Yes" or "No" itself,
// so the answer reads unambiguously instead of as separate typed text that could be confused with
// either word. Their follow-up detail fields use `showIf` so they only appear on screen (and only
// get stamped onto the PDF) when the relevant answer was actually given.
//
// There is no signature/declaration block anywhere on this form (confirmed by reading every line
// of both pages), so none is modelled here.
// See /SCHEMA.md at the project root for the field-type contract this follows.
window.FORM_SCHEMA = {
  id: 'horizon-claim',
  insurer: 'Horizon Underwriting Managers',
  title: 'Transit Claim Form',
  templateFile: 'template.pdf',
  filenameField: 'insuredName',
  defaultLineGap: 8, // see the file-level comment above for how this value was chosen

  sections: [
    { id: 'header',        title: 'Insured & Contact Details' },
    { id: 'lossDetails',   title: 'Details of Loss' },
    { id: 'cargo',         title: 'Cargo Carried' },
    { id: 'claimDetails',  title: 'Details of a Claim' },
    { id: 'paymentDetails', title: 'Claim Payment Details' },
  ],

  fields: [
    // ============ PAGE 1 ============
    // ---------- Insured & Contact Details ----------
    { id: 'insuredName', section: 'header', label: "Insured's Name", type: 'text', required: true, x0: 117, x1: 438, rows: [223.5] },
    { id: 'policyNumber', section: 'header', label: 'Policy Number', type: 'text', x0: 113, x1: 476, rows: [245.9] },
    { id: 'contactName', section: 'header', label: 'Contact Name', type: 'text', x0: 221, x1: 403, rows: [290.9] },
    { id: 'contactNumber', section: 'header', label: 'Contact Number', type: 'text', x0: 221, x1: 395, rows: [313.5] },
    { id: 'contactEmail', section: 'header', label: 'Email', type: 'text', x0: 221, x1: 406, rows: [335.9] },

    // ---------- Details of Loss ----------
    { id: 'dateOfLoss', section: 'lossDetails', label: 'Date of Loss', type: 'text', x0: 221, x1: 403, rows: [380.9] },
    { id: 'voyageFrom', section: 'lossDetails', label: 'Voyage — From', type: 'text', x0: 136, x1: 262, rows: [403.4] },
    { id: 'voyageTo', section: 'lossDetails', label: 'Voyage — To', type: 'text', x0: 280, x1: 403, rows: [403.4] },
    {
      id: 'briefDescriptionOfLoss', section: 'lossDetails', label: 'Brief Description of Loss',
      type: 'text', multiline: true, x0: 42, x1: 518,
      rows: [448.4, 462.9, 477.4, 491.9, 506.4, 520.9, 535.4, 549.9, 564.3],
    },

    // ---------- Cargo Carried ----------
    // The printed line is "Are you the owner of the goods?          Yes  /No" — a small X marks
    // whichever word applies, centered a few pt above the word so it never overlaps the letters.
    {
      id: 'ownerOfGoods', section: 'cargo', label: 'Are You the Owner of the Goods?',
      type: 'choice', markSize: 7,
      options: [
        { value: 'yes', label: 'Yes', x: 331.7, y: 595.3 },
        { value: 'no',  label: 'No',  x: 355.0, y: 595.3 },
      ],
    },
    {
      id: 'ownerDetails', section: 'cargo', label: 'If No, Details of the Owner',
      type: 'text', x0: 230, x1: 558, rows: [631.9], lineGap: 2.8,
      showIf: { field: 'ownerOfGoods', equals: 'no' },
    },
    {
      id: 'otherInsuranceCover', section: 'cargo', label: 'Did Any Other Insurance Cover the Goods at the Time of Loss?',
      type: 'choice', markSize: 7,
      options: [
        { value: 'yes', label: 'Yes', x: 331.7, y: 640.3 },
        { value: 'no',  label: 'No',  x: 355.0, y: 640.3 },
      ],
    },
    {
      id: 'otherInsuranceDetails', section: 'cargo', label: 'If Yes, Particulars and Name of the Insurer',
      type: 'text', x0: 316, x1: 558, rows: [676.8], lineGap: 2.8,
      showIf: { field: 'otherInsuranceCover', equals: 'yes' },
    },
    { id: 'inspectionDetails', section: 'cargo', label: 'If Goods Are Damaged, Where Can They Be Inspected? (Contact Name and Phone Number)', type: 'text', x0: 36, x1: 558, rows: [712.0], startSize: 6, floorSize: 5 },
    {
      id: 'policeNotified', section: 'cargo', label: 'Have Police Been Notified?',
      type: 'choice', markSize: 7,
      options: [
        { value: 'yes', label: 'Yes', x: 331.7, y: 707.7 },
        { value: 'no',  label: 'No',  x: 355.0, y: 707.7 },
      ],
    },
    {
      id: 'policeStationIncidentNumber', section: 'cargo', label: 'If Yes, What Station? Incident Number',
      type: 'text', x0: 213, x1: 318, rows: [744.3], lineGap: 2.8,
      showIf: { field: 'policeNotified', equals: 'yes' },
    },
    {
      id: 'policeDate', section: 'cargo', label: 'Date (Reported to Police)',
      type: 'text', x0: 352, x1: 558, rows: [744.3], lineGap: 2.8,
      showIf: { field: 'policeNotified', equals: 'yes' },
    },

    // ============ PAGE 2 ============
    { id: 'otherActionToReduceLoss', section: 'cargo', label: 'Have You Taken Any Other Action to Reduce Your Loss? If Yes, Please Provide Details', type: 'text', page: 1, x0: 36, x1: 558, rows: [100.0] },

    // ---------- Details of a Claim ----------
    {
      id: 'claimItemsNote', section: 'claimDetails', type: 'note', page: 1,
      label: 'Details of a claim — list each commodity/item being claimed for, with details of the loss or damage, the insured amount, and the amount claiming for.',
    },
    // NOTE: the rest of the "Details of a Claim" / "Claim Payment Details" fields are appended
    // below, after the claim-items repeat group is injected — see the trailing pushes at the
    // bottom of this file. Keeping them out of this literal array (rather than splicing them in
    // afterwards) would put the repeat-group table AFTER the supporting-documents free-text
    // block and the bank details in the rendered form, instead of matching the paper's order.
  ],
};

// The "Details of a claim" table is a fixed 6-row x 4-column bordered table (measured off the
// template's cell borders via get_drawings(), not off any text) — generated here rather than
// hand-written, matching the same pattern as forms/charter-risk-property-loss-damage-claim's
// property list. Rendered as a growable "+ Add item" list via the `repeat` field marker (see
// SCHEMA.md's "Repeatable row groups"). lineGap is explicitly reset to the engine's normal 5.5
// default here since these rows come from real drawn cell borders, unlike this schema's
// dotted-line fields — see the file-level comment for why those two need different gaps.
(function addClaimItemRows() {
  const rowBottoms = [189.9, 210.6, 232.8, 255.1, 276.6, 299.7];
  const columns = [
    { key: 'Commodity', label: 'Commodities Carried', x0: 47, x1: 161, floorSize: 5, maxLength: 55 },
    { key: 'Details', label: 'Details of Loss and/or Damage', x0: 168, x1: 409 },
    { key: 'InsuredAmount', label: 'Insured Amount', x0: 416, x1: 494, maxLength: 20 },
    { key: 'ClaimingAmount', label: 'Amount Claiming For', x0: 501, x1: 572, maxLength: 20 },
  ];
  rowBottoms.forEach((bottom, i) => {
    const rowNum = i + 1;
    columns.forEach((col) => {
      window.FORM_SCHEMA.fields.push({
        id: `claimItem${rowNum}${col.key}`,
        section: 'claimDetails',
        label: col.label,
        type: 'text',
        page: 1,
        x0: col.x0,
        x1: col.x1,
        rows: [bottom],
        lineGap: 5.5,
        repeat: { group: 'claimItem', row: rowNum },
        ...(col.floorSize ? { floorSize: col.floorSize } : {}),
        ...(col.maxLength ? { maxLength: col.maxLength } : {}),
      });
    });
  });
})();

// Remaining "Details of a Claim" and "Claim Payment Details" fields, pushed after the claim-items
// repeat group above so the rendered order matches the paper: item table, then supporting
// documents, then bank details.
window.FORM_SCHEMA.fields.push(
  {
    id: 'supportingDocumentsNote', section: 'claimDetails', type: 'note', page: 1,
    label: 'Please provide supporting documents such as: Invoice indicating the value of goods claimed / Repair/Replacement quotations (if applicable); Consignment note/Freight Invoice.',
  },
  {
    id: 'supportingDocumentsDetails', section: 'claimDetails', label: 'Supporting Documents — Further Details',
    type: 'text', multiline: true, page: 1, x0: 78, x1: 516,
    rows: [388.4, 402.9, 417.3, 431.8, 446.3, 460.9, 475.3, 489.8, 504.3],
  },
  // ---------- Claim Payment Details ----------
  { id: 'nameOfBank', section: 'paymentDetails', label: 'Name of Bank', type: 'text', page: 1, x0: 148, x1: 508, rows: [562.3] },
  { id: 'accountName', section: 'paymentDetails', label: 'Account Name', type: 'text', page: 1, x0: 148, x1: 501, rows: [591.2] },
  { id: 'accountNumber', section: 'paymentDetails', label: 'Account Number', type: 'text', page: 1, x0: 148, x1: 501, rows: [620.2] },
  { id: 'branchCode', section: 'paymentDetails', label: 'Branch Code', type: 'text', page: 1, x0: 148, x1: 498, rows: [649.2], maxLength: 10, align: 'center' },
);
