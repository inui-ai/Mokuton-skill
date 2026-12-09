# Project conventions (Next.js 16 starter)

Stack-specific details for the bundled template. Read this when mapping work in step 1.

## Stack

- Framework: Next.js 16 (App Router, React 19, TypeScript strict).
- UI: shadcn/ui (Base UI primitives, Tailwind CSS v4, `cn()` utility).
- Icons: Lucide React (default; replaced/supplemented by extracted SVGs).
- Styling: Tailwind CSS v4 with oklch design tokens.
- Deployment: Vercel.

## Commands

- `npm run dev` — start dev server.
- `npm run build` — production build.
- `npm run lint` — ESLint check.
- `npm run typecheck` — TypeScript check.
- `npm run check` — lint + typecheck + build + test:e2e.
- `npm run test:e2e` — Playwright E2E tests.
- `npm run compare` — source vs. local screenshot comparison.
- `npm run health-check` — route health check.
- `npm run extract-tokens` — design token extraction.

## Paths

- `src/app/` — routes and pages.
- `src/components/ui/` — shadcn/ui primitives.
- `src/components/sites/<site>/` — source-specific components, including extracted SVGs.
- `src/lib/utils.ts` — `cn()` utility.
- `src/types/` — TypeScript interfaces.
- `src/hooks/` — custom React hooks.
- `public/sites/<site>/` — source-specific images, fonts, video, and other assets.
- `docs/research/<site>/` — page brief, asset map, and inspection evidence.
- `docs/design-references/` — screenshots and visual references.
- `scripts/` — helper scripts.

## Conventions

- TypeScript strict mode, no `any`.
- Named exports, PascalCase components, camelCase utils.
- Tailwind utilities or scoped CSS; avoid inline styles unless behavior needs dynamic values.
- 2-space indentation.
- Responsive: mobile-first.

## Testing

- E2E tests live in `e2e/`. Add a `<site>.spec.ts` for each cloned route.
- Use `e2e/cloned-site.spec.ts.example` as a starting point.

## Scripts

- `scripts/check-skill.sh` — validates the skill.
- `scripts/download-assets.mjs` — downloads assets from a manifest.
- `scripts/compare.mjs` — source vs. local screenshot comparison.
- `scripts/health-check.mjs` — route health check.
- `scripts/extract-tokens.mjs` — design token extraction.

## Agent workflow

- Edit `.agents/skills/mokuton-skill/` for cloning-workflow changes. It is the canonical skill.
- Keep `.claude/commands/clone-website.md` as a thin Claude Code bridge to the canonical skill; do not duplicate the workflow there.