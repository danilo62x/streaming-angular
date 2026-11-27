const LOCALE_MAP: Record<string, { locale: string; currency: string }> = {
  'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
  en: { locale: 'en-US', currency: 'USD' },
  es: { locale: 'es-ES', currency: 'EUR' },
}

function cfg(lang: string) {
  return LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR']
}

/** Format a currency value respecting the active i18n language. */
export function formatCurrency(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(cfg(lang).locale, {
    style: 'currency',
    currency: cfg(lang).currency,
  }).format(value)
}

export function formatNumber(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(cfg(lang).locale).format(value)
}

/** Compact number formatting (1,2 mil / 3,4 mi). */
export function formatCompact(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(cfg(lang).locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

/** Human-readable runtime/duration from minutes → "2h 22min" / "45min". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h && m) return `${h}h ${m}min`
  if (h) return `${h}h`
  return `${m}min`
}

/** Seconds → "1:23:45" / "4:07" timecode for the player mock. */
export function formatTimecode(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(s / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const seconds = s % 60
  const mm = hours ? String(minutes).padStart(2, '0') : String(minutes)
  const ss = String(seconds).padStart(2, '0')
  return hours ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

export function formatDate(iso: string, lang = 'pt-BR'): string {
  return new Intl.DateTimeFormat(cfg(lang).locale, { dateStyle: 'medium' }).format(new Date(iso))
}

/** Number of seasons label is built by the caller via i18n; this gives the count helper. */
export function formatRating(value: number): string {
  return value.toFixed(1)
}
