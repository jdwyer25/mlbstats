import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const path = req.query.path as string[] | undefined;
    if (!path || path.length === 0) {
      res.status(400).json({ error: 'missing path' });
      return;
    }

    const upstreamBase = 'https://statsapi.mlb.com/';
    const upstreamUrl = new URL(upstreamBase + path.join('/'));

    // copy query params except the catch-all 'path'
    Object.entries(req.query).forEach(([k, v]) => {
      if (k === 'path') return;
      if (Array.isArray(v)) v.forEach((vv) => upstreamUrl.searchParams.append(k, vv));
      else if (v !== undefined) upstreamUrl.searchParams.append(k, String(v));
    });

    const upstreamRes = await fetch(upstreamUrl.toString(), {
      method: req.method,
      headers: {
        // forward minimal headers
        accept: req.headers.accept ?? 'application/json',
        'user-agent': 'mlb-stats-proxy'
      }
    });

    const arrayBuffer = await upstreamRes.arrayBuffer();
    const body = Buffer.from(arrayBuffer);

    // forward status and headers (filter hop-by-hop headers)
    res.status(upstreamRes.status);
    upstreamRes.headers.forEach((value, name) => {
      const lower = name.toLowerCase();
      if (['transfer-encoding', 'content-encoding', 'connection'].includes(lower)) return;
      res.setHeader(name, value);
    });
    res.setHeader('Content-Length', body.length.toString());
    res.send(body);
  } catch (err: any) {
    res.status(500).json({ error: String(err?.message ?? err) });
  }
}
