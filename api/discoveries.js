const archive = 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+top+6+pl_name,hostname,disc_year,discoverymethod+from+pscomppars+where+disc_year+is+not+null+order+by+disc_year+desc,pl_name&format=json';

module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const response = await fetch(archive, {signal: AbortSignal.timeout(8500)});
    if (!response.ok) throw new Error('Archive unavailable');
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error('Unexpected format');
    const data = rows.filter(r => r && typeof r.pl_name === 'string' &&
      typeof r.hostname === 'string' && Number.isInteger(r.disc_year)).slice(0, 6);
    if (!data.length) throw new Error('Empty archive response');
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=21600, stale-while-revalidate=86400');
    return res.status(200).json(data);
  } catch {
    return res.status(503).json({error: 'Archive unavailable'});
  }
};
