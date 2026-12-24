// Layout measurements for one open page. Read-only: changes nothing, sends nothing.
// Run in the page (browser JavaScript tool, DevTools console, Playwright page.evaluate, or
// Electron webContents.executeJavaScript). The value of the expression is the report.
// Set window.__measureFloor first to use another text floor (default 13 px).
// Not seen: text inside a canvas, iframes, webviews and shadow roots; overlapping panels.
(() => {
  const floor = Number(window.__measureFloor) || 13;
  const W = document.documentElement.clientWidth;
  const H = document.documentElement.clientHeight;
  const CAP = 25;

  const name = (el) => {
    const cls = typeof el.className === 'string' ? el.className.trim().split(/ +/).filter(Boolean).slice(0, 2) : [];
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + cls.map((c) => '.' + c).join('');
  };
  const words = (el) => (el.innerText || el.value || el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 60);
  // A drawn label (svg text) or an unnamed tag says little by itself, so its nearest named parent goes with it.
  const place = (el) => { const p = !el.id && !(typeof el.className === 'string' && el.className) && el.parentElement ? el.parentElement.closest('[id],[class]') : null; return (p ? (p.id ? '#' + p.id : '.' + String(p.getAttribute('class')).trim().split(/ +/)[0]) + ' ' : '') + name(el); };
  const pen = document.createElement('canvas').getContext('2d');
  const shown = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());

  const small = {};
  const cut = [];
  const spill = [];
  const off = [];
  let scrollToReach = 0;
  let below = 0;
  const pageScrolls = document.documentElement.scrollHeight > H + 1;
  const clips = (v) => v === 'hidden' || v === 'clip';
  const scrolls = (v) => v === 'auto' || v === 'scroll';
  const inScroller = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const c = getComputedStyle(p);
      if ((scrolls(c.overflowY) && p.scrollHeight > p.clientHeight + 1) || (scrolls(c.overflowX) && p.scrollWidth > p.clientWidth + 1)) return true;
    }
    return false;
  };
  const block = (el) => {
    let p = el;
    while (p.parentElement && getComputedStyle(p).display.startsWith('inline')) p = p.parentElement;
    return p;
  };

  for (const el of document.body.querySelectorAll('*')) {
    if (!shown(el)) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();

    if (ownText(el)) {
      const px = parseFloat(cs.fontSize);
      if (px < floor) {
        const k = place(el) + ' ' + px + 'px';
        (small[k] = small[k] || { where: k, count: 0, text: words(el) }).count++;
      }
      const wide = clips(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;
      const tall = clips(cs.overflowY) && el.scrollHeight > el.clientHeight + 2;
      if (wide || tall) {
        cut.push({ where: name(el), text: words(el), hiddenPx: wide ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight, side: wide ? 'width' : 'height' });
      }
      // Text drawn past the box that holds it: the words are all there but run over what is beside them.
      const range = document.createRange();
      range.selectNodeContents(el);
      const box = block(el);
      const over = Math.max(range.getBoundingClientRect().right - box.getBoundingClientRect().right, 0);
      const holder = box.parentElement ? range.getBoundingClientRect().right - box.parentElement.getBoundingClientRect().right : 0;
      const past = Math.round(Math.max(over, holder));
      if (past > 1 && !wide && !scrolls(cs.overflowX)) spill.push({ where: name(el), text: words(el), pastPx: past });
    }
    if (el.tagName === 'INPUT' && el.placeholder && !el.value) {
      pen.font = cs.font;
      const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), need = pen.measureText(el.placeholder).width;
      if (need > room + 1) cut.push({ where: name(el) + ' placeholder', text: el.placeholder.slice(0, 60), hiddenPx: Math.round(need - room), side: 'width' });
    }
    if (el.matches('button, [role="button"], input, select, textarea') && (r.right > W + 1 || r.left < -1 || r.bottom > H + 1 || r.top < -1)) {
      const sideways = r.right > W + 1 || r.left < -1;
      if (inScroller(el)) scrollToReach++;
      else if (pageScrolls && !sideways && r.bottom + window.scrollY <= document.documentElement.scrollHeight + 1 && r.top + window.scrollY >= -1) below++;
      else off.push({ where: name(el), text: words(el), x: Math.round(r.left), y: Math.round(r.top) });
    }
  }

  const list = (a) => ({ total: a.length, first: a.slice(0, CAP) });
  return {
    window: W + 'x' + H,
    sidewaysScrollPx: Math.max(0, document.documentElement.scrollWidth - W),
    textFloorPx: floor,
    smallText: list(Object.values(small).sort((a, b) => b.count - a.count)),
    cutText: list(cut.sort((a, b) => b.hiddenPx - a.hiddenPx)),
    textPastItsBox: list(spill.sort((a, b) => b.pastPx - a.pastPx)),
    controlsOffScreen: list(off),
    controlsReachedByScrollingAPanel: scrollToReach,
    controlsReachedByScrollingThePage: below,
    pageHeightInScreens: Math.round((document.documentElement.scrollHeight / H) * 10) / 10,
  };
})()
