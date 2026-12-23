# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

IndigoDocs is a collaborative text editor: Next.js 14 (App Router), Clerk for auth, Liveblocks for documents and realtime, Lexical for editing.

## Commands

```bash
npm run dev        # dev server on http://localhost:3000
npm run build
npm run lint
npx tsc --noEmit   # type check; run it yourself, `next build` ignores type errors (next.config.mjs)
```

There is no test suite.

`.env.local` needs `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL` and `LIVEBLOCKS_SECRET_KEY`. Sentry is optional: `NEXT_PUBLIC_SENTRY_DSN` turns on error reporting, and `SENTRY_ORG`, `SENTRY_PROJECT` and `SENTRY_AUTH_TOKEN` are for source map uploads.

## Architecture

**There is no database.** Each document is a Liveblocks room: the title and creator live in room `metadata`, permissions in `usersAccesses`, and the content in the room's Lexical/Yjs state. Listing, sharing and deleting documents are all Liveblocks room API calls in `lib/actions/room.actions.ts`.

**Users are identified by email in Liveblocks, not by Clerk ID.** `app/api/liveblocks-auth/route.ts` identifies the user by primary email, and the keys of `usersAccesses` are emails. The `userIds` parameter of `getClerkUsers` therefore takes emails. The exception is `metadata.creatorId`, which is the Clerk ID (`metadata.email` holds the creator's email).

**Permissions:** `getAccessType` in `lib/utils.ts` maps `UserType` to Liveblocks permissions. The document page maps back: `room:write` means `"editor"`, anything else `"viewer"`. `"creator"` is never derived; ownership is checked by comparing `creatorId`.

**Document page flow:** `app/(root)/documents/[id]/page.tsx` (server) checks access, loads the room and its Clerk users, then renders `CollaborativeRoom` (client, `RoomProvider`), which renders `ShareModal` and `Editor`. `app/Provider.tsx` wraps the whole app in `LiveblocksProvider` and resolves users and mention suggestions through server actions.

**Types:** the types in `types/index.d.ts` are global, so use them without importing. Liveblocks user metadata is typed in `liveblocks.config.ts`.

**Styling:** many class names (`shad-dialog`, `document-list-item`, `gradient-blue`) are custom classes defined in `app/globals.css`, not Tailwind utilities. Liveblocks UI theming is in `styles/`. `components/ui/` is shadcn/ui.

## Gotchas

- **Middleware does not protect routes.** `clerkMiddleware()` is called with no rules, so each page checks `currentUser()` and redirects itself.
- **Server actions are public endpoints and use the Liveblocks secret key**, so every one must start with `requireUser` or `requireRoomAccess` from `lib/auth.ts`. Never trust an identity passed as an argument.
- **Server actions catch errors, log them and return `undefined`**, so callers must handle a missing result. `redirect()` works by throwing, so keep it outside the `try`.
- **`getClerkUsers` returns `null` entries** for emails with no Clerk account (Liveblocks' `resolveUsers` needs the positions kept). Filter them before use.
