# API reference

## Local server

Base URL: `http://localhost:3000` locally (override with `PORT`), or your Vercel deployment URL when hosted.

### `GET /api/check`

Resolves a Free Fire player ID to its account.

| Query parameter | Type | Required | Rules |
| --- | --- | --- | --- |
| `id` | string | yes | 7–50 digits |

```bash
curl 'http://localhost:3000/api/check?id=3083348729'
```

Success — `200`:

```json
{
  "status": true,
  "nickname": "WIB.OBETO!",
  "region": "SG",
  "allowedRegions": ["SG"],
  "regionMatches": true
}
```

Errors:

| Status | Body | Cause |
| --- | --- | --- |
| `400` | `{"error":"Enter a valid player ID (7-50 digits)"}` | Missing or malformed `id` |
| `400` | `{"error":"..."}` | Upstream lookup failed (expired credentials, bad ID, or rate limit) |
| `500` | `{"error":"..."}` | Network failure or missing credentials |

`GET /` returns the HTML check page. Unknown paths return `404`.

## Upstream request

`GET https://lysagaming.com/api/checkuid?gameId=1&uid=12640589473`

Query parameters:

| Parameter | Value |
| --- | --- |
| `gameId` | `1` (Free Fire) |
| `uid` | Player ID passed as a string |

Example response:

```json
{
  "message": "WIB.OBETO!",
  "region": "SG",
  "allowedRegions": ["SG"],
  "regionMatches": true
}
```

`message` is returned as `nickname`. `region`, `allowedRegions`, and `regionMatches` are passed through.

Headers:

| Header | Value |
| --- | --- |
| `accept` | `*/*` |
| `accept-language` | `en-US,en;q=0.9,km;q=0.8,pt;q=0.7` |
| `priority` | `u=1, i` |
| `cookie` | Full browser cookie from the game page |
| `Referer` | `https://lysagaming.com/games/1` |

## Configuration

`LYSAGAMING_COOKIE` must be set in the server environment. It is never sent to the browser.

```powershell
$env:LYSAGAMING_COOKIE='__Host-authjs.csrf-token=...; __Secure-authjs.callback-url=...'
node Check.Name.api/server.js
```
