import { cases, evidenceFor } from './cases.mjs';
import { matchParts } from './match.mjs';
import { chart, labTrends, layout } from './trends.mjs';

const tabs = [
  ['overview', '◫', 'Case overview'], ['labs', '≋', 'Investigations'], ['reports', '▤', 'Radiology reports'],
  ['review', '◈', 'Case discussion'], ['medications', '✚', 'Medication draft'], ['learning', '◇', 'Learning journal'],
];
const storageKey = 'wardfolio-lab.v1';
const navigation = document.querySelector('#navigation');
const caseList = document.querySelector('#cases');
const caseHeader = document.querySelector('#case-header');
const panel = document.querySelector('#panel');
const shortDates = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const dates = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
let current = cases[0];
let tab = 'overview';
let modelConfigured = false;
let modelLabel = '';
let requestVersion = 0;
let storageAvailable = true;
let saved = {};

try {
  saved = JSON.parse(localStorage.getItem(storageKey)) ?? {};
  if (typeof saved !== 'object' || Array.isArray(saved)) saved = {};
} catch {
  storageAvailable = false;
}

function h(value = '') {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function date(value) {
  return dates.format(new Date(`${value}T00:00:00Z`));
}

function state() {
  return saved[current.id] ??= { tasks: {}, medication: null, journal: null };
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  return storageAvailable ? 'Saved in this browser.' : 'Saved for this session. Browser storage is unavailable.';
}

function button(label, target, className = 'button') {
  return `<button class="${className}" type="button" data-tab="${target}">${label}</button>`;
}

// Marks the words an excerpt shares with the question. The excerpt itself is never changed.
function highlight(text, question) {
  return matchParts(text, question).map(part => (part.match ? `<mark>${h(part.text)}</mark>` : h(part.text))).join('');
}

function evidenceCard(item, question = '') {
  return `<article class="evidence"><div class="evidence-meta"><span class="source-id">${h(item.id)}</span><span>${highlight(item.source, question)}</span><time datetime="${h(item.date)}">${date(item.date)}</time></div>
    ${item.type === 'report' ? `<h3 class="evidence-title">${highlight(item.label, question)}</h3>` : ''}<p>${highlight(item.text, question)}</p></article>`;
}

function overview() {
  const openTasks = current.tasks.filter((task, index) => !state().tasks[index]).length;
  const latest = current.labs.filter(lab => lab.date === current.date);
  const flagged = latest.filter(lab => lab.flag !== 'In range').length;
  return `
    <section class="metrics" aria-label="Case at a glance">
      <button type="button" class="metric" data-tab="labs"><span>Latest lab results</span><strong>${latest.length}</strong><small>${flagged} flagged by the report</small></button>
      <button type="button" class="metric" data-tab="reports"><span>Radiology reports</span><strong>${current.reports.length}</strong><small>Compare report impressions</small></button>
      <div class="metric"><span>Pending follow-up</span><strong>${openTasks}</strong><small>${openTasks ? 'Items to review' : 'All sample tasks reviewed'}</small></div>
    </section>
    <div class="overview-grid">
      <section class="card">
        <div class="section-heading"><div><h2>Case timeline</h2><p>Investigations and notes by date.</p></div></div>
        ${[...new Set(evidenceFor(current).map(item => item.date))].sort().reverse().map(day => {
          const items = evidenceFor(current).filter(item => item.date === day);
          return `<div class="timeline-row"><time datetime="${day}">${date(day)}</time><div>${items.some(item => item.type === 'note') ? `<p>${h(current.note)}</p>` : ''}<span>${items.filter(item => item.type === 'lab').length} lab results · ${items.filter(item => item.type === 'report').length} radiology report</span></div></div>`;
        }).join('')}
      </section>
      <section class="card">
        <div class="section-heading"><div><h2>Follow-up list</h2><p>Record what you reviewed.</p></div></div>
        <div class="tasks">${current.tasks.map((task, index) => `<label><input type="checkbox" data-task="${index}" ${state().tasks[index] ? 'checked' : ''}><span>${h(task)}</span></label>`).join('')}</div>
        <p class="feedback" id="task-feedback" role="status"></p>
      </section>
    </div>`;
}

function marker(point) {
  // Flagged results are diamonds as well as amber, so the flag never depends on colour alone.
  return point.flag === 'In range'
    ? `<circle class="point in-range" cx="${point.x}" cy="${point.y}" r="4.5"/>`
    : `<path class="point abnormal" d="M${point.x} ${point.y - 6}l6 6l-6 6l-6 -6z"/>`;
}

function trendCard(trend) {
  const { ticks, points, strips, band } = layout(trend);
  const right = chart.width - chart.right;
  const bottom = chart.height - chart.bottom;
  const { direction, amount, since } = trend.change;
  const last = points.at(-1);
  return `<article class="trend" data-analyte="${h(trend.name)}">
    <h3>${h(trend.name)} <span>${h(trend.unit)}</span></h3>
    <p class="trend-latest"><strong>${h(last.text)}</strong> ${direction === 'unchanged' ? 'Unchanged' : `${direction === 'up' ? 'Up' : 'Down'} ${amount}`} since ${date(since)}</p>
    <div class="plot"><svg viewBox="0 0 ${chart.width} ${chart.height}" role="group" aria-label="${h(trend.name)} trend, ${points.length} results">
      ${band ? `<rect class="band" x="${chart.left}" y="${band.y}" width="${right - chart.left}" height="${band.height}"/>` : ''}
      ${ticks.map(tick => `<line class="grid" x1="${chart.left}" x2="${right}" y1="${tick.y}" y2="${tick.y}"/><text class="tick" x="${chart.left - 7}" y="${tick.y + 4}" text-anchor="end">${tick.text}</text>`).join('')}
      <polyline class="trend-line" points="${points.map(point => `${point.x},${point.y}`).join(' ')}"/>
      ${points.map(marker).join('')}
      <text class="value" x="${last.x + 10}" y="${last.y + 4}">${h(last.text)}</text>
      <text class="tick" x="${points[0].x}" y="${chart.height - 7}">${shortDates.format(new Date(points[0].date))}</text>
      <text class="tick" x="${last.x}" y="${chart.height - 7}" text-anchor="end">${shortDates.format(new Date(last.date))}</text>
      ${points.map((point, index) => `<g class="hit" tabindex="0" role="button" data-source="${point.id}" data-x="${point.x}" data-y="${point.y}" data-value="${h(`${point.text} ${trend.unit}`)}" data-detail="${h(`${date(point.date)} · ${point.flag}`)}" aria-label="${h(`${date(point.date)}: ${point.text} ${trend.unit}, ${point.flag}. Open source`)}"><line class="crosshair" x1="${point.x}" x2="${point.x}" y1="${chart.top}" y2="${bottom}"/><rect x="${strips[index].x}" y="0" width="${strips[index].width}" height="${chart.height}"/></g>`).join('')}
    </svg><div class="tip" aria-hidden="true" hidden><strong></strong><span></span></div></div>
    <p class="trend-range">${trend.rangeText ? `Reported range ${h(trend.rangeText)} ${h(trend.unit)}` : 'Reported range differs between results. See the table.'}</p>
  </article>`;
}

function showTip(hit) {
  const plot = hit.closest('.plot');
  const tip = plot.querySelector('.tip');
  tip.querySelector('strong').textContent = hit.dataset.value;
  tip.querySelector('span').textContent = hit.dataset.detail;
  tip.hidden = false;
  const scale = plot.clientWidth / chart.width;
  const x = hit.dataset.x * scale;
  tip.style.left = `${Math.max(0, Math.min(plot.clientWidth - tip.offsetWidth, x - tip.offsetWidth / 2))}px`;
  tip.style.top = `${hit.dataset.y * scale - tip.offsetHeight - 12}px`;
}

function hideTip(hit) {
  hit.closest('.plot').querySelector('.tip').hidden = true;
}

function labs() {
  const trends = labTrends(current.labs);
  const names = [...new Set(current.labs.map(lab => lab.name))];
  return `<section class="card">${heading('Investigations', 'Compare results with the original units and reported reference ranges.')}
    <label class="filter">Analyte <select id="lab-filter"><option value="">All analytes</option>${names.map(name => `<option>${h(name)}</option>`).join('')}</select></label>
    ${trends.length ? `<ul class="chart-key" aria-label="Chart key"><li><svg viewBox="0 0 14 14" aria-hidden="true"><circle class="point in-range" cx="7" cy="7" r="4.5"/></svg>In range</li><li><svg viewBox="0 0 14 14" aria-hidden="true"><path class="point abnormal" d="M7 1l6 6l-6 6l-6 -6z"/></svg>Flagged by the report</li><li><svg viewBox="0 0 14 14" aria-hidden="true"><rect class="band" width="14" height="14"/></svg>Reported reference range</li></ul>
    <div class="trends">${trends.map(trendCard).join('')}</div>` : ''}
    <div class="table-wrap"><table><thead><tr><th scope="col">Analyte</th><th scope="col">Collection</th><th scope="col">Result</th><th scope="col">Reference range</th><th scope="col">Report flag</th><th scope="col">Source</th></tr></thead>
    <tbody>${current.labs.map((lab, index) => `<tr data-analyte="${h(lab.name)}"><th scope="row">${h(lab.name)}</th><td>${date(lab.date)}</td><td>${h(lab.value)} ${h(lab.unit)}</td><td>${h(lab.range)} ${h(lab.unit)}</td><td><span class="flag ${lab.flag === 'In range' ? 'in-range' : 'abnormal'}">${h(lab.flag)}</span></td><td><button class="text-button" type="button" data-source="L${index + 1}">Open ${h(lab.source)}</button></td></tr>`).join('')}</tbody></table></div>
    <dialog id="lab-source"><div id="lab-evidence"></div><form method="dialog"><button class="button">Close source</button></form></dialog>
  </section>`;
}

function heading(title, description) {
  return `<div class="section-heading"><div><h2>${title}</h2><p>${description}</p></div></div>`;
}

function reports() {
  return `<section class="card">${heading('Radiology reports', 'Compare the original impressions and follow-up wording.')}
    <div class="compare">${evidenceFor(current).filter(item => item.type === 'report').map(item => evidenceCard(item)).join('')}</div>
  </section>`;
}

function discussion() {
  const prompts = ['Compare the radiology reports', 'Show the lab trends', 'What follow-up is recorded?'];
  return `<section class="card narrow">${heading('Case discussion', 'Find source passages in this fictional record.')}
    <p class="mode"><span class="status-dot" aria-hidden="true"></span><span id="review-mode">${modelConfigured ? `${h(modelLabel)} configured` : 'Demo source search'}</span></p>
    <form id="review-form"><label for="question">Ask about the case</label><textarea id="question" name="question" maxlength="500" required rows="3" placeholder="What changed between the two reports?"></textarea>
    <div class="suggestions">${prompts.map(prompt => `<button type="button" data-prompt="${h(prompt)}">${h(prompt)}</button>`).join('')}</div>
    <button class="button primary" type="submit">Find evidence</button></form>
    <div id="review-results" aria-live="polite"></div>
  </section>`;
}

function medication() {
  const draft = state().medication ?? {};
  return `<section class="card narrow">${heading('Medication draft', 'Practice documenting a clinician-entered regimen. Sample draft only.')}
    <form id="medication-form"><div class="form-grid">
    ${[['medicine', 'Medication'], ['dose', 'Dose and unit'], ['route', 'Route'], ['frequency', 'Frequency'], ['duration', 'Duration']].map(([key, label]) =>
      `<label>${label}<input name="${key}" value="${h(draft[key])}" maxlength="100"${key === 'duration' ? '' : ' required'}></label>`).join('')}
    </div><button class="button primary" type="submit">Save draft</button></form>
    <div id="medication-status" role="status">${draft.medicine ? `<div class="saved"><strong>Saved draft</strong><p>${h([draft.medicine, draft.dose, draft.route, draft.frequency, draft.duration].filter(Boolean).join(' · '))}</p></div>` : ''}</div>
  </section>`;
}

function learning() {
  const entry = state().journal ?? {};
  return `<section class="card narrow">${heading('Learning journal', 'Record a fictional outcome and one takeaway tied to the case.')}
    <form id=\"learning-form\"><label for=\"outcome\">Practice outcome</label><textarea name=\"outcome\" id=\"outcome\" required maxlength=\"1000\" rows=\"3\">${h(entry.outcome)}</textarea>
    <label for=\"takeaway\">Learning point</label><textarea name=\"takeaway\" id=\"takeaway\" required maxlength=\"1000\" rows=\"3\">${h(entry.takeaway)}</textarea>
    <button class=\"button primary\" type=\"submit\">Save learning entry</button></form>
    <p class=\"feedback\" role=\"status\" id=\"journal-feedback\">${entry.outcome ? 'Saved learning entry for this case.' : ''}</p>
  </section>`;
}

const views = { overview, labs, reports, review: discussion, medications: medication, learning };

function render() {
  navigation.innerHTML = tabs.map(([id, icon, label]) =>
    `<button type=\"button\" data-tab=\"${id}\" ${tab === id ? 'aria-current=\"page\"' : ''}><span aria-hidden=\"true\">${icon}</span>${label}</button>`).join('');
  caseList.innerHTML = cases.map(item =>
    `<button type=\"button\" data-case=\"${item.id}\" aria-pressed=\"${item === current}\"><span>${item.id}</span>${h(item.title)}</button>`).join('');
  caseHeader.innerHTML = `<div><p class=\"case-id\">${current.id} <span>·</span> Sample case</p><h1>${h(current.title)}</h1>
    <p class=\"meta\">${h(current.age)} <span>·</span> ${h(current.setting)} <span>·</span> ${date(current.date)}</p></div>
    ${tab === 'review' ? '' : button('Discuss case <span aria-hidden=\"true\">↗</span>', 'review', 'button primary')}`;
  panel.innerHTML = views[tab]();
}

document.addEventListener('click', event => {
  const control = event.target.closest('button, .hit');
  if (!control) return;
  if (control.dataset.tab) {
    tab = control.dataset.tab;
    requestVersion++;
    render();
    navigation.querySelector(`[data-tab=\"${tab}\"]`)?.focus();
  } else if (control.dataset.case) {
    current = cases.find(item => item.id === control.dataset.case);
    tab = 'overview';
    requestVersion++;
    render();
    caseList.querySelector(`[data-case=\"${current.id}\"]`)?.focus();
  } else if (control.dataset.prompt) {
    const question = document.querySelector('#question');
    question.value = control.dataset.prompt;
    question.focus();
  } else if (control.dataset.source) {
    const item = evidenceFor(current).find(source => source.id === control.dataset.source);
    document.querySelector('#lab-evidence').innerHTML = evidenceCard(item);
    document.querySelector('#lab-source').showModal();
  }
});

for (const [name, react] of [['pointerover', showTip], ['focusin', showTip], ['pointerout', hideTip], ['focusout', hideTip]]) {
  panel.addEventListener(name, event => {
    const hit = event.target.closest('.hit');
    if (hit) react(hit);
  });
}

panel.addEventListener('keydown', event => {
  if (!event.target.matches('.hit') || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  event.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
});

panel.addEventListener('change', event => {
  if (event.target.id === 'lab-filter') {
    panel.querySelectorAll('[data-analyte]').forEach(row => {
      row.hidden = Boolean(event.target.value && row.dataset.analyte !== event.target.value);
    });
  }
  if (event.target.dataset.task !== undefined) {
    state().tasks[event.target.dataset.task] = event.target.checked;
    const notice = persist();
    const changedTask = event.target.dataset.task;
    panel.innerHTML = overview();
    panel.querySelector(`[data-task=\"${changedTask}\"]`)?.focus();
    document.querySelector('#task-feedback').textContent = notice;
  }
});

panel.addEventListener('submit', async event => {
  const form = event.target;
  if (!['medication-form', 'learning-form', 'review-form'].includes(form.id)) return;
  event.preventDefault();
  const values = Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, value.trim()]));
  for (const input of form.querySelectorAll('[required]')) {
    if (!values[input.name]) {
      input.value = '';
      input.reportValidity();
      return;
    }
  }
  if (form.id === 'medication-form') {
    state().medication = values;
    const notice = persist();
    document.querySelector('#medication-status').innerHTML = `<div class=\"saved\"><strong>${notice}</strong><p>${h(Object.values(values).filter(Boolean).join(' · '))}</p></div>`;
    return;
  }
  if (form.id === 'learning-form') {
    state().journal = values;
    document.querySelector('#journal-feedback').textContent = persist();
    return;
  }
  const version = ++requestVersion;
  const results = document.querySelector('#review-results');
  results.textContent = 'Finding source passages…';
  try {
    const response = await fetch('/api/review', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caseId: current.id, question: values.question }) });
    if (!response.ok) throw new Error('Search failed');
    const result = await response.json();
    if (version !== requestVersion) return;
    const labels = {
      medgemma: 'Sources selected by local MedGemma',
      grok: 'Sources selected by Grok',
      fallback: `${result.provider === 'grok' ? 'Grok' : 'Local MedGemma'} unavailable or returned an invalid citation. Showing demo source search.`,
      demo: 'Demo source search',
    };
    results.innerHTML = `<h3>${labels[result.mode]}</h3><p class="match-note" hidden><mark>Highlighted</mark> words match your question.</p>${result.evidence.length
      ? result.evidence.map(item => evidenceCard(item, values.question)).join('')
      : '<p>No matching source passage. Try an analyte name or ask about the radiology reports.</p>'}`;
    results.querySelector('.match-note').hidden = !results.querySelector('.evidence mark');
  } catch {
    if (version === requestVersion) results.textContent = 'The source search failed. Try again.';
  }
});

render();
fetch('/api/status').then(response => response.json()).then(status => {
  modelConfigured = status.modelConfigured;
  modelLabel = status.label ?? '';
  const mode = document.querySelector('#review-mode');
  if (mode && modelConfigured) mode.textContent = `${modelLabel} configured`;
}).catch(() => {});
