import { CONFIG as C } from './config.js'

/* Envoie une notification discrète à celui qui a fait le site. Ne casse jamais la page si ça échoue. */
export const NOTIF_ACTIVE = !!(C.ntfyTopic || (C.callmebot && C.callmebot.apikey))

export function notify(text) {
  try {
    if (C.ntfyTopic) {
      fetch('https://ntfy.sh/' + C.ntfyTopic, { method: 'POST', body: text, mode: 'no-cors', keepalive: true }).catch(() => {})
    }
    if (C.callmebot && C.callmebot.apikey) {
      const u = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(C.callmebot.phone) +
        '&text=' + encodeURIComponent(text) + '&apikey=' + encodeURIComponent(C.callmebot.apikey)
      fetch(u, { mode: 'no-cors', keepalive: true }).catch(() => {})
    }
  } catch (e) { /* silencieux */ }
}
