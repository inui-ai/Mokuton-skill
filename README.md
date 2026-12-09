# Mokuton-skill

A Next.js 16 starter for cloning existing websites as working local code.

This repository bundles two things:

- **A runnable Next.js app** at the project root (`src/app/`, Tailwind CSS 4, shadcn/ui, TypeScript). Run it with `npm run dev`.
- **The `mokuton-skill`** under `.claude/skills/mokuton-skill/` and `.agents/skills/mokuton-skill/`. It guides an AI agent through cloning a website step by step.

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

## License

MIT