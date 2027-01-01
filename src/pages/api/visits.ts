import type { NextApiRequest, NextApiResponse } from 'next'
import { configured, recordEvent, totalVisits, validEvent } from '../../features/visitor-analytics/redis'

export const config = { api: { bodyParser: { sizeLimit: '2kb' } } }

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (req.method === 'POST') {
    // Block ordinary cross-origin browser submissions; not a bot-proof counter.
    const origin = req.headers.origin
    if (req.headers['sec-fetch-site'] === 'cross-site' || (origin && origin !== 'https://' + req.headers.host && origin !== 'http://' + req.headers.host)) {
      return res.status(403).json({ error: 'Cross-origin event blocked' })
    }
    if (!validEvent(req.body)) return res.status(400).json({ error: 'Invalid event' })
  }
  if (!configured()) return res.status(503).json({ error: 'Analytics not configured' })
  try {
    const total = req.method === 'POST' ? await recordEvent(req.body) : await totalVisits()
    return res.status(200).json({ total })
  } catch {
    return res.status(503).json({ error: 'Analytics temporarily unavailable' })
  }
}
