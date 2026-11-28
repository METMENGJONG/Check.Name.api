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
  "nickname": "MQRㅤBEN!!",
  "region": "Singapore",
  "topup_url": "/order/direct-top-up/free-fire",
  "topup_label": "Top up Free Fire (Malaysia/Singapore)",
  "topup_fields": ["Player ID"],
  "topup_packs": [
    { "name": "Weekly Membership", "price": "6.55" },
    { "name": "100 Diamonds", "price": "3.78" },
    { "name": "Monthly Membership", "price": "32.67" }
  ]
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

`POST https://redxgame.com/tools/check`

Body:

```json
{"game":"free-fire","inputs":{"user_id":"3083348729"}}
```

`game` is always `free-fire`. `user_id` is the player ID passed as a string.

Headers:

| Header | Value |
| --- | --- |
| `accept` | `application/json` |
| `accept-language` | `en-US,en;q=0.9,km;q=0.8,pt;q=0.7` |
| `content-type` | `application/json` |
| `priority` | `u=1, i` |
| `x-requested-with` | `XMLHttpRequest` |
| `x-xsrf-token` | Token matching the session cookie |
| `cookie` | Full browser cookie from the checker page |
| `Referer` | `https://redxgame.com/tools/free-fire-id-checker` |

The `cookie` and `x-xsrf-token` must come from the same browser session.

## Configuration

`REDXGAME_COOKIE` and `REDXGAME_XSRF_TOKEN` must be set in the server environment. They are never sent to the browser.

```powershell
$env:REDXGAME_COOKIE='cf_clearance=...; XSRF-TOKEN=...; redx_game_session=...'
$env:REDXGAME_XSRF_TOKEN='...'
node Check.Name.api/server.js
```
