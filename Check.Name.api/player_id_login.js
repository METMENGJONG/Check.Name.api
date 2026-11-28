async function lookupPlayerId(uid) {
  const cookie = process.env.GARENA_COOKIE;

  if (!cookie) {
    throw new Error('Set GARENA_COOKIE to your shop.garena.sg cookie');
  }

  const response = await fetch('https://shop.garena.sg/api/auth/player_id_login', {
    method: 'POST',
    headers: {
      accept: 'application/json, text/plain, */*',
      'accept-language': 'en-US,en;q=0.9',
      connection: 'keep-alive',
      'content-type': 'application/json',
      cookie,
      origin: 'https://shop.garena.sg',
      referer: 'https://shop.garena.sg/?app=100067',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'same-origin',
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
      'sec-ch-ua': '"Chromium";v="158", "Not.A/Brand";v="24", "Google Chrome";v="158"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"'
    },
    body: JSON.stringify({ app_id: 100067, login_id: String(uid) })
  });

  const text = await response.text();

  try {
    const data = JSON.parse(text);

    if (!data.open_id && data.url) {
      return { error: 'captcha_required', url: data.url };
    }

    return data;
  } catch {
    return { error: text };
  }
}

module.exports = { lookupPlayerId };

if (require.main === module) {
  const uid = process.argv[2] ?? '2014819739';

  lookupPlayerId(uid)
    .then((data) => console.log(JSON.stringify(data)))
    .catch((error) => {
      console.error(error.message);
      process.exit(1);
    });
}
