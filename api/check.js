const { lookupPlayerId } = require('../Check.Name.api/player_id_login');

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(data));
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return send(res, 405, { error: 'Method not allowed' });
  }

  const url = new URL(req.url, 'https://localhost');
  const id = url.searchParams.get('id') || '';

  if (!/^\d{7,50}$/.test(id)) {
    return send(res, 400, { error: 'Enter a valid player ID (7-50 digits)' });
  }

  try {
    const data = await lookupPlayerId(id);

    if (data.error === 'captcha_required') {
      return send(res, 403, { error: 'captcha_required' });
    }

    if (data.error) {
      return send(res, 400, data);
    }

    return send(res, 200, data);
  } catch (error) {
    return send(res, 500, { error: error.message });
  }
};
