// The fixed palette, taken over from Lernwelten (32 colours, own design). One character per
// colour; sprites use these keys, '.' is transparent. Areas pick their UI
// colours by key (theme.primary / theme.accent).
export const TRANSPARENT = '.'

export const palette = {
  // neutrals: ink → paper
  0: '#1b1626', 1: '#3a3148', 2: '#675d76', 3: '#a39bb0', 4: '#e4dfe9', 5: '#fdf8ee',
  // reds / oranges / yellows
  r: '#8e2834', R: '#d8483e', p: '#f2918a',
  o: '#a24a16', O: '#ee8c2c',
  y: '#b5841a', Y: '#f5cf4a',
  // greens / teals
  g: '#1e5a36', G: '#3d9447', l: '#93d06a',
  t: '#17625f', T: '#41b2a5',
  // blues / purples
  b: '#22397a', B: '#3f7ed8', c: '#94cdf2',
  v: '#4c2870', V: '#8b58c9',
  // browns / sand
  n: '#4a2c20', N: '#87563a', k: '#c69466',
  s: '#e3c98f', S: '#f4e7c4',
  // skin tones (base colours; shades reuse the next darker tone)
  a: '#f7d3b0', A: '#e0a679', e: '#ad7247', E: '#6c4027',
}

export const PALETTE_KEYS = Object.keys(palette)

/** Hex colour of a palette key; throws on unknown keys so typos surface early. */
export function hex(key) {
  const c = palette[key]
  if (!c) throw new Error(`Unknown palette key: ${key}`)
  return c
}

// UI tokens (all palette keys). Text/background pairs are checked for WCAG AA.
export const ui = {
  ink: '0', // body text
  muted: '1', // secondary text
  paper: '5', // cards
  line: '0', // pixel frames
  shade: '3', // button bottom edge, empty bars
  ok: 'g', bad: 'r', // feedback (always with icon + text)
  okBg: 'l', badBg: 'p',
  codeBg: '1', codeFg: '4',
}

/** Text/background pairs used by the UI: [text, background, label]. */
export const TEXT_PAIRS = [
  [ui.ink, ui.paper, 'text on card'],
  [ui.muted, ui.paper, 'muted text on card'],
  [ui.ink, '4', 'text on light grey'],
  [ui.ink, ui.okBg, 'text on correct feedback'],
  [ui.ink, ui.badBg, 'text on wrong feedback'],
  [ui.codeFg, ui.codeBg, 'code'],
  [ui.ok, ui.paper, 'correct label'],
  [ui.bad, ui.paper, 'wrong label'],
]

// Colours an area theme may use as theme.primary (white button text on it) and
// theme.accent (bars, highlights; dark text on it).
export const PRIMARY_KEYS = ['r', 'o', 'g', 't', 'b', 'v', 'n', '1']
export const ACCENT_KEYS = ['p', 'O', 'Y', 'G', 'l', 'T', 'c', 'k', 's']

/** WCAG relative luminance contrast ratio of two hex colours. */
export function contrast(hexA, hexB) {
  const lum = (h) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [x, y] = [lum(hexA), lum(hexB)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

/** German colour words for text descriptions (lab effects); never shown without text. */
export const COLOR_NAMES = {
  0: 'schwarz', 1: 'schwarz', 2: 'grau', 3: 'grau', 4: 'hellgrau', 5: 'weiß',
  r: 'dunkelrot', R: 'rot', p: 'rosa', o: 'rotbraun', O: 'orange', y: 'ockergelb', Y: 'gelb',
  g: 'dunkelgrün', G: 'grün', l: 'hellgrün', t: 'blaugrün', T: 'türkis',
  b: 'dunkelblau', B: 'blau', c: 'hellblau', v: 'violett', V: 'violett',
  n: 'dunkelbraun', N: 'braun', k: 'hellbraun', s: 'beige', S: 'hellbeige',
  a: 'hautfarben', A: 'hautfarben', e: 'braun', E: 'dunkelbraun',
}

/** Palette key of readable text on a background key: ink on light colours, paper on dark ones. */
export function inkOn(key) {
  const c = hex(key).slice(1)
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '0' : '5'
}
