# ShareRoom

**Share code and files. Then they disappear.**

A private room for code, files and messages. No account. Pick 5 minutes, 15 minutes or an hour. When the time is up, everything in it is deleted.

![The front page: open a room, or join one with a code](docs/home.png)
![A room with two people, a message and some code](docs/room.png)

Home: [shareroom.sourish.me](https://shareroom.sourish.me)

## What it does

- Everything starts on one screen. Open a room, or type a code to join one.
- Join by link, QR code, or a 12-character code you can read out loud.
- The bar at the top always shows the time left and who is here.
- Messages, code with colours, screenshots by paste, files by drag and drop.
- The sun in the background goes down as the time runs out, and it is dusk in the last minutes.
- Works on a phone, with a keyboard, and with reduced motion. Text contrast is tested at every moment of the light.
- Keeps your message if you go offline, and catches you up when you are back.

## How it stays private

The link looks like `/room#k7m2-x9pq-41rd`. Browsers never send the part after `#` to a server.

1. Your browser turns that code into two things: a room id and a key.
2. Messages, names and files are encrypted with the key (AES-256-GCM) before they are sent.
3. The database gets the room id and scrambled bytes. It never gets the code or the key.

**What the server can still see:** that a room exists, when it was opened, how many messages it has, how big they are, and how many people are connected. It keeps a salted hash of your IP address for one hour, to limit how many rooms one visitor can open.

**What this does not protect against:** anyone who has the link can read the room and copy things out of it. And like every web app, you trust the page you were served. If someone took over the site, they could serve a page that leaks keys.

## How it is deleted

- A room, its notes and its files live in the same database. Deleting the room deletes all three together.
- A closed room cannot be read, from the second it closes.
- It is deleted when anyone touches the room service after that, or by a job that runs every minute.
- The person who opened a room can close it early.
- Encrypted leftovers can stay in database backups or on disk for a while, as with any Postgres. Nothing on the server can open them.

## Limits

Checked in the database, not only in the page.

| | |
| --- | --- |
| File size | 5 MB |
| Room | 25 MB, 300 messages |
| Rooms opened by one visitor | 30 an hour, 75 MB together |
| Everything stored at once | 300 MB |

## How it is built

```
Browser                                     Supabase
  code ─► room id + key
  note ─► encrypt ─► add_note() ──────────► private.notes   (ciphertext only)
                 └─► "changed" ───────────► Realtime ─► the others
  the others ─► read_room() ◄─────────────► decrypt ─► screen
```

- **Next.js, React, Tailwind** on Vercel. **Supabase** for Postgres and Realtime.
- The tables are in a schema the API does not expose. Five SQL functions are the only way in. See [`supabase/migrations`](supabase/migrations).
- Realtime only says "something changed". Notes always come from one function, so a dropped connection, a late arrival and a refresh all work the same way.
- Files are stored in Postgres, not in a storage bucket. That is what makes one delete remove everything.
- Each page has a strict Content Security Policy with a fresh script nonce. Notes are never put into the page as HTML. SVG and HTML files are download only.

Three places to start reading: [`crypto.ts`](src/lib/crypto.ts), [`light.ts`](src/lib/light.ts), [`useRoom.ts`](src/hooks/useRoom.ts).

## Run it

You need Node 24 and Docker.

```bash
npm install
npx supabase start          # local Postgres and Realtime, with the migrations applied
node tests/local-env.mjs    # writes .env.local for the local stack
npm run dev
```

## Test it

```bash
npm run typecheck && npm run lint
npm test                    # database rules on a real Postgres (in-process), encryption, contrast
npx playwright install --only-shell chromium
npm run build && npm run test:e2e   # two browsers in one room, phone and desktop
```

## Deploy it

1. Create a Supabase project. Run both files in `supabase/migrations`, in order, in its SQL editor.
2. In Vercel, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Both are public values. The build stops if either is missing.
3. Deploy.

Supabase pauses free projects that nobody uses. If the app says "Can't connect", check that first.

## License

MIT
