# Site for the Blob-D deep-kernel reproduction and extension

Static Vite site. `npm ci`, `npm run build` (writes `public/data.json` from validated results, then `dist/`), `npm run check` (projection check). Exports are checked with `python3 website/tools/check_export.py <file>` from the package folder. Design notes: `UI-SPEC.md`; review: `UNSLOP_REVIEW.md`.
