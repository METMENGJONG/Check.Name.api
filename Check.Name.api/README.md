# Free Fire player ID lookup

`player_id_login.js` calls `POST https://redxgame.com/tools/check` with game `free-fire` and resolves a player ID to its account. `server.js` serves that lookup locally; `index.html` and `api/check.js` serve it on Vercel.

## Requirements

- Node.js 18 or newer (tested with v22).
- A valid `redxgame.com` session: the `cookie` header and its matching `x-xsrf-token`.

## Refresh the credentials

1. Open <https://redxgame.com/tools/free-fire-id-checker> in Chrome and let the page load.
2. Open DevTools (`F12`) → **Network** → select the `/tools/check` POST request.
3. Under **Request Headers**, copy the full `cookie` value and the `x-xsrf-token` value.
4. Set them as `REDXGAME_COOKIE` and `REDXGAME_XSRF_TOKEN` environment variables.

Cookies expire and may be tied to the browser/IP. Re-copy them if lookups start failing.

## Web page

`server.js` serves a small form at <http://localhost:3000> so anyone on the machine can check an ID without seeing the credentials.

```powershell
$env:REDXGAME_COOKIE='cf_clearance=...; XSRF-TOKEN=...; redx_game_session=...'
$env:REDXGAME_XSRF_TOKEN='...'
node Check.Name.api/server.js
```

Open <http://localhost:3000>, enter a player ID, and click **Check**. Set `PORT` to use a different port. The browser calls `GET /api/check?id=...`; the credentials never leave the server.

## Vercel

`vercel.json` builds the root `index.html` as a static page and `api/check.js` as a serverless function at `/api/check`.

1. Import the repository into Vercel; no build command is needed.
2. Add `REDXGAME_COOKIE` and `REDXGAME_XSRF_TOKEN` under **Project Settings → Environment Variables**.
3. Deploy. The page calls `/api/check?id=...` on the same domain.

The credentials stay server-side and are never sent to the browser.

## CLI

PowerShell:

```powershell
$env:REDXGAME_COOKIE='cf_clearance=...; XSRF-TOKEN=...; redx_game_session=...'
$env:REDXGAME_XSRF_TOKEN='...'
node Check.Name.api/player_id_login.js 3083348729
```

macOS/Linux:

```bash
export REDXGAME_COOKIE='cf_clearance=...; XSRF-TOKEN=...; redx_game_session=...'
export REDXGAME_XSRF_TOKEN='...'
node Check.Name.api/player_id_login.js 3083348729
```

The player ID can be passed as the first argument; if omitted, `3083348729` is used.

## Output

```json
{"status":true,"nickname":"MQRㅤBEN!!","region":"Singapore","topup_url":"/order/direct-top-up/free-fire","topup_label":"Top up Free Fire (Malaysia/Singapore)","topup_fields":["Player ID"],"topup_packs":[{"name":"Weekly Membership","price":"6.55"},{"name":"100 Diamonds","price":"3.78"},{"name":"Monthly Membership","price":"32.67"}]}
```

Failed lookups are returned as `{"error":"..."}`.

## Notes

- Player IDs must be 7–50 digits.
- The `cookie` and `x-xsrf-token` must come from the same session. A mismatch returns an error message.
- Never commit or share the credentials — they grant access to the session.
