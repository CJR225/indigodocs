<p align="center">
  <img src="public/assets/images/logo.png" alt="IndigoDocs logo" width="72" />
</p>

<h1 align="center">IndigoDocs</h1>

<p align="center">A collaborative document editor where several people can write in the same document at the same time.</p>

> [!NOTE]
> **Originally designed and built by hand in 2024, without AI.** Revamped in December 2026 with Claude, which rewrote this README, refreshed the portfolio presentation and fixed several access-control bugs.

![Two people in one document: a collaborator's named cursor in the text, their avatar in the header and a comment thread on the right](docs/images/live-editing.png)

IndigoDocs is a fictional brand, created to demonstrate development capability. There is no live demo at the moment because the domain was not renewed. The screenshots are from the original deployment, with personal details removed.

## Live multi-user editing

Everyone with edit access can type in a document at once.

- **Edits merge in real time**, without locking the document or overwriting each other's work.
- **Named, colored cursors** show where each person is typing.
- **Avatars in the header** show who is in the document right now.

## Features

**Comments and mentions.** Select text to start a thread, reply in place, and use `@` to mention someone who has access.

![A comment thread attached to selected text, also shown in the sidebar](docs/images/comments.png)

**Sharing with roles.** Invite people by email as an editor or a viewer, change their role, or remove them.

<img src="docs/images/share.png" alt="Share dialog with an email field, a role selector and the current collaborators" width="480" />

**Documents and notifications.** See every document you own or that was shared with you, and get notified about mentions and new access.

![Document list with a notification that editor access was granted](docs/images/documents.png)

**Rich text.** Three heading levels, bold, italic, underline, strikethrough, alignment, undo and redo.

**Accounts.** Sign-up, sign-in and sessions are handled by Clerk.

<img src="docs/images/sign-in.png" alt="IndigoDocs sign-in form" width="480" />

## Built with

| Tool | What it does here |
| --- | --- |
| [Next.js 14](https://nextjs.org) and [React 18](https://react.dev) | App Router pages, server components and server actions |
| [TypeScript](https://www.typescriptlang.org) | Types across the app |
| [Liveblocks](https://liveblocks.io) | Live editing, presence, comments, notifications, document storage and permissions |
| [Lexical](https://lexical.dev) | The rich text editor |
| [Clerk](https://clerk.com) | Accounts and sessions |
| [Tailwind CSS](https://tailwindcss.com) | Styling |
| [shadcn/ui](https://ui.shadcn.com) and [Radix](https://www.radix-ui.com) | Accessible dialogs, popovers and selects |
| [Sentry](https://sentry.io) | Error tracking |
| [Vercel](https://vercel.com) | Deployment and hosting |

## How it works

There is no separate database. Each document is a Liveblocks room:

- **Title and owner** are stored in the room's metadata.
- **Permissions** are stored in the room's access list, keyed by email.
- **Content** is shared editor state that Liveblocks syncs between everyone in the room.

Clerk confirms who the user is, and a server route passes that identity to Liveblocks. Server actions check the user's access to a room before they read or change it.

## What I learned

- **Live collaboration.** Connecting Lexical to Liveblocks meant treating a document as shared state that many people change at once, with presence kept separate from the content.
- **Authentication with Clerk.** Signing in is only the first step. The session has to be checked on the server and carried over to Liveblocks, and each server action needs its own permission check because it can be called without going through the UI.
- **Error tracking with Sentry.** Errors are captured in the browser, server and edge runtimes, with a global error page as a fallback. Uploading source maps makes production stack traces readable.
- **Hosting and domains.** I deployed the app on Vercel and connected a domain registered with Hostinger. That covered production environment variables, pointing the domain at the app, and the upkeep a live site needs, including renewals.

## What's next

- Renew a domain and bring back a live demo
- Let only the owner delete a document
- Show pending invites for people who haven't signed up yet
- Show an error message when an action fails
- Add automated tests, starting with permissions
- Export to PDF and Markdown

## Run it locally

You need Node.js and free [Clerk](https://dashboard.clerk.com) and [Liveblocks](https://liveblocks.io/dashboard) accounts.

```bash
git clone https://github.com/CJR225/indigodocs.git
cd indigodocs
npm install
cp .env.example .env.local   # then add your own keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Users need a first and last name in Clerk, because the app displays both.
