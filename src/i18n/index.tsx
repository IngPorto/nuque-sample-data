import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang } from '../blocks/messages'
import type { L10n } from '../learn/challenges'

/**
 * Idioma de la interfaz (ver docs/adr/0011). Los textos viven junto a donde se usan, en pares ES/EN
 * (`L('Guardar', 'Save')`): en una app de este tamaño es más fácil de mantener que un catálogo de claves.
 */
const KEY = 'nuque-lang'
const initial = (): Lang => {
  const saved = localStorage.getItem(KEY)
  if (saved === 'es' || saved === 'en') return saved
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'es', setLang: () => {} })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial)
  const setLang = useCallback((l: Lang) => { localStorage.setItem(KEY, l); setLangState(l) }, [])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang() {
  const { lang, setLang } = useContext(Ctx)
  const L = useCallback((es: string, en: string) => (lang === 'es' ? es : en), [lang])
  const pick = useCallback((v: L10n) => v[lang], [lang])
  return { lang, setLang, L, pick }
}

/** «1 reto», «3 retos». */
export const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Duración legible: 754000 ms → «12 min 34 s». */
export function duration(ms: number, lang: Lang) {
  const s = Math.round(ms / 1000)
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60), r = s % 60
  if (m < 60) return r ? `${m} min ${r} s` : `${m} min`
  const h = Math.floor(m / 60)
  return lang === 'es' ? `${h} h ${m % 60} min` : `${h} h ${m % 60} min`
}

export function relativeTime(ts: number, lang: Lang) {
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' })
  const diff = (ts - Date.now()) / 1000
  const abs = Math.abs(diff)
  if (abs < 60) return rtf.format(Math.round(diff), 'second')
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour')
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), 'day')
  return new Date(ts).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' })
}
