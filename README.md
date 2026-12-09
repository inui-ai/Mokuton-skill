# Mokuton-skill

A Next.js 16 starter for cloning existing websites as working local code.

This repository bundles two things:

- **A runnable Next.js app** at the project root (`src/app/`, Tailwind CSS 4, shadcn/ui, TypeScript). Run it with `npm run dev`.
- **The `mokuton-skill`** under `.agents/skills/mokuton-skill/`. It guides an AI agent through cloning a website step by step.

## Expected clone structure

When cloning a site, use these folders:

- `src/app/` — routes and pages
- `src/components/sites/<site>/` — site components
- `public/sites/<site>/` — site assets
- `docs/research/<site>/` — research notes and comparisons

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
```

## Docker

```bash
docker compose up
```

## Scripts

- `scripts/check-skill.sh` — validates the skill (frontmatter, links, duplicates).
- `scripts/download-assets.mjs` — downloads assets from a manifest JSON.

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