import { CONFIG as C } from './config.js'

const B = import.meta.env.BASE_URL
export const NOTIF_ACTIVE = !!(C.ntfyTopic || (C.callmebot && C.callmebot.apikey))

/* Chaîne d'envoi, du plus fiable au plus risqué :
   1) POST vers le relais du site (api/lettre)
   2) ancien nom du relais (api/notify)
   3) GET par image (api/lettre?m=...) : passe quand fetch est bloqué
   4) envoi direct à ntfy (ne marche pas depuis un navigateur, dernier recours) */
const post = (path, text) =>
  fetch(B + path, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: text, keepalive: true })
    .then((r) => { if (!r.ok) throw new Error(path + ' ' + r.status) })
const beacon = (text) => { new Image().src = B + 'api/lettre?m=' + encodeURIComponent(text) + '&t=' + Date.now() }
const direct = (text) => fetch('https://ntfy.sh/' + C.ntfyTopic, { method: 'POST', body: text, mode: 'no-cors', keepalive: true }).catch(() => {})

export function notify(text) {
  try {
    if (C.ntfyTopic) {
      post('api/lettre', text)
        .catch(() => post('api/notify', text))
        .catch(() => { beacon(text); direct(text) })
    }
    if (C.callmebot && C.callmebot.apikey) {
      const u = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(C.callmebot.phone) +
        '&text=' + encodeURIComponent(text) + '&apikey=' + encodeURIComponent(C.callmebot.apikey)
      fetch(u, { mode: 'no-cors', keepalive: true }).catch(() => {})
    }
  } catch (e) { /* silencieux */ }
}
