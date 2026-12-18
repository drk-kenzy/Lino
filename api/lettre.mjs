// Relais (même rôle que notify.mjs, nom différent car certains bloqueurs de pub filtrent « notify »).
// Accepte POST (corps texte) ou GET ?m=... (secours via une image).
const TOPIC = process.env.NTFY_TOPIC || 'lino-9111cfed03679ed5'

export default async function handler(req, res) {
  let text = ''
  if (req.method === 'POST') text = typeof req.body === 'string' ? req.body : (req.body && req.body.text) || ''
  else if (req.method === 'GET') text = (req.query && req.query.m) || ''
  else return res.status(405).json({ ok: false })
  text = String(text).slice(0, 500)
  if (!text) return res.status(400).json({ ok: false })
  try {
    const r = await fetch('https://ntfy.sh/' + TOPIC, { method: 'POST', body: text })
    res.setHeader('Cache-Control', 'no-store')
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok })
  } catch (e) {
    return res.status(502).json({ ok: false })
  }
}
