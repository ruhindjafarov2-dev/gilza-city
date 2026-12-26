// Языки. Игра написана по-русски, а здесь готовый текст меняется на другой язык прямо на экране:
// и в окнах, и на картинках (монитор, вывески). Словарь lang/<код>.js, строки с {0} подходят к любым числам и именам
(() => {
  const ALL = ['ru', 'en', 'az', 'tr', 'fr'], CY = /[А-Яа-яЁё]/; let cur = 'ru', X = new Map(), P = [], C = new Map(); const seen = new WeakMap(), miss = new Set(), AT = ['aria-label', 'placeholder', 'title', 'alt'];
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), nm = s => s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  function build(L) {
    X = new Map(); P = []; C = new Map(); const add = (k, v) => {
      if (!k.includes('{')) { if (!X.has(k)) X.set(k, v); return; } const lit = k.replace(/\{\d+\}/g, ''), n = (lit.match(/[А-Яа-яЁё]/g) || []).length, ids = [], big = k.split(/\{\d+\}/).sort((a, b) => b.length - a.length)[0];
      P.push({ re: new RegExp('^' + esc(k).replace(/\\\{(\d+)\\\}/g, (_, i) => { ids.push(i); return '(.*?)'; }) + '$', 's'), ids, v, big, n, w: lit.length });
      const m = k.match(/^\{\d+\}([А-ЯЁ].*)$/s), q = m && v.match(/^\{\d+\}(.*)$/s); if (q) add(m[1], q[1]); // значок перед словом бывает отдельной картинкой
    };
    for (const [k, v] of L) add(k, v); P.sort((a, b) => b.w - a.w);
  }
  const num = /^[·\d\s.,:%+\-₽$/a-zA-Z]*$/;
  function find(s, d) {
    const e = X.get(s); if (e != null) return e; if (!CY.test(s)) return s; if (d > 3) return null;
    for (const p of P) { if (p.w >= s.length + 1 || !s.includes(p.big)) continue; const m = p.re.exec(s); if (!m) continue; if (p.n < 3 && m.slice(1).some(a => !num.test(a))) continue; const a = {}; p.ids.forEach((i, j) => { const t = nm(m[j + 1]); a[i] = t && CY.test(t) ? m[j + 1].replace(t, () => find(t, d + 1) ?? t) : m[j + 1]; }); return p.v.replace(/\{(\d+)\}/g, (_, i) => a[i] ?? ''); }
    // незнакомая строка из знакомых частей
    for (const sep of ['. ', '! ', '? ', ' · ', ': ', ', ']) { if (!s.includes(sep)) continue; const L = s.split(sep), end = sep.trim(); let ok = true; const o = L.map((q, i) => { if (!CY.test(q)) return q; const last = i === L.length - 1; let t = find(q, d + 1); if (t == null && !last && '.!?:'.includes(end)) { t = find(q + end, d + 1); if (t != null && t.endsWith(end)) t = t.slice(0, -1).trimEnd(); } if (t == null) ok = false; return t; }); if (ok) return o.join(sep); }
    return null;
  }
  function tr(s) {
    if (cur === 'ru' || s == null) return s; s = String(s); if (!CY.test(s)) return s; let o = C.get(s); if (o !== undefined) return o; const k = nm(s), t = find(k, 0);
    if (t == null) { if (miss.size < 3000) miss.add(k); o = s; } else o = /^\s/.test(s) || /\s$/.test(s) ? s.match(/^\s*/)[0] + t + s.match(/\s*$/)[0] : t; if (C.size > 4000) C.clear(); C.set(s, o); return o;
  }
  /* окна */
  const skip = e => e && (e.isContentEditable || /^(SCRIPT|STYLE|TEXTAREA)$/.test(e.nodeName) || e.closest?.('[data-nt]'));
  function text(n) { const q = seen.get(n), v = n.data; if (q && q[1] === v) { const t = tr(q[0]); if (t !== v) { q[1] = t; n.data = t; } return; } if (!CY.test(v) || skip(n.parentNode)) return; const t = tr(v); seen.set(n, [v, t]); if (t !== v) n.data = t; }
  function attr(e, a) { const v = e.getAttribute(a); if (!v) return; let m = seen.get(e); const q = m?.[a]; if (q && q[1] === v) { const t = tr(q[0]); if (t !== v) { q[1] = t; e.setAttribute(a, t); } return; } if (!CY.test(v)) return; const t = tr(v); if (!m) seen.set(e, m = {}); m[a] = [v, t]; if (t !== v) e.setAttribute(a, t); }
  function walk(r) { if (r.nodeType === 3) return text(r); if (r.nodeType !== 1 || skip(r)) return; const w = document.createTreeWalker(r, 5); for (let n = r; n; n = w.nextNode()) if (n.nodeType === 3) text(n); else if (n.attributes.length) for (const a of AT) if (n.hasAttribute(a)) attr(n, a); }
  const ob = new MutationObserver(L => { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'attributes') attr(m.target, m.attributeName); else text(m.target); });
  let on = false; function watch() { if (on || cur === 'ru') return; on = true; ob.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: AT }); }
  /* картинки: перевод не шире русского текста больше чем на четверть, иначе сжимается */
  const proto = CanvasRenderingContext2D.prototype, F = {}; for (const k of ['fillText', 'strokeText']) { F[k] = proto[k]; proto[k] = function (s, x, y, w) { if (cur !== 'ru' && String(s).length > 1) { const t = tr(s); if (t !== s) return F[k].call(this, t, x, y, Math.min(w ?? 1e9, M.call(this, String(s)).width * 1.22 + 2)); } return w === undefined ? F[k].call(this, s, x, y) : F[k].call(this, s, x, y, w); }; }
  const M = proto.measureText; proto.measureText = function (s) { if (cur !== 'ru' && String(s).length > 1) { const t = tr(s); if (t !== s) { const a = M.call(this, t), b = M.call(this, String(s)).width * 1.22 + 2; return a.width <= b ? a : { width: b, actualBoundingBoxAscent: a.actualBoundingBoxAscent, actualBoundingBoxDescent: a.actualBoundingBoxDescent, actualBoundingBoxLeft: a.actualBoundingBoxLeft, actualBoundingBoxRight: a.actualBoundingBoxRight }; } } return M.call(this, s); };
  const G = window.__lang = { all: ALL, names: ['Русский', 'English', 'Azərbaycan', 'Türkçe', 'Français'], tr, miss, get cur() { return cur; }, add(k, L) { G.d = { k, L }; },
    use(k) { cur = k; build(k === 'ru' ? [] : G.d.L); document.documentElement.lang = k; watch(); if (document.body) walk(document.body); },
    // сменить язык на ходу. Вывески города нарисованы при запуске, они поменяются в следующий раз
    set(k) { if (k === cur) return Promise.resolve(); if (k === 'ru') return Promise.resolve(G.use(k)); return new Promise((ok, no) => { const s = document.createElement('script'); s.src = `lang/${k}.js`; s.onload = () => { G.use(k); ok(); }; s.onerror = no; document.head.append(s); }); } };
  let k = 'ru'; try { const s = localStorage.getItem('chaspik.set2'); if (s) k = JSON.parse(s).lang || 'ru'; else { const n = (navigator.language || 'ru').slice(0, 2).toLowerCase(); k = ALL.includes(n) ? n : ['uk', 'be', 'kk', 'ky', 'uz', 'tg', 'hy', 'ka'].includes(n) ? 'ru' : 'en'; } } catch {}
  if (ALL.includes(k) && k !== 'ru') { document.write(`<script src="lang/${k}.js"><\/script>`); G.want = k; }
})();
