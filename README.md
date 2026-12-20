# mixtape

A 90s mixtape you make for someone: pick a cassette, label it, record voice notes and add songs, then send a link. They unwrap a gift and play the tape on a 3D Walkman-style player.

## What's in this folder

| File | What it does |
|---|---|
| `app.html` | The whole app (home, creator, gift link and player) |
| `api/page.js` | Serves the app for `/`, `/create` and `/t/<id>`, and fills in each gift link's preview card |
| `api/tape.js` | Saves a finished tape and returns its short id |
| `api/tape/[id].js` | Loads a tape for a gift link |
| `api/voice.js` | Uploads voice notes, and plays them back |
| `lib/` | Shared code: storage, checks on incoming tapes, ids |
| `og.png` | The picture shown when a link is shared |
| `favicon.svg`, `apple-touch-icon.png` | Browser tab and home-screen icons |
| `vercel.json` | Page addresses and security headers |
| `package.json` | The one dependency: `@vercel/blob` (needs Node 22) |

## Deploy, step by step

1. **Make a GitHub repository.** On github.com, click **+** then **New repository**, name it (for example `mixtape`), leave "Add a README" unticked and click **Create repository**.
2. **Upload the files.** Click **uploading an existing file**. Open this folder on your computer, select everything inside it (including the `api` and `lib` folders) and drag it onto the page. Click **Commit changes**.
3. **Import into Vercel.** On vercel.com, click **Add New… → Project**, pick the repository and click **Deploy**. Leave the framework as **Other**, with no build command.
4. **Add storage for tapes and voice notes.** In the project, open the **Storage** tab, click **Create** and choose **Blob**. Name it (for example `mixtape-blob`) and connect it to the project for all environments. Vercel adds the `BLOB_READ_WRITE_TOKEN` setting for you. Public or private both work.
5. **Redeploy** so the new setting is picked up: **Deployments** tab, the **⋯** menu on the latest one, **Redeploy**.
6. **Try it.** Open your address, make a tape with a voice note and a song, tap **Send the tape**, copy the link and open it on your phone.

Every change you commit to GitHub redeploys automatically.

## How playback works

- **Voice notes** are uploaded when the sender taps Send, and play in full. The volume wheel and headphone sound apply.
- **YouTube links** play in full through YouTube's own player, shown on a small screen under the deck. YouTube requires that player to stay visible.
- **Spotify links** play through Spotify's embed: the full song for listeners signed in to Spotify in that browser, otherwise a 30-second preview. Some phones ask for a tap on the Spotify card to start the first song.
- **The home screen's sample tape** uses the built-in lo-fi music, so there's always something to hear.

Inside the Claude preview, YouTube, Spotify and saving are blocked, so these only work on the live site.

## Privacy and limits

- A gift link works for anyone who has it. The ids are random and hard to guess, but treat a link like a private letter.
- Only audio files up to 3 MB are accepted (a one-minute note is far smaller), and only YouTube or Spotify song links are stored.
- To remove a tape, delete `tapes/<id>.json` (and its voice notes in `voices/`) from the Blob store in the Vercel dashboard.

## Optional: a custom domain

In the project's **Settings → Domains**, add your domain and follow the DNS steps. Link previews pick up the new address automatically.
