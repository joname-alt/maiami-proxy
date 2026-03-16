export default async function handler(req, res) {
  // CORS - autoriser votre domaine
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'Parametre url manquant' });
  }

  // Liste blanche des domaines autorises
  const ALLOWED_DOMAINS = [
    'education.gouv.fr',
    'eduscol.education.fr',
    'cnil.fr',
    'inria.fr',
    'hai.stanford.edu',
    'news.mit.edu',
    'media.mit.edu',
    'oecd.org',
    'oecdedutoday.com',
    'ec.europa.eu',
    'digital-skills-jobs.europa.eu',
    'cafepedagogique.net',
    'ludomag.com',
    'educavox.fr',
    'tice-education.fr',
    'ecolebranchee.com',
    'avenuedelia.com',
    'pixees.fr',
    'theconversation.com',
    'reseau-canope.fr',
  ];

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    return res.status(400).json({ error: 'URL invalide' });
  }

  const domain = ALLOWED_DOMAINS.find(d => parsedUrl.hostname.endsWith(d));
  if (!domain) {
    return res.status(403).json({ error: 'Domaine non autorise: ' + parsedUrl.hostname });
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MaiAmiVeille/1.0; RSS Reader)',
        'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
        'Cache-Control': 'no-cache',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return res.status(response.status).json({
        error: 'Erreur HTTP ' + response.status + ' pour ' + url
      });
    }

    const contentType = response.headers.get('content-type') || 'application/xml';
    const text = await response.text();

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    return res.status(200).send(text);

  } catch (err) {
    return res.status(500).json({ error: 'Erreur fetch: ' + err.message });
  }
}
