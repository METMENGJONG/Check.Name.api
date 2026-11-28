# API reference

## Local server

Base URL: `http://localhost:3000` locally (override with `PORT`), or your Vercel deployment URL when hosted.

### `GET /api/check`

Resolves a Free Fire player ID to its bound account.

| Query parameter | Type | Required | Rules |
| --- | --- | --- | --- |
| `id` | string | yes | 7–50 digits |

```bash
curl 'http://localhost:3000/api/check?id=2014819739'
```

Success — `200`:

```json
{
  "open_id": "cd6a2cdcad10261f368fb4630f47ca03",
  "region": "SG",
  "nickname": "DG5┋PUKLO",
  "img_url": "https://cdn-gop.garenanow.com/gop/app/0000/100/067/icon.png"
}
```

Errors:

| Status | Body | Cause |
| --- | --- | --- |
| `400` | `{"error":"Enter a valid player ID (7-50 digits)"}` | Missing or malformed `id` |
| `400` | `{"error":"error_params"}` | Upstream rejected the request (cookie/client hints issue) |
| `500` | `{"error":"..."}` | Network failure or missing `GARENA_COOKIE` |

`GET /` returns the HTML check page. Unknown paths return `404`.

## Upstream request

`POST https://shop.garena.sg/api/auth/player_id_login`

Body:

```json
{"app_id": 100067, "login_id": "2014819739"}
```

`app_id` is `100067` (Free Fire). `login_id` must be sent as a string. An optional `app_server_id` number is accepted by the site but is not needed here.

Headers:

| Header | Value |
| --- | --- |
| `accept` | `application/json, text/plain, */*` |
| `accept-language` | `en-US,en;q=0.9` |
| `connection` | `keep-alive` |
| `content-type` | `application/json` |
| `cookie` | Full browser cookie, including `session_key` and `datadome` |
| `origin` | `https://shop.garena.sg` |
| `referer` | `https://shop.garena.sg/?app=100067` |
| `sec-fetch-dest` | `empty` |
| `sec-fetch-mode` | `cors` |
| `sec-fetch-site` | `same-origin` |
| `user-agent` | Chrome user agent used to obtain the cookie |
| `sec-ch-ua` | Matching Chromium/Chrome brand list |
| `sec-ch-ua-mobile` | `?0` |
| `sec-ch-ua-platform` | `"Windows"` |

The `user-agent` and `sec-ch-ua*` values must match the Chrome version that produced the cookie. A mismatch returns `{"error":"error_params"}`.

## Configuration

`GARENA_COOKIE` must be set in the server environment. It is never sent to the browser.

```powershell
$env:GARENA_COOKIE='source=pc; ...; datadome=...; session_key=...'
node Check.Name.api/server.js
```
