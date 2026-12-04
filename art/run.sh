#!/bin/bash
# Regenerate every character image listed in art/jobs.tsv (skips ones already done).
cd "$(dirname "$0")/.."
set -a; . ../videos/student-exam-vo/work/.env >/dev/null 2>&1; set +a
P=$(ls -d ~/.claude/plugins/cache/hyperframes/hyperframes/*/skills/hyperframes/scripts/plugin-cli.mjs | tail -1)
while IFS=$'\t' read -r name aspect note width; do
  [ -f "art/final/$name.png" ] && continue
  echo "== $name"
  python3 scripts/regen-character.py "src/assets/img/$name.png" "$note" "art/raw/$name.png" "$aspect" </dev/null || { echo "FAILED gen $name"; continue; }
  node "$P" remove-background "art/raw/$name.png" -o "art/new/$name.png" </dev/null >/dev/null 2>&1 || { echo "FAILED bg $name"; continue; }
  node scripts/cutout.mjs "art/raw/$name.png" "art/new/$name.png" "art/final/$name.png" "$width" </dev/null
done < art/jobs.tsv
echo ALL-DONE
