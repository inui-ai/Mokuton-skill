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

## Example comparison

This archive shows how a finished clone is reviewed, section by section.

This example was captured with an iframe rig and a standalone clone at `/index.html`. It was not produced by `npm run compare` or a Next.js route.

- Source: `nexusagent.framer.ai` (Framer).
- Local clone: `/index.html`.
- Capture: iframe rig at desktop 1440×900 and mobile 390×844, desktop scale 0.6028.
- Each pair uses the same scroll position. Left is the source, right is the clone.
- The free-plan "Made in Framer" badge is hidden. It is not part of the design.

### Hero

| Source | Clone |
| --- | --- |
| ![Source hero](docs/design-references/nexusagent/hero-src.png) | ![Clone hero](docs/design-references/nexusagent/hero-clone.png) |

### Problem

| Source | Clone |
| --- | --- |
| ![Source problem](docs/design-references/nexusagent/problem-src.png) | ![Clone problem](docs/design-references/nexusagent/problem-clone.png) |

### Solution (pinned scene)

| Source | Clone |
| --- | --- |
| ![Source solution](docs/design-references/nexusagent/solution-src.png) | ![Clone solution](docs/design-references/nexusagent/solution-clone.png) |

### Process

| Source | Clone |
| --- | --- |
| ![Source process](docs/design-references/nexusagent/process-src.png) | ![Clone process](docs/design-references/nexusagent/process-clone.png) |

### Testimonials

| Source | Clone |
| --- | --- |
| ![Source testimonials](docs/design-references/nexusagent/testi-src.png) | ![Clone testimonials](docs/design-references/nexusagent/testi-clone.png) |

### Footer

| Source | Clone |
| --- | --- |
| ![Source footer](docs/design-references/nexusagent/footer-src.png) | ![Clone footer](docs/design-references/nexusagent/footer-clone.png) |

### Mobile 390

| Source | Clone |
| --- | --- |
| ![Source mobile hero](docs/design-references/nexusagent/m-hero-src.png) | ![Clone mobile hero](docs/design-references/nexusagent/m-hero-clone.png) |
| ![Source mobile problem](docs/design-references/nexusagent/m-problem-src.png) | ![Clone mobile problem](docs/design-references/nexusagent/m-problem-clone.png) |

### Differences

| Section | Main difference |
| --- | --- |
| Hero | Clone card is about 850px tall; source is about 900px. |
| Problem | Icon tiles are 64px; source is 56px. |
| Solution (pinned) | Clone scroll is 520vh; source is about 4279px. States are rebuilt, not pixel-copied. |
| Process | Clone stage is 511px tall. Steps respond to hover and click. |
| Testimonials | Local stock portraits. Three quotes share one attribution, as in the source. |
| Footer | Band image uses `agent-design.png`. Wordmark is about 340px; source is about 380px. |
| Mobile 390 | Hero media is 500px tall; source is about 560px. |

All copy was extracted from the DOM. There were no console errors and no horizontal scroll at 1440, 944, 809, or 390px.

Use `npm run compare <source-url> <local-url>` to make a report like this. It writes side-by-side images and a per-viewport diff score.

## Credits

Big thanks to [JCodesMore](https://github.com/JCodesMore) for the original `ai-website-cloner-template` that this project builds on.

## License

MIT