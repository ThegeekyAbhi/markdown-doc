# CLAUDE.md

Customised fork of [Docmost](https://github.com/docmost/docmost), self-hosted for a small team.

## Hosting / deploying → read `DEPLOY.md`
`DEPLOY.md` is the complete, step-by-step VM guide (requirements, install, backups, updates,
recovery, troubleshooting, and rules for agents in its section 11). Follow it exactly.
Everything operational goes through `deploy/docmost.sh`.

Hard rules:
- Never commit `deploy/.env`, `deploy/data/` or `deploy/backups/` (git-ignored; they hold secrets and data).
- Never run `./docmost.sh restore`, delete `$DATA_DIR`, or regenerate `deploy/.env` without explicit human confirmation.
- No SMTP / S3 / SSO in this deployment, on purpose. Members are added by admins (see below).

## What we changed vs upstream
- **Admin-created accounts**: `POST /api/workspace/members/create` (`CreateMemberDto`,
  `WorkspaceInvitationService.createMember`). UI: `features/workspace/components/members/components/add-members-modal.tsx`.
- **Admin password reset**: `POST /api/workspace/members/reset-password`
  (`WorkspaceService.resetMemberPassword`). It revokes sessions and disconnects websockets.
- **UI restyle**: Tailwind 4 (no Preflight) + shadcn **alongside** Mantine.
  - Tokens live in `apps/client/src/styles/tokens.css`. They are mapped to Tailwind in
    `styles/tailwind.css` (`@theme inline`) and to Mantine in `src/theme.ts` (`tokenBridge`).
  - Dark mode keys off `[data-mantine-color-scheme=dark]`.
  - The primary colour is neutral "ink" (near-white in dark mode). Filled primary components use
    `var(--accent-text)` for their text (set in `theme.ts`).
- **Layout** (`apps/client/src/components/layouts/global/`):
  - The sidebar runs full height (`layout="alt"`): workspace card at the top, account and
    notifications at the bottom (`sidebar/sidebar-chrome.tsx`, `top-menu.tsx`).
  - The content top bar (`app-header.tsx`) holds a breadcrumb, the space switcher and search.
    Page routes skip it; their page header carries the space switcher instead.
- Comments panel, Home/space lists (`components/common/page-list.tsx`), space tiles, the Spaces
  list and the Figma-style collaboration carets (`features/editor/extensions/utils.ts`) were redesigned.

## Dev
- Backend + DB via Docker: `cd deploy && ./docmost.sh setup http://localhost:3000 && ./docmost.sh start`.
- Frontend with hot reload against it: `cd apps/client && APP_URL=http://localhost:3000 pnpm exec vite` → http://localhost:5173.
  Don't run the root `pnpm dev`; it starts a second backend.
- Type-check: `pnpm exec tsc --noEmit -p tsconfig.json` (in `apps/client` or `apps/server`).
- Server tests: `cd apps/server && pnpm exec jest src/core/workspace`.
- Client tests on Node 24+: vitest's `--no-webstorage` flag crashes the workers, so run with a
  config override that sets `test.execArgv: []`.
- `apps/server/src/ee` is upstream's private submodule. It stays empty, so don't clone with `--recursive`.
