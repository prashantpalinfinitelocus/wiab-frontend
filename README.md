# WIAB — frontend

Next.js 16, React 19, TypeScript, Tailwind CSS v4.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

Copy `.env.example` to `.env.local` for local settings. `docker build .` produces the
Cloud Run image (standalone server on port 8080, liveness at `/health`).

See `CLAUDE.md` for conventions (1rem = 10 design px, tokens in `app/globals.css`,
`app/ui` primitives).
