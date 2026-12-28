{
const ROOT = window.ADMIN_ROOT || document, $ = s => ROOT.querySelector(s), $$ = s => [...ROOT.querySelectorAll(s)];
let page = window.ADMIN_ROOT ? 'pipeline' : location.hash.slice(1);
const STAGES = [['new', 'New'], ['contacted', 'Contacted'], ['qualified', 'Qualified'], ['shortlist', 'Shortlist sent'], ['won', 'Won'], ['lost', 'Lost']], NAME = Object.fromEntries(STAGES);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const say = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 2600); };
const ago = d => { const n = Math.floor((Date.now() - new Date(d)) / 864e5); return n < 1 ? 'Today' : n === 1 ? 'Yesterday' : n + ' days ago'; };
const when = d => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
let leads = [], subs = 0, dragged;

/* the live site talks to Flask; the preview supplies window.ADMIN_API instead */
const api = window.ADMIN_API || (async (path, method = 'GET', data) => {
  const r = await fetch('/api/admin/' + path, { method, credentials: 'same-origin', headers: { 'X-Requested-With': 'admin', ...(data && { 'Content-Type': 'application/json' }) }, body: data && JSON.stringify(data) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'The server did not answer. Try again.'), { status: r.status }); return j;
});
const signin = () => { $('#app').hidden = true; $('#signin').hidden = false; $('#u').focus(); };
async function load() {
  try { const d = await api('leads'); leads = d.leads; subs = d.subscribers; $('#who').textContent = 'Signed in as ' + d.user; $('#signin').hidden = true; $('#app').hidden = false; draw(); }
  catch (e) { if (e.status === 401) signin(); else { $('#signin').hidden = false; $('.err').textContent = e.message; } }
}
$('#login').onsubmit = async e => { e.preventDefault(); $('.err').textContent = ''; const b = $('#login .btn'); b.disabled = true;
  try { await api('login', 'POST', { username: $('#u').value, password: $('#p').value }); $('#p').value = ''; await load(); } catch (x) { $('.err').textContent = x.message; $('#p').value = ''; $('#p').focus(); } b.disabled = false; };
$('#out').onclick = async () => { await api('logout', 'POST').catch(() => {}); leads = []; signin(); };

const shown = () => { const q = $('#find').value.trim().toLowerCase(), d = +$('#when').value; return leads.filter(l => (!d || Date.now() - new Date(l.created_at) < d * 864e5) && (!q || [l.name, l.company, l.role, l.email, l.sector, l.need].join(' ').toLowerCase().includes(q))); };
const card = l => `<button class="lead" draggable="true" data-id="${l.id}"><b>${esc(l.company)}</b><span>${esc(l.name)}, ${esc(l.country)}</span><em>${esc(l.need)}${l.role ? ': ' + esc(l.role) : ''}</em><span>${ago(l.created_at)}</span></button>`;
const count = (list, k) => Object.entries(list.reduce((o, l) => (o[l[k] || 'Not given'] = (o[l[k] || 'Not given'] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]);
const bars = (list, k) => { const c = count(list, k), m = c[0]?.[1] || 1; return c.length ? '<ul class="bars">' + c.slice(0, 7).map(([n, v]) => `<li><span>${esc(n)}</span><b>${v}</b><i style="--w:${v / m * 100}%"></i></li>`).join('') + '</ul>' : '<p class="empty">No leads in this period.</p>'; };
const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';

const VIEWS = {
  pipeline: ['Pipeline', L => `<div class="board">${STAGES.map(([s, n]) => { const c = L.filter(l => l.status === s); return `<section class="col" data-s="${s}" aria-label="${n}"><h2>${n}<span>${c.length}</span></h2>${c.map(card).join('') || `<p class="empty">${s === 'new' && !leads.length ? 'Each brief sent from the website appears here.' : 'No leads here.'}</p>`}</section>`; }).join('')}</div>`],
  conversion: ['Conversion', L => { const f = STAGES.slice(0, 5).map(([s, n], i) => [s, n, L.filter(l => l.reached >= i).length]), won = L.filter(l => l.status === 'won').length, lost = L.filter(l => l.status === 'lost').length, m = f[0][2] || 1;
    return `<div class="kpis"><div data-s="new"><b>${L.length}</b>Leads received</div><div data-s="qualified"><b>${L.length - won - lost}</b>Still open</div><div data-s="won"><b>${won}</b>Won</div><div class="g"><b>${pct(won, L.length)}</b>Leads that became clients</div></div>
    <div class="panel"><h2>How leads move through each step</h2><ol class="funnel">${f.map(([s, n, v], i) => `<li data-s="${s}"><b>${n}</b><i style="width:${v / m * 100}%">${v}</i><small>${i ? pct(v, f[i - 1][2]) + ' moved on from ' + f[i - 1][1].toLowerCase() : 'Everyone who sent a brief'}</small></li>`).join('')}</ol></div>
    <div class="pair"><div class="panel"><h2>What they need</h2>${bars(L, 'need')}</div><div class="panel"><h2>Sector</h2>${bars(L, 'sector')}</div><div class="panel"><h2>Page before the form</h2>${bars(L, 'source')}</div></div><p class="empty">${subs} people subscribed to insights.</p>`; }],
  list: ['All leads', L => `<div class="panel"><p style="margin-bottom:12px"><button class="quiet" id="csv">Download as a spreadsheet file</button></p><div class="scroll"><table><thead><tr><th>Company</th><th>Contact</th><th>Need</th><th>Sector</th><th>Stage</th><th>Received</th></tr></thead><tbody>${L.map(l => `<tr data-id="${l.id}"><td><button>${esc(l.company)}</button></td><td>${esc(l.name)}</td><td>${esc(l.need)}</td><td>${esc(l.sector)}</td><td><span class="tag" data-s="${l.status}">${NAME[l.status]}</span></td><td>${ago(l.created_at)}</td></tr>`).join('')}</tbody></table></div>${L.length ? '' : '<p class="empty">No leads match.</p>'}</div>`]
};
function draw() {
  const k = VIEWS[page] ? page : 'pipeline'; $('#title').textContent = VIEWS[k][0]; const x = $('.board')?.scrollLeft; $('#view').innerHTML = VIEWS[k][1](shown()); if (x) $('.board') && ($('.board').scrollLeft = x);
  $$('aside nav a').forEach(a => a.getAttribute('href') === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
if (window.ADMIN_ROOT) $('aside').addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); e.stopPropagation(); page = a.getAttribute('href').slice(1); draw(); } });
else addEventListener('hashchange', () => { page = location.hash.slice(1); draw(); }); $('#find').oninput = draw; $('#when').onchange = draw;

async function move(id, status) { const l = leads.find(x => x.id === id); if (!l || l.status === status) return; try { Object.assign(l, await api('leads/' + id, 'PATCH', { status })); draw(); say(`${l.company} moved to ${NAME[status].toLowerCase()}`); } catch (e) { e.status === 401 ? signin() : say(e.message); } }
const view = $('#view');
view.addEventListener('dragstart', e => { const c = e.target.closest('.lead'); if (c) { dragged = +c.dataset.id; e.dataTransfer.setData('text/plain', c.dataset.id); e.dataTransfer.effectAllowed = 'move'; } });
view.addEventListener('dragover', e => { const c = e.target.closest('.col'); $$('.col').forEach(x => x.classList.toggle('over', x === c)); if (c) e.preventDefault(); });
view.addEventListener('drop', e => { const c = e.target.closest('.col'); if (c) { e.preventDefault(); move(dragged, c.dataset.s); } }); view.addEventListener('dragend', () => $$('.col').forEach(x => x.classList.remove('over')));
view.onclick = e => { if (e.target.id === 'csv') { window.ADMIN_CSV ? window.ADMIN_CSV(leads).then(say, () => say('The file was not saved.')) : location.href = '/api/admin/leads.csv'; return; } const c = e.target.closest('[data-id]'); if (c) open(+c.dataset.id); };

const dlg = $('#lead');
async function open(id) {
  const l = leads.find(x => x.id === id); if (!l) return; const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : '';
  dlg.innerHTML = `<div class="sheet"><div class="top"><div><h2 id="l-name">${esc(l.company)}</h2><p>${esc(l.name)}, ${esc(l.country)}</p></div><button class="quiet" id="x">Close</button></div>
    <div class="steps" role="group" aria-label="Stage">${STAGES.map(([s, n]) => `<button data-s="${s}" aria-pressed="${s === l.status}">${n}</button>`).join('')}</div>
    <dl>${row('Email', `<a href="mailto:${esc(encodeURIComponent(l.email).replace('%40', '@'))}">${esc(l.email)}</a>`)}${row('Need', esc(l.need))}${row('Sector', esc(l.sector))}${row('Role', esc(l.role))}${row('Location', esc(l.location))}${row('Message', esc(l.message))}${row('Came from', esc(l.source))}${row('Received', when(l.created_at))}</dl>
    <form><label for="n">Add a note</label><textarea id="n" required></textarea><button class="btn">Save note</button></form><h3 style="margin-bottom:12px">History</h3><ol class="log"></ol><button class="quiet del">Delete this lead</button></div>`;
  if (!dlg.open) dlg.showModal(); const log = dlg.querySelector('.log');
  try { const ev = await api(`leads/${id}/events`); log.innerHTML = ev.map(v => `<li><p>${v.kind === 'moved' ? 'Moved from ' + v.detail.split(' > ').map(s => NAME[s]?.toLowerCase() || '').join(' to ') : esc(v.detail)}</p><small>${when(v.created_at)}${v.by_user ? ', ' + esc(v.by_user) : ''}</small></li>`).join(''); } catch (e) { log.textContent = e.message; }
  dlg.querySelector('#x').onclick = () => dlg.close(); dlg.querySelector('.steps').onclick = async e => { const s = e.target.dataset.s; if (s) { await move(id, s); open(id); } };
  dlg.querySelector('form').onsubmit = async e => { e.preventDefault(); const t = dlg.querySelector('#n').value.trim(); if (!t) return; try { await api('leads/' + id, 'PATCH', { note: t }); say('Note saved'); open(id); } catch (x) { say(x.message); } };
  const del = dlg.querySelector('.del'); del.onclick = async () => { if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = 'Press again to delete for good'; return; } try { await api('leads/' + id, 'DELETE'); leads = leads.filter(x => x.id !== id); dlg.close(); draw(); say('Lead deleted'); } catch (x) { say(x.message); } };
}
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
const L = 'M636 220L542 351 555 375 558 407 542 437 565 448 636 353V591H721V220zM304 220V591H386V354L456 448 482 437 465 402 482 351 390 220z', G = 'M512 356a32 38 0 1 0 1 0zM495 433V443L461 461Q444 470 442 495L436 541 443 591H464L460 545 467 512 474 545V591H550V555L557 512 564 545 560 591H580L588 541 583 505Q582 470 565 462L529 444V433zM512 140Q500 210 433 220 500 230 512 300 524 230 591 220 524 210 512 140z';
$$('.mark').forEach((m, i) => m.innerHTML = `<path fill="${i ? '#fff' : 'currentColor'}" d="${L}"/><path fill="#fdb419" d="${G}"/>`);
load(); window.ADMIN_RELOAD = () => { if (!$('#app').hidden && !dlg.open && !$('.over')) load(); };
setInterval(() => { if (!window.ADMIN_API && !document.hidden) window.ADMIN_RELOAD(); }, 30000);
}
