#!/bin/bash
# Faithfully upscale every image in art/upscale-jobs.txt (skips ones already done).
cd "$(dirname "$0")/.."
set -a; . ../videos/student-exam-vo/work/.env >/dev/null 2>&1; set +a
while read -r name width; do
  [ -f "art/upscaled/$name.png" ] && continue
  node scripts/upscale.mjs "src/assets/img/$name.png" "art/upscaled/$name.png" "$width" </dev/null || echo "FAILED $name"
done < art/upscale-jobs.txt
echo ALL-DONE
