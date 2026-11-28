const http = require('node:http');
const { lookupPlayerId } = require('./player_id_login');

const port = Number(process.env.PORT) || 3000;

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Check player ID</title>
<style>
body { font-family: system-ui, sans-serif; max-width: 520px; margin: 60px auto; padding: 0 16px; }
input, button { font: inherit; padding: 10px 12px; }
input { width: 70%; }
button { cursor: pointer; }
#result { margin-top: 24px; }
#error { color: #b00020; }
img { width: 64px; height: 64px; vertical-align: middle; }
</style>
</head>
<body>
<h1>Check player ID</h1>
<form id="form">
<input id="id" inputmode="numeric" placeholder="Enter player ID" required>
<button type="submit">Check</button>
</form>
<div id="error"></div>
<div id="result"></div>
<script>
const form = document.getElementById('form');
const idInput = document.getElementById('id');
const errorBox = document.getElementById('error');
const resultBox = document.getElementById('result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.textContent = '';
  resultBox.textContent = '';
  resultBox.textContent = 'Loading...';

  try {
    const response = await fetch('/api/check?id=' + encodeURIComponent(idInput.value.trim()));
    const data = await response.json();

    if (!response.ok || data.error) {
      throw new Error(data.error || 'Request failed');
    }

    resultBox.textContent = '';
    const name = document.createElement('div');
    name.textContent = data.nickname || '(no nickname)';
    resultBox.appendChild(name);

    const region = document.createElement('div');
    region.textContent = 'Region: ' + (data.region || '-');
    resultBox.appendChild(region);

    if (data.topup_label) {
      const topup = document.createElement('div');
      topup.textContent = data.topup_label;
      resultBox.appendChild(topup);
    }

    if (Array.isArray(data.topup_packs) && data.topup_packs.length) {
      const packs = document.createElement('div');
      packs.textContent = data.topup_packs.map((pack) => pack.name + ' - ' + pack.price).join(', ');
      resultBox.appendChild(packs);
    }
  } catch (error) {
    resultBox.textContent = '';
    errorBox.textContent = error.message;
  }
});
</script>
</body>
</html>`;

function send(res, status, body, type) {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(body);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);

  if (req.method === 'GET' && url.pathname === '/') {
    return send(res, 200, page, 'text/html; charset=utf-8');
  }

  if (req.method === 'GET' && url.pathname === '/api/check') {
    const id = url.searchParams.get('id') || '';

    if (!/^\d{7,50}$/.test(id)) {
      return send(res, 400, JSON.stringify({ error: 'Enter a valid player ID (7-50 digits)' }), 'application/json');
    }

    try {
      const data = await lookupPlayerId(id);

      if (data.error === 'captcha_required') {
        return send(res, 403, JSON.stringify({ error: 'captcha_required' }), 'application/json');
      }

      if (data.error) {
        return send(res, 400, JSON.stringify(data), 'application/json');
      }

      return send(res, 200, JSON.stringify(data), 'application/json');
    } catch (error) {
      return send(res, 500, JSON.stringify({ error: error.message }), 'application/json');
    }
  }

  return send(res, 404, JSON.stringify({ error: 'Not found' }), 'application/json');
}).listen(port, () => {
  console.log(`Open http://localhost:${port}`);
});
