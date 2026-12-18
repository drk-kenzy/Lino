// Relais : le site envoie ici (même adresse), et c'est le serveur Vercel qui transmet à ntfy.
// ntfy refuse les envois faits directement depuis une page web (403) ; depuis un serveur, ça passe.
const TOPIC = process.env.NTFY_TOPIC || 'lino-9111cfed03679ed5'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false })
  let text = typeof req.body === 'string' ? req.body : (req.body && req.body.text) || ''
  text = String(text).slice(0, 500)
  if (!text) return res.status(400).json({ ok: false })
  try {
    const r = await fetch('https://ntfy.sh/' + TOPIC, { method: 'POST', body: text })
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok })
  } catch (e) {
    return res.status(502).json({ ok: false })
  }
}
