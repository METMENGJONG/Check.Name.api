async function lookupPlayerId(uid) {
  const cookie = process.env.LYSAGAMING_COOKIE;

  if (!cookie) {
    throw new Error('Set LYSAGAMING_COOKIE');
  }

  const url = new URL('https://lysagaming.com/api/checkuid');
  url.searchParams.set('gameId', '1');
  url.searchParams.set('uid', String(uid));

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      accept: '*/*',
      'accept-language': 'en-US,en;q=0.9,km;q=0.8,pt;q=0.7',
      priority: 'u=1, i',
      cookie,
      Referer: 'https://lysagaming.com/games/1'
    }
  });

  const text = await response.text();

  try {
    const data = JSON.parse(text);

    if (!response.ok) {
      return { error: data.error || data.message || text || 'Lookup failed' };
    }

    if (typeof data.message !== 'string' || !data.message) {
      return { error: data.error || 'Lookup failed' };
    }

    return {
      status: true,
      nickname: data.message,
      region: data.region || '-',
      allowedRegions: Array.isArray(data.allowedRegions) ? data.allowedRegions : [],
      regionMatches: data.regionMatches === true
    };
  } catch {
    return { error: text || 'Lookup failed' };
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
