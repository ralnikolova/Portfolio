const storageKey = 'portfolio-goatcounter-read-key';
const form = document.querySelector('#unlock');
const input = document.querySelector('#key');
const remember = document.querySelector('#remember');
const status = document.querySelector('#status');
const report = document.querySelector('#report');
const total = document.querySelector('#total');
const refresh = document.querySelector('#refresh');
const period = document.querySelector('#period');
const timeline = document.querySelector('#timeline');
const breakdowns = document.querySelector('#breakdowns');
const dayFormat = new Intl.DateTimeFormat('bg-BG', { dateStyle: 'medium', timeZone: 'UTC' });
const numberFormat = new Intl.NumberFormat('bg-BG');
const categories = [
  ['hits', 'Страници'],
  ['toprefs', 'Откъде идват посетителите'],
  ['browsers', 'Браузъри'],
  ['systems', 'Операционни системи'],
  ['locations', 'Държави и региони'],
  ['languages', 'Езици'],
  ['sizes', 'Размери на екрана'],
  ['campaigns', 'Кампании'],
];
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

async function fetchStats(path, query, signal) {
  const url = new URL('https://ralitsageroeva.goatcounter.com/api/v0/stats/' + path);
  url.search = query;
  const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    credentials: 'omit',
    redirect: 'error',
    signal,
  });
  if (!response.ok) {
    throw Object.assign(new Error('GoatCounter request failed'), { status: response.status });
  }
  return response.json();
}

function showTable(container, heading, rows) {
  if (!rows.length) {
    container.textContent = 'Няма данни за този период.';
    return;
  }
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  for (const label of [heading, 'Посещения']) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = label;
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [label, count] of rows) {
    const row = body.insertRow();
    row.insertCell().textContent = label;
    row.insertCell().textContent = numberFormat.format(count);
  }
  container.replaceChildren(table);
}

function showTimeline(days) {
  const rows = [];
  for (const day of [...days].reverse()) {
    if (!day.daily) continue;
    const date = dayFormat.format(new Date(day.day + 'T00:00:00Z'));
    rows.push([date + ' · общо', day.daily]);
    for (let hour = day.hourly.length - 1; hour >= 0; hour--) {
      if (!day.hourly[hour]) continue;
      rows.push([date + ' · ' + String(hour).padStart(2, '0') + ':00', day.hourly[hour]]);
    }
  }
  showTable(timeline, 'Дата и час', rows);
}

function showBreakdowns(query, signal) {
  breakdowns.replaceChildren();
  for (const [path, title] of categories) {
    const section = document.createElement('details');
    const heading = document.createElement('summary');
    const content = document.createElement('div');
    heading.textContent = title;
    section.append(heading, content);
    breakdowns.append(section);

    section.addEventListener('toggle', async () => {
      if (!section.open || content.hasChildNodes() || signal.aborted) return;
      content.textContent = 'Зареждане…';
      try {
        const params = new URLSearchParams(query);
        params.set('limit', '100');
        const data = await fetchStats(path, params, signal);
        if (signal.aborted) return;
        const rows = path === 'hits'
          ? (data.hits ?? []).filter(row => !row.event).map(row => [row.path, row.count])
          : (data.stats ?? []).map(row => [row.name || 'Неизвестно', row.count]);
        showTable(content, title, rows);
        if (data.more) {
          const note = document.createElement('p');
          note.textContent = 'За останалите резултати отвори таблото в GoatCounter.';
          content.append(note);
        }
      } catch {
        if (signal.aborted) return;
        const retry = document.createElement('p');
        retry.textContent = 'Разбивката не се зареди. Затвори я и я отвори отново.';
        content.replaceChildren(retry);
        section.addEventListener('toggle', () => {
          if (!section.open) content.replaceChildren();
        }, { once: true });
      }
    });
  }
}

async function loadStats(saveKey) {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  status.textContent = 'Зареждане…';
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - Number(period.value) + 1);
  const query = new URLSearchParams({ start: start.toISOString() });

  try {
    const data = await fetchStats('total', query, controller.signal);
    if (!Number.isInteger(data.total) || data.total < 0) throw new Error();
    if (controller.signal.aborted) return;

    showTimeline(data.stats ?? []);
    showBreakdowns(query, controller.signal);
    if (saveKey) {
      try {
        localStorage.setItem(storageKey, key);
      } catch {
        remember.disabled = true;
      }
    }
    input.value = '';
    total.value = numberFormat.format(data.total - (data.total_events ?? 0));
    form.hidden = true;
    report.hidden = false;
    status.textContent = remember.disabled && saveKey ? 'Браузърът не успя да запази ключа.' : '';
  } catch (error) {
    if (controller.signal.aborted) return;
    if (error.status === 401 || error.status === 403) {
      forgetKey();
      status.textContent = 'Провери дали ключът е валиден и има право „Read statistics“.';
      return;
    }
    status.textContent = 'Статистиката не се зареди. Опитай отново.';
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  key = input.value.trim();
  if (key) loadStats(remember.checked);
});
refresh.addEventListener('click', () => loadStats(false));
period.addEventListener('change', () => loadStats(false));
document.querySelector('#logout').addEventListener('click', forgetKey);
if (key) {
  remember.checked = true;
  loadStats(false);
}
