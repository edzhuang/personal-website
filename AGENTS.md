# AGENTS.md

## Cursor Cloud specific instructions

This repository is a single **Next.js 16 (App Router, Turbopack)** personal portfolio site. It is fully static — there is no backend, database, environment variables, or external service, and there are no automated tests.

- Package manager is **pnpm** (see `pnpm-lock.yaml`). Node and pnpm are already available in the environment; the startup update script runs `pnpm install`.
- Standard commands are defined in `package.json` scripts: `pnpm dev` (dev server on port 3000), `pnpm build`, `pnpm start`, and `pnpm lint`.
- To run the site during development, use `pnpm dev` and open `http://localhost:3000`. Start it in a background/`tmux` session since it is a long-running process.
- The bio and projects live in `lib/data.ts`, and the home page is `app/page.tsx`. Each article is one MDX file in `content/`: the file name is its address, and `title`, `description` and `date` (YYYY-MM-DD) go at the top. `app/[slug]/page.tsx` renders them all, and the home page list, link previews and sitemap read from the same files. Components an article can use are listed in `mdx-components.tsx`. LaTeX goes between `$` signs, or `$$` on their own lines for an equation, so a literal dollar sign is written `\$`. The site is dark only; its colors are in `app/globals.css`.
- `next.config.ts` sets `allowedDevOrigins` so the dev server can be reached from proxied/preview hosts — keep this in mind if the site must be accessed from a non-localhost origin.
