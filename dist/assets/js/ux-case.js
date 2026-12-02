(() => {
  const section = document.getElementById('case-ux');
  if (!section?.classList.contains('ux-case-native')) return;
  section.querySelectorAll('[data-ux-detail]').forEach(button => {
    button.addEventListener('click', () => {
      detailImage.src = button.dataset.uxDetail;
      detailImage.alt = button.querySelector('img')?.alt || button.querySelector('svg title')?.textContent || '';
      modalMode('detail', detailImage.alt);
    });
  });
})();
(() => {
  const art = document.querySelector('#case-ux .ux-hero-art');
  if (!art) return;
  const sync = () => {
    const width = art.clientWidth;
    if (width > 0) art.style.setProperty('--art-scale', (width / 1007).toString());
  };
  if ('ResizeObserver' in window) new ResizeObserver(sync).observe(art);
  window.addEventListener('resize', sync, {passive:true});
  sync();
})();
