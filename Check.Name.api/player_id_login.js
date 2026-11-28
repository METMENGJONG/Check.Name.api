async function lookupPlayerId(uid) {
  const cookie = process.env.REDXGAME_COOKIE;
  const xsrfToken = process.env.REDXGAME_XSRF_TOKEN;

  if (!cookie || !xsrfToken) {
    throw new Error('Set REDXGAME_COOKIE and REDXGAME_XSRF_TOKEN');
  }

  const response = await fetch('https://redxgame.com/tools/check', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'accept-language': 'en-US,en;q=0.9,km;q=0.8,pt;q=0.7',
      'content-type': 'application/json',
      priority: 'u=1, i',
      'x-requested-with': 'XMLHttpRequest',
      'x-xsrf-token': xsrfToken,
      cookie,
      Referer: 'https://redxgame.com/tools/free-fire-id-checker'
    },
    body: JSON.stringify({ game: 'free-fire', inputs: { user_id: String(uid) } })
  });

  const text = await response.text();

  try {
    const data = JSON.parse(text);

    if (data.status === false) {
      return { error: data.message || 'Lookup failed' };
    }

    return data;
  } catch {
    return { error: text };
  }
}

module.exports = { lookupPlayerId };

if (require.main === module) {
  const uid = process.argv[2] ?? '3083348729';

  lookupPlayerId(uid)
    .then((data) => console.log(JSON.stringify(data)))
    .catch((error) => {
      console.error(error.message);
      process.exit(1);
    });
}
