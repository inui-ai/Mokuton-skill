---
name: mokuton-skill
description: Rebuild existing web pages as working local code, matching their real content, assets, responsive layout, and interactions. Use when the user asks to clone, copy, replicate, or reverse-engineer a website or page, including Framer sites and animated pages (for example "clone this site", "copy this landing page", "replicate this URL", "rebuild this Framer site", "turn this page into Next.js"). Do not use for designing a new site from scratch, scraping or extracting data, or copying content the user does not have rights to.
---

# Mokuton-skill

Recreate the supplied pages in the current app. Match the source before adding a new design direction. Deliver working, editable code: screenshots, iframes, and downloaded production bundles are references, not the implementation.

## 0. Scope and permission gate

Before cloning, confirm all of the following:

- The user owns the site or has the rights to clone it. If unclear, ask.
- Do not clone login, payment, or account pages in a way that could impersonate the original site (phishing risk). Decline or limit such requests.
- Do not capture cookies, tokens, or authenticated content into `docs/research/` or any committed file.
- Flag licensed fonts and images. Offer replacements or attribution, and record the decision.
- If the request is only to study or learn, keep the result local and do not republish.

Stop here if any gate fails.

## 1. Map the work

Read project instructions, the actual framework and scripts, and existing routes. Open the source URLs with the available browser tool. Prefer direct HTTP, asset tools, or APIs for extraction when practical; use the browser to establish appearance and behavior.

Capability check before starting:

- If a browser tool is available, use it for layout, interaction, and state. If not, fall back to `curl` plus HTML/CSS inspection and state the limits: no JavaScript-driven state, no scroll/hover capture, no computed-style measurement.
- If delegation to builders is available, use it for independent pages/sections. If not, follow a single-agent path and build sections in order.

Record a short source-to-local route map and the files each page owns. Stack-specific paths, commands, and conventions live in [project conventions](references/project-conventions.md); follow them for this template. Give origins, pages, and downloads distinct names; add a port or URL hash when readable names collide.

- A first root clone may replace the untouched template homepage.
- Preserve source pathnames for multiple pages from one origin. Query/fragment variations usually represent states of the same route; reproduce those states.
- Preserve existing authored routes/assets. Update them when requested; resolve unrequested route collisions before replacing anything.
- When adding pages to an existing clone, extend its layout and global styles without replacing the styles used by existing pages.
- Use separate apps for different origins unless the user wants a combined app. Combined sites need distinct route prefixes and scoped fonts, styles, and layout.
- Escape literal URL segments that conflict with framework syntax (`_`, `@`, brackets, parentheses) using its supported mechanism, then verify the actual requested URL.

Existing clones are useful starting points: compare them with the current source and record what was reused. Finish when every requested URL has a destination and file ownership is clear.

## 2. Observe before building

Inspect the whole page at desktop and mobile widths. Scroll top to bottom to load lazy media and reveal sticky/pinned scenes. Then exercise menus, tabs, accordions, carousels, hover states, and primary links. Distinguish changes driven by scroll, click, hover, or time; a click imitation of a scroll-driven section is a different product.

Treat each observation as one sample of a rule. Read declared values (computed styles, CSS variables, a library's live options) rather than inferring them from one rendering, and vary viewport width (including wider than the design), viewport height, input, and state until you know what drives each change. Drive the page with the inputs visitors use (wheel, touch, keyboard, pointer); scripted scrolling bypasses behavior attached to them, such as smooth scrolling.

Save source screenshots labeled with viewport, scroll position, and interaction state. Capture alternate-state content/assets. Keep one compact page brief: section order, typography, layout measurements, asset mapping, and interactions. Add section briefs only when they help independent builders.

Read [the inspection reference](references/inspection-guide.md) for extraction and state comparison. For Framer-generated pages, sticky scenes, reveal animations, or animated media, read [Framer and motion](references/framer-and-motion.md).

Use the source's real text and the files it actually loads: fonts, images, SVGs, and video. A same-named substitute from another provider or icon set has different metrics or shapes. Measure important geometry/computed styles. Inspect layered images and media elements before rebuilding a visual as HTML. Track source URL → local asset path and verify content type/dimensions: a `.png` URL may return AVIF.

Use `node scripts/extract-tokens.mjs <source-url>` for tokens and `node scripts/download-assets.mjs manifest.json` for assets.

Finish when every section and meaningful state has enough evidence to build, with unavailable details identified. A large DOM dump does not replace looking at the page.

## 3. Build a complete first pass

Establish fonts, page width, colors, assets, routes, page-wide behavior, and shared components first. Build each shared component with every observed state (hover, focus, breakpoints) so builders reuse it as-is. Reuse fitting components. Prefer CSS for layout/simple motion and an animation library when source behavior needs it.

Build coherent sections with real content. Delegate independent pages/sections after shared files have an owner. Give builders screenshots, relevant measurements/state notes, asset paths, destination files, and a concrete finish line. A concise brief with precise file references is enough; no fixed agent count or per-component paperwork is required.

Recreate in-scope interactions. Preserve real outbound destinations. Rewrite links to local routes when those routes are included; leave out-of-scope destinations pointing to the source and disclose them. Visible controls must perform the behavior they promise.

Run the appropriate project check after an integrated slice; use `npm run health-check` after a slice is integrated. Finish this pass when every requested section/route renders with actual assets and important controls work.

## 4. Compare, repair, repeat

Open source/local pages at the same viewport, scroll position, and state. Let fonts, media, and reveal animations settle. Review the whole page wherever step 2 found a rule changing, plus a viewport wider than the design; judge scroll and pointer behavior with real input. A side-by-side montage locates drift; full-size sections establish detail.

Fix the largest visible differences first: geometry, missing sections/layers, typography/wrapping, asset crop, then spacing and motion. Recheck affected views. Compare animated regions in initial, active, and settled states, including reverse scroll when relevant.

Exercise the real local workflow: navigation between cloned routes, mobile menu, tab/accordion states, carousel boundaries, primary actions, media controls, and observed scroll-linked transitions. Check runtime errors, missing assets, and horizontal overflow. When adding pages, verify existing routes still work. Use a few browser checks at these boundaries rather than assertions about class names.

Run the project's production check. On the compare loop, run `npm run compare <source-url> <local-url>`. Completion requires a successful build and rendered comparison. State remaining differences precisely instead of calling an unchecked result pixel-perfect.

Cap this loop at 3 passes. After 3 passes, stop and report the remaining differences instead of continuing.

## Checklist

- [ ] Scope and permission gate passed.
- [ ] Source-to-local route map recorded.
- [ ] Desktop and mobile observed; interactions exercised.
- [ ] Page brief with assets and interactions written.
- [ ] Fonts, colors, assets, routes, shared components established.
- [ ] All requested sections/routes render with real assets.
- [ ] Important controls work.
- [ ] Production check passes.
- [ ] E2E tests added for cloned routes.
- [ ] Remaining differences stated.

## Deliver

Return preview/run instructions, the source-to-local route map, representative desktop/mobile comparisons, checks actually run, and remaining visual/functional gaps. Keep reference clones in separate apps when maintaining the reusable template.