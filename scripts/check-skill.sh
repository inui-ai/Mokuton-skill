#!/usr/bin/env bash
set -euo pipefail

SKILL_DIR=".agents/skills/mokuton-skill"
SKILL_FILE="$SKILL_DIR/SKILL.md"

if [ ! -f "$SKILL_FILE" ]; then
  echo "Missing $SKILL_FILE" >&2
  exit 1
fi

# No duplicate skill folders: only mokuton-skill should exist under .agents/skills
skill_count=$(find .agents/skills -mindepth 1 -maxdepth 1 -type d | wc -l)
if [ "$skill_count" -ne 1 ]; then
  echo "Expected exactly one skill folder under .agents/skills, found $skill_count" >&2
  find .agents/skills -mindepth 1 -maxdepth 1 -type d >&2
  exit 1
fi

# Frontmatter name must match folder name
name=$(sed -n 's/^name: *//p' "$SKILL_FILE" | head -n1)
if [ "$name" != "mokuton-skill" ]; then
  echo "Frontmatter name '$name' does not match folder 'mokuton-skill'" >&2
  exit 1
fi

# Description length limit
desc=$(sed -n 's/^description: *//p' "$SKILL_FILE" | head -n1)
if [ "${#desc}" -gt 1024 ]; then
  echo "Description is ${#desc} chars, limit is 1024" >&2
  exit 1
fi

# Relative links in SKILL.md must resolve
links=$(grep -oE '\]\(([^)]+)\)' "$SKILL_FILE" | sed 's/](//;s/)$//')
broken=0
while IFS= read -r link; do
  [ -z "$link" ] && continue
  if [[ "$link" == http* || "$link" == mailto:* || "$link" == \#* ]]; then
    continue
  fi
  target="$SKILL_DIR/$link"
  if [ ! -e "$target" ]; then
    echo "Broken relative link: $link" >&2
    broken=1
  fi
done <<< "$links"
if [ "$broken" -ne 0 ]; then
  exit 1
fi

echo "Skill check passed."