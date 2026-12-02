/* An opaque contrast-aware pointer. No backdrop filters or blending. */
(() => {
  const dot = document.querySelector('.cursor, #custom-cursor');
  if (!dot || !matchMedia('(pointer:fine) and (hover:hover)').matches) return;
  const paper = [248, 246, 241, 255];
  const ink = [25, 37, 43, 255];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const blocked = new WeakSet();
  const linear = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const luminance = c => .2126 * linear(c[0]) + .7152 * linear(c[1]) + .0722 * linear(c[2]);
  const threshold = Math.sqrt((luminance(ink) + .05) * (luminance(paper) + .05)) - .05;
  function cssColor(value) {
    if (!value || value === 'transparent' || !ctx) return null;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#0000'; ctx.fillStyle = value; ctx.fillRect(0, 0, 1, 1);
    const p = ctx.getImageData(0, 0, 1, 1).data;
    return p[3] >= 180 ? p : null;
  }
  function sampleImage(img, x, y) {
    if (!ctx || blocked.has(img) || !img.complete || !img.naturalWidth) return null;
    const rect = img.getBoundingClientRect();
    const style = getComputedStyle(img);
    if (!rect.width || !rect.height || style.visibility !== 'visible' || +style.opacity < .55 || x < rect.left || x >= rect.right || y < rect.top || y >= rect.bottom) return null;
    let w = rect.width, h = rect.height;
    if (style.objectFit === 'cover' || style.objectFit === 'contain') {
      const s = (style.objectFit === 'cover' ? Math.max : Math.min)(w / img.naturalWidth, h / img.naturalHeight);
      w = img.naturalWidth * s; h = img.naturalHeight * s;
    }
    const a = (x - rect.left - (rect.width - w) / 2) / w;
    const b = (y - rect.top - (rect.height - h) / 2) / h;
    if (a < 0 || a >= 1 || b < 0 || b >= 1) return null;
    try {
      ctx.clearRect(0, 0, 1, 1);
      ctx.drawImage(img, Math.min(img.naturalWidth - 1, Math.floor(a * img.naturalWidth)), Math.min(img.naturalHeight - 1, Math.floor(b * img.naturalHeight)), 1, 1, 0, 0, 1, 1);
      const p = ctx.getImageData(0, 0, 1, 1).data;
      return p[3] >= 180 ? p : null;
    } catch { blocked.add(img); canvas.width = 1; return null; }
  }
  function surfaceAt(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el === dot || el.closest('[inert]')) continue;
      const style = getComputedStyle(el);
      if (style.visibility !== 'visible' || +style.opacity < .55) continue;
      const hero = el.closest('.hero-photo');
      if (hero) {
        // The text mask has the same dark navy background as the portrait.
        const reveal = hero.querySelector('.hero-reveal');
        if (hero.classList.contains('fully-revealed') || hero.matches(':focus-visible') || (reveal && parseFloat(getComputedStyle(hero).getPropertyValue('--mask-size')) > 0)) return [37, 59, 80];
        return sampleImage(hero.querySelector('img'), x, y) || [37, 59, 80];
      }
      if (el instanceof HTMLImageElement && !el.closest('.motion-section')) {
        const p = sampleImage(el, x, y); if (p) return p;
      }
      const section = el.closest('.motion-section');
      if (section) {
        // Some case-study layers deliberately have pointer-events:none.
        // Read visible image layers front-to-back, continuing through transparent pixels.
        for (const img of [...section.querySelectorAll('img')].reverse()) {
          const parent = img.closest('.motion-layer');
          if (parent && (+getComputedStyle(parent).opacity < .55 || getComputedStyle(parent).visibility !== 'visible')) continue;
          const p = sampleImage(img, x, y); if (p) return p;
        }
      }
      if (el.matches('.book-spine,.shelf-spine,.shelf-book')) return cssColor(style.getPropertyValue('--cover').trim()) || ink;
      if (el.matches('.book-face') && el.closest('.book.opened')) return cssColor(style.backgroundColor) || cssColor(style.getPropertyValue('--page').trim()) || ink;
      const background = cssColor(style.backgroundColor);
      if (background) return background;
    }
    return paper;
  }
  let pos = null, frame = 0;
  function update() {
    frame = 0;
    if (!pos || !dot.classList.contains('on')) return;
    const c = surfaceAt(pos[0], pos[1]);
    dot.classList.toggle('cursor-light', luminance(c) < threshold);
  }
  function schedule() { if (pos && !frame) frame = requestAnimationFrame(update); }
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    pos = [e.clientX, e.clientY]; schedule();
  }, { passive: true });
  window.addEventListener('scroll', schedule, { passive: true, capture: true });
  document.addEventListener('pointerleave', () => { pos = null; });
  window.addEventListener('blur', () => { pos = null; });
  // Re-evaluate after animated chapter and reveal transitions even with a stationary pointer.
  document.addEventListener('transitionend', schedule, true);
  document.addEventListener('animationend', schedule, true);
  document.addEventListener('pointerup', schedule, true);
})();
