// Auditoría de contraste. Pegar en la consola (o ejecutar con javascript_tool) con la pantalla/estado abierto.
// Devuelve los textos visibles cuyo contraste con el fondo efectivo es insuficiente (WCAG AA).
// Limitación: si el fondo es una imagen o un degradado, el elemento se reporta como "fondo no medible" para revisión manual.
(() => {
  const parse = c => {
    const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null
    const [r, g, b, a = 1] = m[1].split(',').map(s => parseFloat(s))
    return { r, g, b, a }
  }
  const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 })
  const lum = ({ r, g, b }) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const ratio = (a, b) => { const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x); return (l1 + 0.05) / (l2 + 0.05) }
  const effectiveBg = el => {
    let layers = [], n = el, unmeasurable = false
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n)
      if (cs.backgroundImage && cs.backgroundImage !== 'none') unmeasurable = true
      const bg = parse(cs.backgroundColor)
      if (bg && bg.a > 0) { layers.push(bg); if (bg.a === 1) break }
      n = n.parentElement
    }
    let base = { r: 255, g: 255, b: 255, a: 1 }
    for (const l of layers.reverse()) base = over(l, base)
    return { bg: base, unmeasurable }
  }
  const out = [], seen = new Set()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const t = walker.currentNode, text = t.textContent.trim()
    if (!text) continue
    const el = t.parentElement
    if (!el || el.closest('[aria-hidden="true"]') || el.closest('.sr-only')) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) continue
    const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue
    let fg = parse(cs.color); if (!fg) continue
    const { bg, unmeasurable } = effectiveBg(el)
    fg = over(fg, bg)
    // la opacidad del propio elemento o de sus ancestros atenúa el texto
    let op = 1, n = el; while (n && n.nodeType === 1) { op *= parseFloat(getComputedStyle(n).opacity); n = n.parentElement }
    if (op < 1) fg = over({ ...fg, a: op }, bg)
    const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700
    const large = size >= 24 || (size >= 18.66 && bold)
    const need = large ? 3 : 4.5, cr = ratio(fg, bg)
    const key = el.tagName + el.className + text.slice(0, 30)
    if ((cr < need || unmeasurable) && !seen.has(key)) {
      seen.add(key)
      out.push({ text: text.slice(0, 50), ratio: +cr.toFixed(2), need, size, unmeasurable, tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 40) })
    }
  }
  return out.filter(o => o.ratio < o.need).concat(out.filter(o => o.unmeasurable && o.ratio >= o.need).map(o => ({ ...o, note: 'fondo no medible: revisar a ojo' })))
})()
