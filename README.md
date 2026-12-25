# Instagram Poster (school prototype)

A Chrome extension (Manifest V3) that reads data from Instagram and posts stories, notes and feed posts on a timer. Each job can also send a copy of its output to a Discord webhook.

**This is a school prototype. It is not published on the Chrome Web Store, and it should not be published there.** See [Status and limits](#status-and-limits).

## What it does

- Reads your Instagram stories and notes and sends the data and media to Discord webhooks that you set.
- Posts a story, a note, or a feed post on a timer. For the content, it picks a random image from `picsum.photos`, a random quote from `zenquotes.io`, or a random spurious-correlation chart from `tylervigen.com`.
- Runs each job on a schedule (`chrome.alarms`) or on demand with the "Run now" buttons.
- Sends errors to a separate error webhook.

The options page warns that feed posts will be boring, and that sending story images to Discord can ping your channel many times.

## Status and limits

- **School prototype.** Built in August 2025 as a school assignment. It is a prototype, not a product. It has no tests and is not maintained.
- **Not published.** This extension is not on the Chrome Web Store. It is not published because of the risks below.
- **Private endpoints.** The extension reads your `instagram.com` session cookies and calls Instagram's private web endpoints (`/graphql/query`, `/api/v1/web/create/configure_to_story/`, `/api/v1/media/configure/`). These are the endpoints that Instagram's own website uses. They are not a public API.
- **Breaks Instagram's Terms of Use (section 4.2).** The terms ban automated access to or collection of information without express permission, even while logged in. Automation can get your account logged out, limited, or banned.
- **Likely store rejection or removal.** Chrome Web Store policy blocks extensions that circumvent login restrictions. The store also requires one narrow purpose, and this extension has several purposes and broad permissions. The store requires a privacy policy when an extension handles user data; this repo has none.
- **It will break.** The request headers and query IDs are written by hand. Instagram changes them, and a changed value breaks requests until someone updates the code.
- **No license is set.** All rights are reserved by default. Add a license before you share or reuse the code.

If you install it, it may work for a while. Then it may fail or flag your account. Do not run it on an account you care about.

## How it works

- `manifest.json` asks for the `cookies`, `alarms` and `storage` permissions. It also asks for host access to `instagram.com`, `discord.com` and the three content sites, plus optional access to any site.
- `background.js` reads all `instagram.com` cookies and builds a `Cookie` header. It uses the `csrftoken` cookie as the `x-csrftoken` header.
- It calls Instagram's GraphQL endpoints with hand-written `doc_id` values to read notes and stories. It uploads photos to `i.instagram.com/rupload_igphoto/`, then calls `configure_to_story` or `media/configure` to publish.
- Discord webhooks receive the story and note data, images and videos. Error embeds go to the error webhook.
- `chrome.alarms` runs the jobs on the saved intervals. `options.js` saves the webhooks and intervals in `chrome.storage.local`.

## Install (local only)

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Open the extension options. Add your Discord webhooks and intervals, then save.

Use a test account that you can lose.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension manifest (Manifest V3). |
| `background.js` | Service worker: Instagram requests, posting, Discord webhooks, alarms. |
| `options.html`, `options.js` | Settings page for webhooks, intervals, on/off switches and "Run now" buttons. |
| `popup.html`, `popup.js` | Popup with a button to open the options page. |
| `icon.png` | Extension icon. |

## License

No license is set. All rights are reserved.
