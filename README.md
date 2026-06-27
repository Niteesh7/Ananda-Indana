# 53B Density Correction Tool & UG Tank-Dip Tool

A React (Vite) web app that returns the **corrected density @ 15 °C** for a given
observed density and observed temperature, using the ASTM Table 53B lookup data
exported from `ATSM_Data.xlsx`.

## How the calculation works

The Excel sheet is a lookup grid:

| Column     | Range                              |
| ---------- | ---------------------------------- |
| Temp (°C)  | 5.00 – 50.00, step 0.25            |
| Observed   | 700 – 870 kg/m³, whole numbers     |
| Corrected  | density @ 15 °C                    |

Inputs land exactly on this grid, so the app does a **direct table lookup** (no
interpolation). The full table is bundled as `src/atsmData.json` so the app is
fully static — no backend needed.

- **Corrected Density @ 15 °C** — looked up from the table.
- **Invoice Variance** = `corrected − invoice density`. Shown only when an invoice
  density is entered. Marked *WITHIN LIMIT* when `|variance| ≤ 5.0 kg/m³`
  (configurable via `VARIANCE_LIMIT` in `src/lookup.js`).

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## Deploy to GitHub Pages

1. Create a new GitHub repository and push this folder to the `main` branch.
2. In the repo: **Settings → Pages → Build and deployment → Source = GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the app
   and publishes it. The live URL appears in the workflow's *deploy* job.

The Vite `base` is set to `./` (relative), so the app works at any Pages sub-path
without hard-coding the repository name.

## Regenerating the data

If `ATSM_Data.xlsx` changes, re-export `src/atsmData.json` (Temp → Observed →
Corrected columns) keeping the same shape: `{ meta, table: { "<temp>": [<corrected by density>] } }`.
