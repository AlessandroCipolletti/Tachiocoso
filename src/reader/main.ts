import '@fontsource/arimo/latin-400.css'
import '@fontsource/arimo/latin-700.css'
import '../style.css'
import { registerApp } from '../pwa'
import { LIMITS, loadSettings, saveSettings, shuffleWords } from '../settings'

registerApp()

document.body.classList.add('page-reader')

const app = document.querySelector<HTMLElement>('#app')
if (!app) throw new Error('Missing #app')

app.innerHTML = `
  <button type="button" class="stop" id="stop" hidden>Ferma</button>
  <div class="screen">
    <div id="ready" class="panel"></div>
    <p id="word" class="stimulus" hidden></p>
    <div id="done" class="panel" hidden>
      <p class="end-title">Lettura terminata</p>
      <button type="button" class="primary" id="again">Ripeti</button>
      <a class="edit-words" href="index.html">Modifica le parole</a>
    </div>
  </div>
`

const ready = document.querySelector<HTMLElement>('#ready')
const word = document.querySelector<HTMLElement>('#word')
const done = document.querySelector<HTMLElement>('#done')
const stop = document.querySelector<HTMLButtonElement>('#stop')
const again = document.querySelector<HTMLButtonElement>('#again')

if (!ready || !word || !done || !stop || !again) throw new Error('Missing reader controls')

type Phase = 'ready' | 'playing' | 'done'

let settings = loadSettings()
let phase: Phase = 'ready'
let runId = 0
let playingSize = 0

const cancelRun = () => {
  runId += 1
}

const wait = (ms: number, id: number) =>
  new Promise<void>((resolve) => {
    const started = performance.now()
    const step = () => {
      if (id !== runId) {
        resolve()
        return
      }
      const elapsed = performance.now() - started
      if (elapsed >= ms) {
        resolve()
        return
      }
      window.setTimeout(step, ms - elapsed)
    }
    step()
  })

const applySample = () => {
  const sample = document.querySelector<HTMLElement>('#sample')
  const label = document.querySelector<HTMLElement>('#sizeLabel')
  const smaller = document.querySelector<HTMLButtonElement>('#smaller')
  const larger = document.querySelector<HTMLButtonElement>('#larger')
  if (sample) sample.style.setProperty('--sample-size', `${settings.fontSize}px`)
  if (label) label.textContent = `${settings.fontSize} px`
  if (smaller) smaller.disabled = settings.fontSize <= LIMITS.fontSize.min
  if (larger) larger.disabled = settings.fontSize >= LIMITS.fontSize.max
}

const setFontSize = (next: number) => {
  const fontSize = Math.min(LIMITS.fontSize.max, Math.max(LIMITS.fontSize.min, next))
  settings = { ...settings, fontSize }
  saveSettings(settings)
  applySample()
}

const showReady = () => {
  cancelRun()
  phase = 'ready'
  word.textContent = ''
  word.hidden = true
  done.hidden = true
  stop.hidden = true
  ready.hidden = false
  document.querySelector<HTMLButtonElement>('#begin')?.focus()
}

const mountReady = () => {
  if (settings.words.length === 0) {
    ready.innerHTML = `
      <p class="end-title">Nessuna parola</p>
      <p class="quiet">Prepara prima l'esercizio.</p>
      <a class="primary" href="index.html">Vai alle impostazioni</a>
    `
    return
  }

  ready.innerHTML = `
    <p class="quiet">Anteprima della dimensione</p>
    <p class="stimulus ready-sample" id="sample">Aa</p>
    <div class="sizer">
      <button type="button" id="smaller" aria-label="Diminuisci il carattere">−</button>
      <span class="size-label" id="sizeLabel"></span>
      <button type="button" id="larger" aria-label="Aumenta il carattere">+</button>
    </div>
    <button type="button" class="primary" id="begin">Inizia</button>
    <a class="edit-words" href="index.html">Modifica le parole</a>
  `

  document.querySelector<HTMLButtonElement>('#smaller')?.addEventListener('click', () => {
    setFontSize(settings.fontSize - 8)
  })
  document.querySelector<HTMLButtonElement>('#larger')?.addEventListener('click', () => {
    setFontSize(settings.fontSize + 8)
  })
  document.querySelector<HTMLButtonElement>('#begin')?.addEventListener('click', () => {
    startRun()
  })
  applySample()
  document.querySelector<HTMLButtonElement>('#begin')?.focus()
}

const fitWord = (preferred: number) => {
  const maxW = Math.max(Math.min(window.innerWidth * 0.92, 1100), 1)
  const maxH = Math.max(window.innerHeight - 88, 48)
  word.style.maxWidth = `${maxW}px`
  word.style.whiteSpace = 'nowrap'
  word.style.fontSize = `${preferred}px`
  let size = preferred
  if (word.scrollWidth > maxW) {
    size = Math.max(LIMITS.fontSize.min, Math.floor((preferred * maxW) / word.scrollWidth))
    word.style.fontSize = `${size}px`
  }
  if (word.scrollWidth <= maxW + 2 && word.scrollHeight <= maxH + 2) return
  word.style.whiteSpace = 'normal'
  for (let pass = 0; pass < 16; pass += 1) {
    if (word.scrollWidth <= maxW + 2 && word.scrollHeight <= maxH + 2) break
    const next = Math.max(LIMITS.fontSize.min, size - Math.max(2, Math.ceil(size * 0.08)))
    if (next === size) break
    size = next
    word.style.fontSize = `${size}px`
  }
}

const finish = () => {
  cancelRun()
  phase = 'done'
  word.textContent = ''
  word.hidden = true
  ready.hidden = true
  stop.hidden = true
  done.hidden = false
  again.focus()
}

const startRun = () => {
  if (phase === 'playing' || settings.words.length === 0) return
  const id = ++runId
  const displayMs = settings.displayMs
  const intervalMs = settings.intervalMs
  const fontSize = settings.fontSize
  playingSize = fontSize
  const sequence = settings.shuffle ? shuffleWords(settings.words) : [...settings.words]
  phase = 'playing'
  ready.hidden = true
  done.hidden = true
  stop.hidden = false
  word.textContent = ''
  word.hidden = true

  void (async () => {
    await wait(intervalMs, id)
    if (id !== runId) return
    for (let index = 0; index < sequence.length; index += 1) {
      const current = sequence[index]
      if (!current || id !== runId) return
      word.hidden = false
      word.textContent = current
      fitWord(fontSize)
      await wait(displayMs, id)
      if (id !== runId) return
      word.textContent = ''
      word.hidden = true
      await wait(intervalMs, id)
      if (id !== runId) return
    }
    finish()
  })()
}

stop.addEventListener('click', () => {
  showReady()
})

again.addEventListener('click', () => {
  startRun()
})

document.addEventListener('keydown', (event) => {
  if (phase !== 'playing') return
  if (event.key === 'Escape') showReady()
  if (event.key === ' ') event.preventDefault()
})

const resetToReady = () => {
  cancelRun()
  settings = loadSettings()
  phase = 'ready'
  word.textContent = ''
  word.hidden = true
  done.hidden = true
  stop.hidden = true
  ready.hidden = false
  mountReady()
}

resetToReady()

window.addEventListener('resize', () => {
  if (phase === 'playing' && word.textContent) fitWord(playingSize)
})
window.addEventListener('pagehide', () => cancelRun())
window.addEventListener('pageshow', (event) => {
  if (event.persisted) resetToReady()
})
