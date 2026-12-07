(() => {
  const local = ['127.0.0.1', 'localhost'].includes(location.hostname) && location.port === '8787';
  const endpoint = document.querySelector('meta[name="portfolio-analytics"]')?.content || (local ? '/events' : '');

  const hash = location.hash;
  const params = new URLSearchParams(location.search);
  const preference = 'portfolio-analytics-preference';
  try {
    if (params.get('analytics') === 'exclude') {
      localStorage.setItem(preference, 'owner');
      params.delete('analytics');
      history.replaceState(history.state, '', location.pathname + (params.size ? '?' + params : '') + hash);
      return;
    }
    if (localStorage.getItem(preference) === 'owner') return;
  } catch {
    // When storage is unavailable, the owner's exclusion cannot be checked.
    return;
  }

  if (!endpoint) return;

  const navigation = performance.getEntriesByType('navigation')[0];
  if (['reload', 'back_forward'].includes(navigation?.type)) return;
  if (document.referrer && new URL(document.referrer).origin === location.origin) return;

  function recordOpening() {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', recordOpening);
    fetch(endpoint, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' })
      .catch(() => {});
  }

  if (document.hidden) document.addEventListener('visibilitychange', recordOpening);
  else recordOpening();
})();
