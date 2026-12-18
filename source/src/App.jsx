import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CONFIG as C } from './config.js'
import { notify, NOTIF_ACTIVE } from './notify.js'

/* ---------- utilitaires ---------- */
const params = new URLSearchParams(window.location.search)
const ELLE = (params.get('pour') || C.prenomElle).trim()
const H = new Date().getHours()
const SALUT = H >= 18 || H < 5 ? 'Bonsoir' : 'Bonjour'
const fill = (s) => s.replaceAll('{elle}', ELLE).replaceAll('{lui}', C.prenomLui).replaceAll('{salut}', SALUT).replaceAll('{surnom}', C.surnom)
const fade = { initial: { opacity: 0, filter: 'blur(10px)' }, animate: { opacity: 1, filter: 'blur(0px)' }, exit: { opacity: 0, filter: 'blur(10px)' }, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }

/* Mot par mot, avec un léger flou qui se dissipe. `html` permet de mettre <em>. */
function Words({ text, delay = 0, step = 0.07, className = '' }) {
  const parts = useMemo(() => fill(text).split(/(<em>.*?<\/em>)/g).filter(Boolean), [text])
  let i = 0
  return (
    <span className={className}>
      {parts.map((part, pi) => {
        const em = part.startsWith('<em>')
        const words = (em ? part.slice(4, -5) : part).split(/(\s+)/)
        const nodes = words.map((w, wi) =>
          /^\s+$/.test(w) ? <span key={pi + '-' + wi}> </span> : (
            <motion.span key={pi + '-' + wi} className="w"
              initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.8, delay: delay + step * i++, ease: [0.22, 1, 0.36, 1] }}>{w}</motion.span>
          ))
        return em ? <em key={pi}>{nodes}</em> : nodes
      })}
    </span>
  )
}

/* Fond photo : une seule image visible à la fois, qui passe du flou à la netteté */
const B = import.meta.env.BASE_URL
const IMG = { sofa: B + 'img/sofa.jpg', lampe: B + 'img/lampe.jpg', couple: B + 'img/couple.jpg' }
// Où cadrer chaque photo quand l'écran est plus large que la photo (ordinateur)
const POS = { sofa: '50% 62%', lampe: '35% 45%', couple: '60% 30%' }
function Backdrop({ img, blur, dim = 1 }) {
  return (
    <div className="backdrop" aria-hidden>
      {Object.entries(IMG).map(([k, src]) => (
        <img key={k} src={src} alt="" decoding="async" className={k === img ? 'on' : ''}
          style={{ objectPosition: POS[k], filter: `blur(${k === img ? blur : 24}px) saturate(${k === img ? 1.05 : 0.8}) brightness(${k === img ? dim : 1})`, animationDelay: '-' + (k.length * 7) + 's' }} />
      ))}
    </div>
  )
}

/* ---------- boutons qui s'enfuient ---------- */
function Runaway({ label, taunts, btnRef, avoid, onDodge, variant }) {
  const [pos, setPos] = useState(null)
  const [start, setStart] = useState(null)
  const [n, setN] = useState(0)
  const last = useRef(0)

  const flee = useCallback((px, py) => {
    const now = performance.now(); if (now - last.current < 220) return; last.current = now
    const el = btnRef.current; if (!el) return
    const r = el.getBoundingClientRect(), h = r.height
    const widest = Math.max(label.length, ...taunts.map((t) => t.length))
    const w = Math.min(innerWidth - 32, Math.max(r.width, widest * 9.4 + 70))
    const m = 16, vw = innerWidth, vh = innerHeight
    const others = avoid.map((a) => a.current?.getBoundingClientRect()).filter(Boolean)
    // On teste beaucoup d'emplacements et on garde le meilleur : jamais sur un autre élément, le plus loin possible du doigt
    let best = null, bestScore = -Infinity
    for (let t = 0; t < 300; t++) {
      const x = m + Math.random() * Math.max(1, vw - w - 2 * m), y = m + 56 + Math.random() * Math.max(1, vh - h - 2 * m - 110)
      const dist = Math.hypot(x + w / 2 - px, y + h / 2 - py)
      const hit = others.some((o) => x < o.right + 22 && x + w > o.left - 22 && y < o.bottom + 22 && y + h > o.top - 22)
      const score = (hit ? -10000 : 0) + Math.min(dist, 260)
      if (score > bestScore) { bestScore = score; best = { x, y } }
    }
    if (!pos) setStart({ x: r.left, y: r.top })
    setPos(best); setN((c) => c + 1); onDodge()
  }, [pos, btnRef, avoid, onDodge, label, taunts])

  useEffect(() => {
    const move = (e) => {
      const el = btnRef.current; if (!el) return
      const r = el.getBoundingClientRect()
      if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < 110) flee(e.clientX, e.clientY)
    }
    addEventListener('pointermove', move); return () => removeEventListener('pointermove', move)
  }, [flee, btnRef])

  const trigger = (e) => { e.preventDefault(); const p = e.touches?.[0] || e; flee(p.clientX ?? innerWidth / 2, p.clientY ?? innerHeight / 2) }
  const text = n === 0 ? label : taunts[Math.min(n - 1, taunts.length - 1)]
  const cls = 'btn ' + variant
  const el = (
    <motion.button ref={btnRef} className={cls + (pos ? ' fixed' : '')}
      initial={start ? { left: start.x, top: start.y } : false}
      animate={pos ? { left: pos.x, top: pos.y } : undefined}
      transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      onPointerDown={trigger} onTouchStart={trigger} onClick={trigger} onFocus={trigger}>{text}</motion.button>
  )
  return (
    <>
      {pos && <span className={cls} style={{ visibility: 'hidden' }} aria-hidden>{label}</span>}
      {pos ? createPortal(el, document.body) : el}
    </>
  )
}

/* La lettre est découpée en « pages » lisibles : on coupe aux fins de phrases, jamais au milieu. */
const nWords = (t) => t.trim().split(/\s+/).length
function buildPages() {
  const MAX = 34, out = []
  if (C.lettreTitre) out.push({ text: C.lettreTitre, kind: 'titre' })
  for (const para of C.lettre) {
    if (nWords(para) <= MAX + 8) { out.push({ text: para }); continue }
    const sentences = para.split(/(?<=[.!?…])\s+/)
    let cur = ''
    for (const sent of sentences) {
      if (cur && nWords(cur + ' ' + sent) > MAX) { out.push({ text: cur }); cur = sent } else cur = cur ? cur + ' ' + sent : sent
    }
    if (cur) out.push({ text: cur })
  }
  return out
}
const PAGES = buildPages()
const sizeClass = (n) => (n <= 16 ? 'xl' : n <= 30 ? 'lg' : 'md')

/* ---------- scènes ---------- */
function Gate({ onEnter }) {
  return (
    <motion.div className="wrap" {...fade}>
      <div className="orb" />
      <p className="kicker">Une lettre pour {ELLE}</p>
      <div className="rule" />
      <button className="btn btn-ghost" onClick={onEnter}>Ouvrir</button>
      {NOTIF_ACTIVE && C.mentionReponses && <p className="small" style={{ marginTop: 26, fontSize: '.8rem', opacity: .7 }}>{C.mentionReponses}</p>}
    </motion.div>
  )
}

/* Phrases qui défilent seules puis passent à la suite */
function Lines({ lines, onDone, hold = 3000 }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (i >= lines.length) { const t = setTimeout(onDone, 500); return () => clearTimeout(t) }
    const t = setTimeout(() => setI(i + 1), hold); return () => clearTimeout(t)
  }, [i, lines, onDone, hold])
  return (
    <div className="wrap">
      <AnimatePresence mode="wait">
        {i < lines.length && <motion.p key={i} className="big" {...fade}><Words text={lines[i]} step={0.09} /></motion.p>}
      </AnimatePresence>
    </div>
  )
}

/* Écran de choix générique : titre, sous-texte, boutons */
function Pick({ title, sub, options, mid = false }) {
  const base = 2.0 + (sub ? 0.8 : 0)
  return (
    <motion.div className="wrap" {...fade}>
      <h2 className={mid ? 'mid' : 'big'}><Words text={title} step={mid ? 0.05 : 0.08} /></h2>
      {sub && <motion.p className="mid" style={{ marginTop: 24, fontStyle: 'italic', color: 'var(--or)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 1 }}>{sub}</motion.p>}
      <motion.div className="row" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: base, duration: 1 }}>
        {options.map((o) => <button key={o.label} className={'btn ' + (o.main ? 'btn-main' : 'btn-ghost')} onClick={o.onClick}>{o.label}</button>)}
      </motion.div>
    </motion.div>
  )
}

/* Une phrase seule, puis on enchaîne */
function Beat({ text, onDone, hold = 3200 }) {
  useEffect(() => { const t = setTimeout(onDone, hold); return () => clearTimeout(t) }, [onDone, hold])
  return <motion.div className="wrap" {...fade}><p className="big"><Words text={text} step={0.08} /></p></motion.div>
}

function Ask({ onOui, onTemps }) {
  const ouiRef = useRef(null), nonRef = useRef(null), thinkRef = useRef(null), titleRef = useRef(null)
  const [dodges, setDodges] = useState(0)
  const [ready, setReady] = useState(false)
  const bump = useCallback(() => setDodges((d) => d + 1), [])
  useEffect(() => { const t = setTimeout(() => setReady(true), 2400); return () => clearTimeout(t) }, [])
  const showExit = C.sortie && dodges >= C.sortieApresEssais
  return (
    <motion.div className="wrap" {...fade}>
      <h1 ref={titleRef} className="big"><Words text={C.question.replace('petite amie', '<em>petite amie</em>')} step={0.08} /></h1>
      {ready && (
        <motion.div className="row" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
          <button ref={ouiRef} className="btn btn-main" onClick={() => onOui(dodges)}>{C.boutonOui}</button>
          <Runaway label={C.boutonReflechir} taunts={C.tauntsReflechir} btnRef={thinkRef} avoid={[ouiRef, nonRef, titleRef]} onDodge={bump} variant="btn-ghost" />
          <Runaway label={C.boutonNon} taunts={C.tauntsNon} btnRef={nonRef} avoid={[ouiRef, thinkRef, titleRef]} onDodge={bump} variant="btn-ghost" />
        </motion.div>
      )}
      <div className="hint">
        <AnimatePresence>{showExit && <motion.button key="sortie" className="link" onClick={() => onTemps(dodges)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4 }}>{C.sortie}</motion.button>}</AnimatePresence>
      </div>
    </motion.div>
  )
}

function Letter({ onDone, onStep }) {
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(false)
  const n = PAGES.length
  const page = PAGES[Math.min(i, n - 1)]
  const words = nWords(page.text)
  useEffect(() => { onStep(i) }, [i, onStep])
  useEffect(() => { setShown(false); const t = setTimeout(() => setShown(true), 600 + words * 75 + 500); return () => clearTimeout(t) }, [i, words])
  const next = useCallback(() => { if (!shown) return; i + 1 >= n ? onDone() : setI(i + 1) }, [shown, i, n, onDone])
  useEffect(() => {
    const k = (e) => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); next() } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [next])
  const last = i + 1 >= n
  return (
    <div className="wrap" onClick={next} style={{ cursor: shown ? 'pointer' : 'default', minHeight: '70vh', justifyContent: 'center' }}>
      <div className="paper">
        <AnimatePresence mode="wait">
          <motion.div key={i} {...fade}>
            <p className="count">{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</p>
            <p className={'letter ' + (page.kind === 'titre' ? 'titre' : sizeClass(words))}><Words text={page.text} step={words > 20 ? 0.05 : 0.08} /></p>
          </motion.div>
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {last && shown && C.signature && <motion.p className="sign" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>{fill(C.signature)}</motion.p>}
      </AnimatePresence>
      <div style={{ height: 50 }}>
        <AnimatePresence>{shown && <motion.p className="tap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{last ? 'Toucher pour continuer' : 'Toucher pour lire la suite'}</motion.p>}</AnimatePresence>
      </div>
      <div className="progress"><i style={{ width: ((i + 1) / n) * 100 + '%' }} /></div>
    </div>
  )
}

/* Messages qui défilent seuls (textes, image, vidéo) ; le dernier reste affiché */
const plain = (t) => t.replace(/<\/?em>/g, '')
function VideoStep({ item, onNext }) {
  const [ended, setEnded] = useState(false)
  const [late, setLate] = useState(false)
  const [started, setStarted] = useState(false)
  useEffect(() => { const t = setTimeout(() => setLate(true), 25000); return () => clearTimeout(t) }, [])
  return (
    <motion.div className="wrap media-step" {...fade}>
      <p className="small media-cap"><Words text={item.caption} step={0.05} /></p>
      <video className="media-video" src={B + item.video} poster={item.poster ? B + item.poster : undefined}
        controls playsInline preload="metadata"
        onPlay={() => { if (!started) { setStarted(true); notify('🎬 Elle a lancé la vidéo') } }}
        onEnded={() => { setEnded(true); notify('🎬 Elle a regardé la vidéo jusqu’au bout') }}
        onError={() => setEnded(true)} />
      {item.credit && <p className="small" style={{ marginTop: 10, fontSize: '.75rem', opacity: .6 }}>{item.credit}</p>}
      <AnimatePresence>
        {(ended || late) && <motion.button className="btn btn-ghost" style={{ marginTop: 18 }} onClick={onNext}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>Continuer</motion.button>}
      </AnimatePresence>
    </motion.div>
  )
}

function Sequence({ lines }) {
  const items = useMemo(() => lines.map((l) => (typeof l === 'string' ? { texte: l } : l)), [lines])
  const [i, setI] = useState(0)
  const it = items[i]
  const last = i >= items.length - 1
  useEffect(() => { if (last) notify('🏁 Elle est arrivée à la toute fin : « la décision te revient »') }, [last])
  useEffect(() => {
    if (last || it.video) return
    const w = nWords(plain(fill(it.texte || '')))
    const t = setTimeout(() => setI(i + 1), 2800 + w * 330 + (it.image ? 2600 : 0))
    return () => clearTimeout(t)
  }, [i, it, last])

  if (it.video) return <VideoStep key={'v' + i} item={it} onNext={() => setI(i + 1)} />
  const txt = it.texte ? fill(it.texte) : ''
  const long = nWords(plain(txt)) > 18
  return (
    <div className="wrap">
      <AnimatePresence mode="wait">
        <motion.div key={i} {...fade} className="seq-block">
          {it.image && <img className="media-img" src={B + it.image} alt="" />}
          {txt && <p className={it.image ? 'mid small-end' : long ? 'mid small-end' : 'big'}><Words text={it.texte} step={long ? 0.05 : 0.08} /></p>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function End({ kind }) {
  const t = kind === 'oui' ? C.finOui : C.finTemps
  const msg = kind === 'oui' ? 'Oui 💖' : "J'ai besoin d'un peu de temps 🤍"
  if (kind === 'oui' && C.finOuiLignes && C.finOuiLignes.length) return <Sequence lines={C.finOuiLignes} />
  const solo = !t.titre // pas de titre : la phrase de suite devient le texte principal
  const rien = !t.titre && !t.suite
  return (
    <motion.div className="wrap" {...fade}>
      {rien ? null : solo
        ? <h2 className="big"><Words text={t.suite} step={0.08} /></h2>
        : <>
            <h2 className="big"><Words text={t.titre} step={0.08} /></h2>
            <motion.p className="small" style={{ marginTop: 30 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2, duration: 1 }}>{t.suite}</motion.p>
          </>}
      {C.whatsapp && (
        <motion.div className="row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: solo ? 2.4 : 3.2, duration: 1 }}>
          <a className={'btn ' + (kind === 'oui' ? 'btn-main' : 'btn-ghost')} style={{ textDecoration: 'none' }}
            href={`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`}>Me répondre</a>
        </motion.div>
      )}
    </motion.div>
  )
}

/* ---------- app ---------- */
/* Le parcours va de la nuit vers l'aube : plus elle avance, plus l'image devient nette. */
const LOOK = {
  gate: ['sofa', 26], hello: ['sofa', 16], jeu: ['sofa', 10], jeu2: ['sofa', 7],
  amour: ['lampe', 12], beat: ['lampe', 9], raisons: ['lampe', 7], lettre: ['lampe', 6],
  merci: ['lampe', 1], ask: ['lampe', 0], 'end-oui': ['couple', 0], 'end-temps': ['lampe', 0],
}

export default function App() {
  const [scene, setScene] = useState('gate')
  const [beat, setBeat] = useState({ text: '', next: 'lettre' })
  const [step, setStep] = useState(0)
  const audio = useRef(null)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const mv = (e) => {
      root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px')
      root.style.setProperty('--px', ((e.clientX / innerWidth - 0.5) * -22).toFixed(1) + 'px')
      root.style.setProperty('--py', ((e.clientY / innerHeight - 0.5) * -22).toFixed(1) + 'px')
    }
    addEventListener('pointermove', mv); return () => removeEventListener('pointermove', mv)
  }, [])

  const enter = () => {
    if (C.musique) { audio.current = new Audio(C.musique); audio.current.loop = true; audio.current.volume = 0.5; audio.current.play().catch(() => {}) }
    notify(`👀 ${ELLE} a ouvert le site`)
    setScene('hello')
  }
  const toggle = () => { if (audio.current) { audio.current.muted = !muted; setMuted(!muted) } }
  const say = (text, next, report) => { if (report) notify(report); setBeat({ text, next }); setScene('beat') }
  const go = (scene, report) => { if (report) notify(report); setScene(scene) }
  const afterBeat = useCallback(() => setScene(beat.next), [beat])
  const onStep = useCallback((i) => setStep(i), [])

  // « Oui » : la photo part sombre puis s'éclaircit doucement pendant les messages
  const [lift, setLift] = useState(false)
  useEffect(() => { if (scene === 'end-oui') { const t = setTimeout(() => setLift(true), 400); return () => clearTimeout(t) } setLift(false) }, [scene])
  const dim = scene === 'end-oui' ? (lift ? 1.12 : 0.35) : 1
  let [img, blur] = LOOK[scene] || ['lac', 4]
  if (scene === 'lettre') blur = Math.max(0, 6 - (6 * step) / Math.max(1, PAGES.length - 1))

  return (
    <>
      <Backdrop img={img} blur={blur} dim={dim} />
      <div className={'veil' + (scene === 'end-oui' ? ' strong' : '')} /><div className="light" /><div className="grain" />
      {C.musique && scene !== 'gate' && <button className="mute" onClick={toggle} aria-label="Son">{muted ? '🔇' : '🔊'}</button>}
      <main className={'stage' + (scene === 'end-oui' ? ' low' : '')}>
        <AnimatePresence mode="wait">
          {scene === 'gate' && <Gate key="gate" onEnter={enter} />}
          {scene === 'hello' && <Lines key="hello" lines={C.hello.map(fill)} onDone={() => setScene('jeu')} />}

          {scene === 'jeu' && <Pick key="jeu" title={C.jeu.titre} options={[
            { label: C.jeu.verite, main: true, onClick: () => go('amour', '🎲 Action ou vérité → VÉRITÉ') },
            { label: C.jeu.action, onClick: () => go('jeu2', '🎲 Action ou vérité → ACTION') }]} />}

          {scene === 'jeu2' && <Pick key="jeu2" mid title={C.jeuAction.titre} sub={C.jeuAction.suite} options={[
            { label: C.jeu.verite, main: true, onClick: () => go('amour', '🎲 2e choix → VÉRITÉ') },
            { label: C.jeu.action, onClick: () => go('amour', '🎲 2e choix → ACTION') }]} />}

          {scene === 'amour' && <Pick key="amour" title={C.amour.titre} options={[
            { label: C.amour.oui, main: true, onClick: () => say(C.reactionOui, 'raisons', '💬 « Amoureuse de moi ? » → OUI') },
            { label: C.amour.sais_pas, onClick: () => say(C.reactionSaisPas, 'raisons', '💬 « Amoureuse de moi ? » → Je ne sais pas') },
            { label: C.amour.non, onClick: () => say(C.reactionNon, 'raisons', '💬 « Amoureuse de moi ? » → NON') }]} />}

          {scene === 'raisons' && <Pick key="raisons" mid title={C.raisons.titre} sub={C.raisons.question} options={[
            { label: C.raisons.oui, main: true, onClick: () => say(C.reactionRaisonsOui, 'lettre', '📖 « Tu es prête ? » → Oui, prête') },
            { label: C.raisons.non, onClick: () => say(C.reactionRaisonsNon, 'lettre', '📖 « Tu es prête ? » → Mais non (lecture quand même)') }]} />}

          {scene === 'beat' && <Beat key={'beat' + beat.text} text={beat.text} onDone={afterBeat} />}
          {scene === 'lettre' && <Letter key="let" onDone={() => go('merci', '✉️ Elle a fini de lire la lettre')} onStep={onStep} />}
          {scene === 'merci' && <Pick key="merci" mid title={C.merci.titre} sub={C.merci.suite} options={[
            { label: C.merci.bouton, main: true, onClick: () => setScene('ask') }]} />}
          {scene === 'ask' && <Ask key="ask" onOui={(n) => go('end-oui', `💖 ELLE A DIT OUI ! (après ${n} tentative(s) de fuite sur Non / Réfléchir)`)} onTemps={(n) => go('end-temps', `🤍 Elle demande du temps (après ${n} tentative(s) de fuite)`)} />}

          {scene === 'end-oui' && <End key="eo" kind="oui" />}
          {scene === 'end-temps' && <End key="et" kind="temps" />}
        </AnimatePresence>
      </main>
    </>
  )
}
