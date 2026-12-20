# WIAB — frontend

@AGENTS.md

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4. Mobile web first;
desktop (≥700px, the `md` breakpoint) where designed. Same setup as `turjm-fe`.
Figma file: _(add link)_.

Package manager: npm. Check with `npx tsc --noEmit -p .` and `npx eslint <paths>`.

## Sizing: 1rem = 10 design px

- `html` font-size is fluid (`globals.css`): 1rem = 10px at the mobile frame
  width (`--size`) and at the desktop frame (`--size` / `--size-h`), scaling
  with the viewport. Set those to the Figma frame sizes.
- Convert every Figma px value to rem by dividing by 10 (16px → `1.6rem`), and
  use arbitrary values: `text-[1.6rem]`, `w-[35.8rem]`. Don't use px, and don't
  use Tailwind's numeric spacing scale for design values.
- Letter-spacing in % from Figma → `em` (`tracking-[0.04em]` for 4%).
- Full-height layout uses `dvh` (not `svh`/`vh`).

## Colours and utilities (app/globals.css)

- Brand colours are tokens in `@theme inline`. **Before using a Figma colour
  that isn't a token, add it to globals.css first**, then use the class.
- `@theme inline` may not emit the CSS variables, so don't rely on
  `var(--color-…)` at runtime; use the classes.
- `debug` utility (yellow outlines for layout debugging) — never commit it.

## Components

- `app/ui/` — primitives: `Heading` (`Tag` h1–h6), `Text` (`Tag` p/span/div).
- `app/components/<Name>/<Name>.tsx` — composed pieces and sections.
- **Use `Heading` and `Text` for all text content.**
- Merge classes with `cn()` from `app/lib/utils` (clsx + tailwind-merge);
  every component takes `className`.
- Pages pass data down: the page holds the content array, a `…Section`
  component loops over it.
- Prefer pseudo-elements/CSS over extra DOM; animate height with the
  `grid-rows-[0fr]→[1fr]` trick, not JS measuring.
- Images: download Figma assets into `public/` (never hotlink Figma URLs),
  import them statically, give `sizes` for large images.

## Forms and data

- The browser never calls the Go API: Server Actions (`app/actions/*`) and
  Server Components (`app/lib/server/queries.ts`) call it via the server-only
  client in `app/lib/server/api.ts`, so the network tab shows only page POSTs.
- Server Actions take plain arguments (strings, numbers, objects), never
  `FormData`: a load balancer firewall may 403 multipart POSTs to a page.
- Session tokens live in httpOnly cookies (`app/lib/server/session.ts`). Only
  auth actions set cookies; the game sync action must not (it would
  re-render the page every 400 ms).
- Fresh Tap is server-authoritative: the client draws server state and
  reports taps `{b, t}`; never compute score, lives or rules in the browser.

## Deploy

- `Dockerfile` builds the `output: "standalone"` server (port 8080);
  `/health` is the liveness probe.

## Git

- Feature branches off `dev`; commit only when asked.
- Don't commit `.claude/` or a leftover `debug` class.
- Never mention Claude or Anthropic in commits: no `Co-Authored-By` trailer,
  no "Generated with Claude Code" line, not in messages or PR descriptions.
