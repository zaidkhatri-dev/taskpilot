<p align="center">
  <img src="apps/client/public/banner.webp" alt="Taskpilot banner" />
</p>

Taskpilot is multi-user, multi-workspace Kanban Board based Project Management App

## Features

- 🧑‍🤝‍🧑 Multi-user collaboration
- 🟢 Real-time presence showing active board members
- 🏢 Multiple workspaces with member roles and invitations
- 📋 Kanban boards for organizing work
- ✅ Issue tracking with assignments and statuses
- 💬 Comments and discussion on issues

## System Architecture

<p align="center">
  <img src="docs/system-architecture.png" alt="Taskpilot system architecture" />
</p>

## Database Schema

<p align="center">
  <img src="docs/database-schema.png" alt="Taskpilot database schema" />
</p>

## Why Taskpilot is not another CRUD app

Most of the code in a Kanban app is easy. The hard parts are concurrency, authorization, and keeping many clients consistent. Here is how Taskpilot handles them.

### 1. Drag-and-drop ordering without rewriting rows

Cards and columns are ordered with **fractional indexing**, so moving a card writes one row instead of renumbering the whole list. Column reordering runs in a transaction that locks the board row, so two users reordering at the same time can't corrupt the order. A unique index on `(section_id, position)` backs this up at the database level.
→ `apps/server/src/modules/section/`, `packages/db/src/db/issues.ts`

### 2. Role-based access control enforced on the server

Every route is guarded by a permission check against the user's workspace role (owner, admin, member). Rules go beyond the role, for example:

- Members can edit only issues they created.
- Assignment follows a restrictive rule: self-assign unassigned cards, hand off cards you created or hold, admins assign anyone.
- A move is only valid if the issue and target column are on the same board and in the same workspace.

The full matrix is documented in [`docs/issue-rules.md`](docs/issue-rules.md) and covered by unit tests.

### 3. Invariants enforced by the database, not just the code

- A **partial unique index** guarantees exactly one owner per workspace.
- Check constraints on title and content lengths.
- Cascade and set-null rules decide what happens to cards and comments when users or boards are deleted.

### 4. Real-time presence over WebSockets

Each board shows who is currently on it. The design includes:

- Short-lived WebSocket tokens, issued by an authenticated endpoint.
- Heartbeat pings that drop dead connections.
- Rooms per board, with several tabs per user handled correctly.
- A stale-broadcast guard: if someone joins or leaves while a presence update is being built, the outdated update is discarded.

→ `apps/server/src/modules/ws/`

### 5. Passwordless auth and abuse protection

Sign-in uses magic links with expiring tokens, Redis-backed sessions, and a per-email rate limit. Email is sent by a **separate worker** process with retries, so a slow email provider never blocks API requests.

### 6. Consistent board reads

Loading a board runs inside a read-only, repeatable-read transaction, so the board, its columns and its cards always come from one consistent snapshot, even while other users are editing.

### 7. Built to operate, not just to demo

- Turborepo monorepo with shared validation schemas and response contracts, so client and server can't drift apart.
- Zod-validated configuration for every app, which fails fast on missing settings.
- Graceful shutdown, health checks.
- Dockerized services behind Caddy with automatic HTTPS, and CI running lint, typecheck and unit tests.

## License

Released under the [MIT License](LICENSE).
