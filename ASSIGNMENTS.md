# Form assignments

18 forms, 3 people, 6 each. Update your own rows as you go — don't edit
someone else's row.

| # | Source file | Insurer | Slug (`forms/<slug>/`) | Owner | Status |
|---|---|---|---|---|---|
| 1 | Old Mutual Glass Claim Form.pdf | Old Mutual | `glass-claim` | Donnell | ✅ Done |
| 2 | Old Mutual Motor Accident Claim Form.pdf | Old Mutual | `old-mutual-motor-accident-claim` | Donnell | ✅ Done |
| 3 | Old Mutual Motor Theft Claim Form.pdf | Old Mutual | `old-mutual-motor-theft-claim` | Donnell | Not started |
| 4 | Old Mutual Property Loss Damage Claim Form.pdf | Old Mutual | `old-mutual-property-loss-damage-claim` | Donnell | Not started |
| 5 | Old Mutual Public Liability Accident Report Form - Openbare.pdf | Old Mutual | `old-mutual-public-liability-accident-report` | Donnell | Not started |
| 6 | Guardrisk-Property-claim-form-2025 new.pdf | Guardrisk | `guardrisk-property-claim` | Donnell | Not started |
| 7 | Bryte Motor-Claim-Form_combined_1220_FINAL.pdf | Bryte | `bryte-motor-claim` | Sam | Not started |
| 8 | Bryte Non-motor-Claim-Form_629_FINAL_.pdf | Bryte | `bryte-non-motor-claim` | Sam | Not started |
| 9 | HDI Claim Form.pdf | HDI | `hdi-claim` | Sam | Not started |
| 10 | Sintelum Property Claim Form - Updated 26 July 2022.pdf | Sintelum | `sintelum-property-claim` | Sam | Not started |
| 11 | Santam- Motor- Accident Claim form.pdf | Santam | `santam-motor-accident-claim` | Sam | Not started |
| 12 | Santam Drone Claims Notification Sheet.pdf | Santam | `santam-drone-claims-notification` | Sam | Not started |
| 13 | AIG Corporate Travel Claim Form.pdf | AIG | `aig-corporate-travel-claim` | Eugene | Not started |
| 14 | Charter Risk Motor Glass Claim Form.pdf | Charter Risk | `charter-risk-motor-glass-claim` | Eugene | Not started |
| 15 | Charter Risk Motor Vehicle Claim Form.pdf | Charter Risk | `charter-risk-motor-vehicle-claim` | Eugene | Not started |
| 16 | Charter Risk Property Loss - Damage Claim Form.**docx** | Charter Risk | `charter-risk-property-loss-damage-claim` | Eugene | Not started — convert to PDF first, see `prompt.md` step 0 |
| 17 | Saws capital alliance Funeral Claim Form - Compulsory Benefit.**doc** | Saws Capital Alliance | `saws-capital-alliance-funeral-claim` | Eugene | Not started — convert to PDF first, see `prompt.md` step 0 |
| 18 | Horizon Claim Form.pdf | Horizon | `horizon-claim` | Eugene | Not started |

Status values: `Not started` → `In progress` → `Ready for review` → `✅ Done`.

## Rules to avoid collisions

- Your own form lives entirely in `forms/<your-slug>/` — nothing outside
  that folder needs to change except **uncommenting your own line** in
  `forms/registry.js` when you're done.
- Don't edit `shared/*`, `form.html`, or `index.html`. If you hit a case the
  shared engine genuinely can't handle (a field type not in `SCHEMA.md`),
  stop and raise it with the group instead of patching it yourself — a
  silent change to `shared/` affects all 18 forms.
- Two of Eugene's source files are Word docs, not PDFs — convert them to
  PDF first (see `prompt.md`, step 0) before starting the normal process.
- Use `prompt.md` for the actual build process for each of your 6 forms.
