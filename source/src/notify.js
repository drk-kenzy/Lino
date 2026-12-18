import { CONFIG as C } from './config.js'

const B = import.meta.env.BASE_URL
export const NOTIF_ACTIVE = !!(C.ntfyTopic || (C.callmebot && C.callmebot.apikey))

/* 1) via le relais du site (api/notify) : ça marche depuis un téléphone
   2) sinon, essai direct vers ntfy (secours, par exemple si le site est sur un hébergeur sans fonctions) */
function viaRelais(text) {
  return fetch(B + 'api/notify', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: text, keepalive: true })
    .then((r) => { if (!r.ok) throw new Error('relais ' + r.status) })
}
function direct(text) {
  if (!C.ntfyTopic) return
  fetch('https://ntfy.sh/' + C.ntfyTopic, { method: 'POST', body: text, mode: 'no-cors', keepalive: true }).catch(() => {})
}

/* Envoie une notification discrète. Ne casse jamais la page si ça échoue. */
export function notify(text) {
  try {
    if (C.ntfyTopic) viaRelais(text).catch(() => direct(text))
    if (C.callmebot && C.callmebot.apikey) {
      const u = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(C.callmebot.phone) +
        '&text=' + encodeURIComponent(text) + '&apikey=' + encodeURIComponent(C.callmebot.apikey)
      fetch(u, { mode: 'no-cors', keepalive: true }).catch(() => {})
    }
  } catch (e) { /* silencieux */ }
}
