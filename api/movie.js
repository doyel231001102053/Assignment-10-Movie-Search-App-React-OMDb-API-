const OMDB_BASE_URL = 'https://www.omdbapi.com/';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed. Use GET.' });
  }

  const apiKey = process.env.OMDB_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'The movie service is not configured yet. Add OMDB_API_KEY to your Vercel environment variables and redeploy.'
    });
  }

  const { s, i, page = '1', type } = req.query || {};
  const params = new URLSearchParams({ apikey: apiKey });

  if (typeof i === 'string' && i.trim()) {
    params.set('i', i.trim());
    params.set('plot', 'full');
  } else if (typeof s === 'string' && s.trim()) {
    params.set('s', s.trim());
    params.set('page', String(Math.min(100, Math.max(1, Number.parseInt(page, 10) || 1))));
    if (['movie', 'series', 'episode'].includes(type)) params.set('type', type);
  } else {
    return res.status(400).json({ error: 'Provide a movie title (s) or IMDb ID (i).' });
  }

  try {
    const response = await fetch(`${OMDB_BASE_URL}?${params.toString()}`);
    if (!response.ok) {
      return res.status(502).json({ error: 'The movie provider could not be reached. Please try again.' });
    }
    const data = await response.json();
    if (data.Response === 'False') {
      return res.status(404).json({ error: data.Error || 'No movie information was found.' });
    }
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: 'Unable to contact the movie provider. Check your connection and try again.' });
  }
}
