# Phase 3 lint correction

Replace `app/archive/page.tsx` with the included version.

Changes:
- The initial archive fetch is scheduled with `window.setTimeout` inside the effect, and the timer is cleaned up on unmount. This avoids synchronously invoking `loadArchive()` from the effect body when that function updates React state.
- The command-centre navigation uses `next/link` instead of a raw anchor.

No API routes, Prisma schema, database data, or environment files are changed.

After extracting into the repository root, run:

```powershell
npm run lint
npm run build
```
