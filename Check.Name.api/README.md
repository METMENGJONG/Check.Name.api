# Free Fire player ID lookup

`player_id_login.js` calls `GET https://lysagaming.com/api/checkuid?gameId=1&uid=...` and resolves a player ID to its nickname and region. `server.js` serves that lookup locally; `index.html` and `api/check.js` serve it on Vercel.

## Requirements

- Node.js 18 or newer (tested with v22).
- A valid `lysagaming.com` session: the `cookie` header from the game page.

## Refresh the credentials

1. Open <https://lysagaming.com/games/1> in Chrome and let the page load.
2. Open DevTools (`F12`) → **Network** → select the `/api/checkuid` GET request.
3. Under **Request Headers**, copy the full `cookie` value.
4. Set it as the `LYSAGAMING_COOKIE` environment variable.

Cookies expire and may be tied to the browser/IP. Re-copy them if lookups start failing.

## Web page

`server.js` serves a small form at <http://localhost:3000> so anyone on the machine can check an ID without seeing the credentials.

```powershell
$env:LYSAGAMING_COOKIE='__Host-authjs.csrf-token=...; __Secure-authjs.callback-url=...'
node Check.Name.api/server.js
```

Open <http://localhost:3000>, enter a player ID, and click **Check**. Set `PORT` to use a different port. The browser calls `GET /api/check?id=...`; the credentials never leave the server.

## Vercel

`vercel.json` builds the root `index.html` as a static page and `api/check.js` as a serverless function at `/api/check`.

1. Import the repository into Vercel; no build command is needed.
2. Add `LYSAGAMING_COOKIE` under **Project Settings → Environment Variables**.
3. Deploy. The page calls `/api/check?id=...` on the same domain.

The credentials stay server-side and are never sent to the browser.

## CLI

PowerShell:

```powershell
$env:LYSAGAMING_COOKIE='__Host-authjs.csrf-token=...; __Secure-authjs.callback-url=...'
node Check.Name.api/player_id_login.js 12640589473
```

macOS/Linux:

```bash
export LYSAGAMING_COOKIE='__Host-authjs.csrf-token=...; __Secure-authjs.callback-url=...'
node Check.Name.api/player_id_login.js 12640589473
```

The player ID can be passed as the first argument; if omitted, `3083348729` is used.

## Output

```json
{"status":true,"nickname":"WIB.OBETO!","region":"SG","allowedRegions":["SG"],"regionMatches":true}
```

Failed lookups are returned as `{"error":"..."}`.

## Notes

- Player IDs must be 7–50 digits.
- The `cookie` must come from a signed-in `lysagaming.com` session. An expired cookie returns an error message.
- Never commit or share the credentials — they grant access to the session.
