const storageKey = 'portfolio-goatcounter-read-key';
const form = document.querySelector('#unlock');
const input = document.querySelector('#key');
const remember = document.querySelector('#remember');
const status = document.querySelector('#status');
const report = document.querySelector('#report');
const total = document.querySelector('#total');
const refresh = document.querySelector('#refresh');
let key = '';
let request;

try {
  key = localStorage.getItem(storageKey) || '';
} catch {
  remember.disabled = true;
}

function forgetKey() {
  request?.abort();
  key = '';
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // The browser may have disabled storage.
  }
  form.hidden = false;
  report.hidden = true;
  status.textContent = '';
  input.value = '';
}

async function loadStats(saveKey) {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  status.textContent = 'Зареждане…';
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const url = new URL('https://ralitsageroeva.goatcounter.com/api/v0/stats/total');
  url.searchParams.set('start', midnight.toISOString());

  try {
    const response = await fetch(url, {
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      credentials: 'omit',
      redirect: 'error',
      signal: controller.signal,
    });
    if (controller.signal.aborted) return;
    if (response.status === 401 || response.status === 403) {
      forgetKey();
      status.textContent = 'Провери дали ключът е валиден и има право „Read statistics“.';
      return;
    }
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (!Number.isInteger(data.total) || data.total < 0) throw new Error();
    if (controller.signal.aborted) return;

    if (saveKey) {
      try {
        localStorage.setItem(storageKey, key);
      } catch {
        remember.disabled = true;
      }
    }
    input.value = '';
    total.value = String(data.total);
    form.hidden = true;
    report.hidden = false;
    status.textContent = remember.disabled && saveKey ? 'Браузърът не успя да запази ключа.' : '';
  } catch {
    if (!controller.signal.aborted) status.textContent = 'Статистиката не се зареди. Опитай отново.';
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  key = input.value.trim();
  if (key) loadStats(remember.checked);
});
refresh.addEventListener('click', () => loadStats(false));
document.querySelector('#logout').addEventListener('click', forgetKey);
if (key) {
  remember.checked = true;
  loadStats(false);
}
