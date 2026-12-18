import '@fontsource/arimo/latin-400.css'
import '@fontsource/arimo/latin-700.css'
import '../style.css'
import { registerApp } from '../pwa'
import {
  LIMITS,
  listWords,
  loadSettings,
  parseWords,
  saveSettings,
  type Settings,
} from '../settings'

registerApp()

document.body.classList.add('page-teacher')

const app = document.querySelector<HTMLElement>('#app')
if (!app) throw new Error('Missing #app')

app.innerHTML = `
  <main class="wrap">
    <header>
      <h1>Tachistoscopio</h1>
    </header>
    <form class="card" id="setup" autocomplete="off" novalidate>
      <div class="words">
        <div class="field-head">
          <label class="field-label" for="words">Parole o sillabe</label>
          <span class="count" id="count">0 parole</span>
        </div>
        <p class="field-hint" id="wordsHint">Separate da una virgola. Maiuscole e minuscole restano come le scrivi.</p>
        <textarea
          id="words"
          rows="3"
          placeholder="mela, SOLE, casa"
          aria-describedby="wordsHint"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
          spellcheck="false"
        ></textarea>
      </div>

      <div class="settings">
      <div class="times">
        <div>
          <label class="field-label" for="displayMs">Tempo di lettura</label>
          <div class="unit">
            <input id="displayMs" type="number" inputmode="numeric" />
            <span>ms</span>
          </div>
        </div>
        <div>
          <label class="field-label" for="intervalMs">Intertempo</label>
          <div class="unit">
            <input id="intervalMs" type="number" inputmode="numeric" />
            <span>ms</span>
          </div>
        </div>
      </div>

      <div class="font-block">
        <div class="size-head">
          <label class="field-label" for="fontSize">Dimensione del carattere</label>
          <output id="fontSizeValue" for="fontSize">96 px</output>
        </div>
        <input id="fontSize" type="range" />
        <div class="preview" id="preview">
          <p class="stimulus" id="sample">Aa</p>
        </div>
      </div>

      <label class="check">
        <input id="shuffle" type="checkbox" />
        <span>Ordine casuale</span>
      </label>

      <p class="error" id="error" role="alert"></p>

      <div class="actions">
        <button class="primary" type="submit">Avvia la lettura</button>
      </div>
      </div>
    </form>
  </main>
`

const form = document.querySelector<HTMLFormElement>('#setup')
const wordsInput = document.querySelector<HTMLTextAreaElement>('#words')
const displayInput = document.querySelector<HTMLInputElement>('#displayMs')
const intervalInput = document.querySelector<HTMLInputElement>('#intervalMs')
const fontInput = document.querySelector<HTMLInputElement>('#fontSize')
const fontSizeValue = document.querySelector<HTMLOutputElement>('#fontSizeValue')
const shuffleInput = document.querySelector<HTMLInputElement>('#shuffle')
const countEl = document.querySelector<HTMLElement>('#count')
const errorEl = document.querySelector<HTMLElement>('#error')
const sample = document.querySelector<HTMLElement>('#sample')
const preview = document.querySelector<HTMLElement>('#preview')

if (
  !form ||
  !wordsInput ||
  !displayInput ||
  !intervalInput ||
  !fontInput ||
  !fontSizeValue ||
  !shuffleInput ||
  !countEl ||
  !errorEl ||
  !sample ||
  !preview
) {
  throw new Error('Missing form controls')
}

displayInput.min = String(LIMITS.displayMs.min)
displayInput.max = String(LIMITS.displayMs.max)
displayInput.step = '50'
intervalInput.min = String(LIMITS.intervalMs.min)
intervalInput.max = String(LIMITS.intervalMs.max)
intervalInput.step = '50'
fontInput.min = String(LIMITS.fontSize.min)
fontInput.max = String(LIMITS.fontSize.max)
fontInput.step = '2'

const saved = loadSettings()
wordsInput.value = saved.words.join(', ')
displayInput.value = String(saved.displayMs)
intervalInput.value = String(saved.intervalMs)
fontInput.value = String(saved.fontSize)
shuffleInput.checked = saved.shuffle

const readInt = (input: HTMLInputElement, min: number, max: number): number | null => {
  if (input.value.trim() === '') return null
  const value = Number(input.value)
  if (!Number.isInteger(value) || value < min || value > max) return null
  return value
}

const wordCountLabel = (count: number): string => (count === 1 ? '1 parola' : `${count} parole`)

const fitPreview = () => {
  const size = Number(fontInput.value)
  const first = listWords(wordsInput.value)[0]
  sample.textContent = first || 'Aa'
  sample.style.fontSize = `${size}px`
  const availableW = Math.max(preview.clientWidth - 28, 1)
  const availableH = Math.max(preview.clientHeight - 28, 1)
  const scale = Math.min(1, availableW / sample.scrollWidth, availableH / sample.scrollHeight)
  const safe = Number.isFinite(scale) && scale > 0 ? scale : 1
  sample.style.transform = `translate(-50%, -50%) scale(${safe})`
  fontSizeValue.textContent = `${size} px`
}

const updateCount = () => {
  const count = listWords(wordsInput.value).length
  countEl.textContent =
    count > LIMITS.maxWords
      ? `${wordCountLabel(count)} · massimo ${LIMITS.maxWords}`
      : wordCountLabel(count)
  countEl.classList.toggle('is-warn', count > LIMITS.maxWords)
}

const persistDraft = () => {
  const previous = loadSettings()
  const settings: Settings = {
    words: parseWords(wordsInput.value),
    displayMs:
      readInt(displayInput, LIMITS.displayMs.min, LIMITS.displayMs.max) ?? previous.displayMs,
    intervalMs:
      readInt(intervalInput, LIMITS.intervalMs.min, LIMITS.intervalMs.max) ?? previous.intervalMs,
    fontSize: Number(fontInput.value),
    shuffle: shuffleInput.checked,
  }
  saveSettings(settings)
}

const onEdit = () => {
  errorEl.textContent = ''
  updateCount()
  fitPreview()
  persistDraft()
}

const validate = (): { message: string; field: HTMLElement } | null => {
  const entered = listWords(wordsInput.value)
  if (entered.length === 0) {
    return { message: 'Scrivi almeno una parola.', field: wordsInput }
  }
  if (entered.length > LIMITS.maxWords) {
    return {
      message: `Puoi usare fino a ${LIMITS.maxWords} parole.`,
      field: wordsInput,
    }
  }
  if (readInt(displayInput, LIMITS.displayMs.min, LIMITS.displayMs.max) === null) {
    return {
      message: `Il tempo di lettura deve essere un numero intero tra ${LIMITS.displayMs.min} e ${LIMITS.displayMs.max} millisecondi.`,
      field: displayInput,
    }
  }
  if (readInt(intervalInput, LIMITS.intervalMs.min, LIMITS.intervalMs.max) === null) {
    return {
      message: `L'intertempo deve essere un numero intero tra ${LIMITS.intervalMs.min} e ${LIMITS.intervalMs.max} millisecondi.`,
      field: intervalInput,
    }
  }
  return null
}

wordsInput.addEventListener('input', onEdit)
displayInput.addEventListener('input', onEdit)
intervalInput.addEventListener('input', onEdit)
fontInput.addEventListener('input', onEdit)
shuffleInput.addEventListener('change', onEdit)
for (const input of [displayInput, intervalInput]) {
  input.addEventListener('focus', () => input.select())
}
window.addEventListener('resize', fitPreview)

form.addEventListener('submit', (event) => {
  event.preventDefault()
  const problem = validate()
  if (problem) {
    errorEl.textContent = problem.message
    problem.field.focus()
    return
  }
  const displayMs = readInt(displayInput, LIMITS.displayMs.min, LIMITS.displayMs.max)
  const intervalMs = readInt(intervalInput, LIMITS.intervalMs.min, LIMITS.intervalMs.max)
  if (displayMs === null || intervalMs === null) return
  const settings: Settings = {
    words: parseWords(wordsInput.value),
    displayMs,
    intervalMs,
    fontSize: Number(fontInput.value),
    shuffle: shuffleInput.checked,
  }
  if (!saveSettings(settings)) {
    errorEl.textContent = 'Il browser non riesce a salvare le impostazioni su questo dispositivo.'
    return
  }
  window.location.href = 'lettura.html'
})

updateCount()
void document.fonts.ready.then(() => fitPreview())
fitPreview()
