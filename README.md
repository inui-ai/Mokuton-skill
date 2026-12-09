# Mokuton-skill

A Next.js 16 starter for cloning existing websites as working local code.

This repository bundles two things:

- **A runnable Next.js app** at the project root (`src/app/`, Tailwind CSS 4, shadcn/ui, TypeScript). Run it with `npm run dev`.
- **The `mokuton-skill`** under `.agents/skills/mokuton-skill/`. It guides an AI agent through cloning a website step by step.

## Project structure

```
src/
  app/              # Next.js routes
  components/       # React components
    ui/             # shadcn/ui primitives
    sites/<site>/   # Source-specific components, including extracted SVGs
  lib/
    utils.ts        # cn() utility (shadcn)
  types/            # TypeScript interfaces
  hooks/            # Custom React hooks
public/
  sites/<site>/     # Source-specific images, fonts, video, and other assets
docs/
  research/<site>/  # Page brief, asset map, and inspection evidence
  design-references/ # Screenshots and visual references
scripts/            # Helper scripts
.agents/
  skills/
    mokuton-skill/  # Canonical cloning workflow
.claude/
  commands/
    clone-website.md # Thin Claude Code invocation bridge
evals/
  prompts.md        # Eval prompts
e2e/
  home.spec.ts      # Playwright E2E tests
playwright.config.ts
```

## Scripts

- `scripts/check-skill.sh` — validates the skill (frontmatter, links, duplicates).
- `scripts/download-assets.mjs` — downloads assets from a manifest JSON.
- `scripts/compare.mjs` — compares source vs. local screenshots at set widths and reports a diff score.
- `scripts/health-check.mjs` — checks local routes for overflow, failed requests, console errors, and missing images.
- `scripts/extract-tokens.mjs` — extracts design tokens from a source URL into CSS variables.

## Testing

End-to-end tests use Playwright.

```bash
npm run test:e2e
```

## How it works

You give a website URL.
The agent opens that site in a browser and studies it: layout, text, images, fonts, animations, and how it behaves on mobile.
The agent builds a local copy in this Next.js app, using the real text and assets, section by section.
The agent compares the local copy to the original and fixes the differences.
You preview the result with `npm run dev`.

## What it is for

- Rebuilding an existing website as your own editable code.
- Learning how a site is built, including Framer and animated pages.
- Making a local, working version you can change, host, or study.

It is not for copying content you do not own or bypassing protections. Use it only for sites you have rights to or for learning.

## Credits

Big thanks to [JCodesMore](https://github.com/JCodesMore) for the original `ai-website-cloner-template` that this project builds on.

## License

MIT