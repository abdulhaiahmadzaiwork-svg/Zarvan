# Mining and petroleum contract register: data

Page: `/industry-intelligence/mining-petroleum-contracts` (route `src/routes/industry-intelligence/mining-petroleum-contracts.tsx`, logic in `src/lib/register.ts`, components in `src/components/register/`).

## Files

| File | Holds |
|---|---|
| `contracts.json` | One record per contract (legal instrument). Amendments, extensions and terminations go in the record's `history`, not as new records. |
| `companies.json` | Contractors and operators, referenced from contracts by `id`. |
| `commodities.json` | Commodity groups, commodities and the fixed colour of each commodity, used site-wide. |
| `provinces-geometry.json` | The 34 provinces (geoBoundaries ADM1, public domain) with projected SVG paths. Contracts reference provinces by ISO code (`AF-BAL`). |
| `sample/` | 190 illustrative records for development previews only. Never published. |
| `templates/contracts-import-template.csv` | Blank master sheet with two example rows (ignored because they start with `#`). |
| `templates/current-register.csv` | The current published records in the master-sheet format: start the master sheet from this file. |

Every figure on the page is computed from these files. A contract covering several provinces counts once nationally and once in each province.

## Publication rules

- Only records with `publication: "published"` are shown. `draft` records and records with verification `under-review` are filtered out before anything is rendered or exported.
- Missing items are `null` and show as "Not publicly disclosed". Never enter 0 for an unknown figure.
- `investment.basis` is `commitment` (counted in the US$ commitment total) or `contract price` (shown on the contract, never added to investment). Other currencies are never converted or added.
- `operator` stays `null` unless a source names the operator.
- `internal_notes` in the sheet is never copied into the published data.

## Updating the register

1. Edit the master sheet (start from `templates/current-register.csv`). In Excel, save as "CSV UTF-8".
2. Check it: `node scripts/register-import.mjs path/to/sheet.csv`. The check reports duplicate ids, possible duplicates (same name and date), missing required fields, invalid provinces, unknown commodities, invalid dates and numbers, missing sources, and company names similar to existing ones.
3. Review the converted output: `node scripts/register-import.mjs sheet.csv --out /tmp/converted.json`.
4. Apply when there are no errors: `node scripts/register-import.mjs sheet.csv --apply`. Records already stored keep the detail the sheet does not carry (notes, history, source titles); empty cells never erase stored values. Records missing from the sheet are listed and removed.
5. Run `npm test`, review the git diff, commit and deploy in the normal way.

## Sample preview

`VITE_REGISTER_SAMPLE=true npx vite build` builds the page with the 190 sample records, a visible sample notice and `noindex`. Adding `?dataset=recorded` to the address shows the recorded contracts in that preview. Normal builds never load the sample.
