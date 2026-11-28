# Garena player ID lookup

`player_id_login.js` calls `POST https://shop.garena.sg/api/auth/player_id_login` for app `100067` (Free Fire) and resolves a game player ID to its bound account. `server.js` serves that lookup locally; `index.html` and `api/check.js` serve it on Vercel.

## Requirements

- Node.js 18 or newer (tested with v22).
- A fresh cookie from a browser session on <https://shop.garena.sg/?app=100067>. It must include `session_key` and `datadome`.

## Get the cookie

1. Open the site in Chrome and let the page load.
2. Open DevTools (`F12`) → **Network** → select any `/api/` request.
3. Under **Request Headers**, copy the full `cookie` value.
4. Set it as the `GARENA_COOKIE` environment variable.

Cookies expire and are tied to the browser/IP. Re-copy them if the script returns `error_params` or `error_require_login`.

## Web page

`server.js` serves a small form at <http://localhost:3000> so anyone on the machine can check an ID without seeing the cookie.

```powershell
$env:GARENA_COOKIE='source=pc; region=SG; language=en; mspid2=...; datadome=...; session_key=...'
node Check.Name.api/server.js
```

Open <http://localhost:3000>, enter a player ID, and click **Check**. Set `PORT` to use a different port. The browser calls `GET /api/check?id=...`; the cookie never leaves the server.

## Vercel

`vercel.json` builds the root `index.html` as a static page and `api/check.js` as a serverless function at `/api/check`.

1. Import the repository into Vercel; no build command is needed.
2. Add `GARENA_COOKIE` under **Project Settings → Environment Variables**.
3. Deploy. The page calls `/api/check?id=...` on the same domain.

The cookie stays server-side and is never sent to the browser. Cookies are tied to the browser/IP that generated them, so a cookie created locally often fails from Vercel's IPs with `error_params`; generate it in an environment whose IP matches the deployment, or expect to refresh it.

## CLI

PowerShell:

```powershell
$env:GARENA_COOKIE='source=pc; region=SG; language=en; mspid2=...; datadome=...; session_key=...'
node Check.Name.api/player_id_login.js 2014819739
```

macOS/Linux:

```bash
export GARENA_COOKIE='source=pc; region=SG; language=en; mspid2=...; datadome=...; session_key=...'
node Check.Name.api/player_id_login.js 2014819739
```

The player ID can be passed as the first argument; if omitted, `2014819739` is used.

## Output

```json
{"open_id": "cd6a2cdcad10261f368fb4630f47ca03", "region": "SG", "nickname": "DG5┋PUKLO", "img_url": "https://cdn-gop.garenanow.com/gop/app/0000/100/067/icon.png"}
```

## Notes

- App `100067` accepts player IDs of 7–50 digits.
- The `user-agent` and `sec-ch-ua*` headers in the script must match the Chrome version that produced the cookie. A mismatch returns `{"error":"error_params"}`; update all three header values if needed.
- Never commit or share the cookie — it grants access to the session.
