# validate

- validate_extension.py: independent checks on the raw JSONL and receipts; imports nothing from src/ or scripts/. Use `--out "$(mktemp -d)/v.json"` to rerun it without touching the saved record.
- rerun_clean.py: the clean rerun into results/rerun/.
- compare_rerun.py: compares the rerun with the first run and writes results/rerun.json (exclusive create, so it refuses to run again over the saved record).
