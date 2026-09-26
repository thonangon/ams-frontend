import { createI18n } from 'vue-i18n'
import en from './locales/en.json'

export const SUPPORTED_LOCALES = [
  { code: 'en', label: 'English' },
  { code: 'kh', label: 'Khmer' },
]

const STORAGE_KEY = 'stockroom.locale'

// Every locale except English is code-split and loaded on demand.
const loaders = import.meta.glob(['./locales/*.json', '!./locales/en.json'])

const numberFormats = Object.fromEntries(
  SUPPORTED_LOCALES.map(({ code }) => [
    code,
    {
      currency: { style: 'currency', currency: 'USD' },
      decimal0: { maximumFractionDigits: 0 },
      decimal1: { minimumFractionDigits: 1, maximumFractionDigits: 1 },
    },
  ]),
)

const datetimeFormats = Object.fromEntries(
  SUPPORTED_LOCALES.map(({ code }) => [code, { short: { year: 'numeric', month: 'short', day: 'numeric' } }]),
)

const i18n = createI18n({
  legacy: false, // Composition API mode: `locale` is a ref
  locale: 'en',
  fallbackLocale: 'en',
  messages: { en },
  numberFormats,
  datetimeFormats,
})

export default i18n

function detectLocale() {
  const supported = (code) => SUPPORTED_LOCALES.some((l) => l.code === code)
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (supported(saved)) return saved
  } catch {
    /* ignore */
  }
  const browser = navigator.language?.slice(0, 2)
  return supported(browser) ? browser : 'en'
}

export async function setLocale(code) {
  if (!SUPPORTED_LOCALES.some((l) => l.code === code)) code = 'en'
  const { global } = i18n
  if (!global.availableLocales.includes(code)) {
    const module = await loaders[`./locales/${code}.json`]()
    global.setLocaleMessage(code, module.default)
  }
  global.locale.value = code
  document.documentElement.lang = code
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    /* ignore */
  }
}

export const initLocale = () => setLocale(detectLocale())

/** Turn any thrown error into a message in the current language. */
export function translateError(err) {
  const { t, te } = i18n.global
  if (err?.code && te(`errors.${err.code}`)) return t(`errors.${err.code}`)
  return err?.message || t('errors.UNKNOWN')
}
