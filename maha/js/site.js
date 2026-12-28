{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = window.MAHA, C = window.Crowd, root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* logo */
const path = ps => ps.map(p => 'M' + p.map(q => q.join(' ')).join('L') + 'z').join('');
$('#mark').innerHTML = `<path fill="currentColor" d="${path(MAHA_LOGO.navy)}"/><path fill="var(--mk,#fdb419)" d="${path(MAHA_LOGO.gold)}"/>`;

/* repeated content */
const SV = Object.keys(D.details).filter(k => D.details[k].kind === 'service'), SE = Object.keys(D.details).filter(k => D.details[k].kind === 'sector');
const film = (n, label, cls = '') => `<video class="mv ${cls}" data-film="${n}" poster="film/${n}.jpg" muted loop playsinline preload="none" aria-label="${label}"></video>`;
const services = D.services.map((s, i) => `<details name="svc" data-g="${i}"><summary><b>${s.name}</b><span>${s.line}</span><i></i></summary><dl><div><dt>What it includes</dt><dd>${s.inc}</dd></div><div><dt>You send</dt><dd>${s.send}</dd></div><div><dt>You get</dt><dd>${s.get}</dd></div><p class="go"><a class="btn" href="#${SV[i]}">Open the full page</a></p></dl></details>`).join('');
$$('[data-render=services]').forEach((e, k) => e.innerHTML = services.replaceAll('name="svc"', `name="svc${k}"`));
const who = '<svg viewBox="434 352 156 242"><path fill="currentColor" d="' + path([MAHA_LOGO.gold[0]]) + '"/></svg>';
const samples = `<div class="samples"><div><h2 class="big">Judge the work before you buy it</h2><p class="lead">Ask for a sample in your own sector and see how a shortlist, a talent map or a market report would reach your desk.</p>
  <div class="picks" aria-label="Choose a sample">${['Shortlist', 'Talent map', 'Market report'].map((n, i) => `<button type="button" data-paper="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
  <p class="acts"><a class="btn" href="#contact" data-need="Sample of your work">Ask for a sample</a></p><p class="fine">Sample layouts with invented details.</p></div>
  <div class="desk"><div class="paper" data-at="0"><h3>Shortlist: supply chain manager</h3><ul>${[['Candidate A', 'Regional role, open to move', 92], ['Candidate B', 'Same sector, larger team', 84], ['Candidate C', 'Strong planning background', 77], ['Candidate D', 'Step up from deputy', 66]].map(r => `<li>${who}<span><b>${r[0]}</b><small>${r[1]}</small></span><span class="meter" style="--v:${r[2]}%"></span></li>`).join('')}</ul><p class="sm">Bar shows match to the brief.</p></div>
  <div class="paper" data-at="1"><h3>Talent map: process engineers</h3><svg viewBox="0 0 320 290" width="100%" font-size="13" font-weight="600" fill="#10213f"><g stroke="#d5dbe6" stroke-width="2"><path d="M160 140L70 66M160 140L256 78M160 140L78 226M160 140L248 222"/></g><circle cx="160" cy="140" r="40" fill="#fdb419"/><circle cx="70" cy="66" r="34"/><circle cx="256" cy="78" r="46"/><circle cx="78" cy="226" r="28"/><circle cx="248" cy="222" r="36"/><g text-anchor="middle"><text x="160" y="144">Skill pool</text><g fill="#fff"><text x="70" y="70">Rival 1</text><text x="256" y="82">Rival 2</text><text x="78" y="230">Rival 3</text><text x="248" y="226">Rival 4</text></g></g></svg><p class="sm">Larger circles employ more people with the skill.</p></div>
  <div class="paper" data-at="2"><h3>Market report: product managers</h3><svg viewBox="0 0 320 250" width="100%" font-size="13" font-weight="600" fill="#10213f"><path d="M0 210h320" stroke="#10213f" stroke-width="2"/>${[[70, 'Junior'], [112, 'Mid'], [150, 'Senior'], [186, 'Lead']].map(([h, n], i) => `<rect x="${12 + i * 78}" y="${210 - h}" width="60" height="${h}" fill="${i == 2 ? '#fdb419' : '#10213f'}"/><text x="${42 + i * 78}" y="231" text-anchor="middle">${n}</text>`).join('')}</svg><p class="sm">Relative salary by level, with the briefed level in gold.</p></div></div></div>`;
$$('[data-render=samples]').forEach(e => e.innerHTML = samples);
const icon = ['M8 12h8M5 12a4 4 0 0 1 4-4M19 12a4 4 0 0 1-4 4M9 16a4 4 0 0 1-4-4M15 8a4 4 0 0 1 4 4', 'M8 4h8v4H8zM6 6H5v14h14V6h-1M9 13l2 2 4-4', 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3', 'M4 20l5-1L20 8l-4-4L5 15zM14 6l4 4', 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M5 20c1-4 4-5 7-5s6 1 7 5', 'M4 8h12M13 5l3 3-3 3M20 16H8M11 13l-3 3 3 3'];
$('#terms').innerHTML = D.terms.map((t, i) => `<div data-g="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon[i]}"/></svg><dt>${t[0]}</dt><dd>${t[1]}</dd></div>`).join('');
$('#flow').innerHTML = D.sectors.map((s, i) => `<a class="card" href="#${SE[i]}" data-g="${i}">${film(s.id, s.name)}<div><h3>${s.name}</h3><p>${s.roles}.</p><u>See this sector</u></div></a>`).join('');
$('#sectors').innerHTML = D.sectors.map((s, i) => `<article data-g="${i}"><a href="#${SE[i]}"><figure class="t">${film(s.id, s.name)}</figure><h3>${s.name}</h3></a><p>${s.roles}.</p><a class="link" href="#${SE[i]}">See this sector</a></article>`).join('');
$$('[data-sub]').forEach(b => b.innerHTML = (b.dataset.sub === 'service' ? SV : SE).map(k => `<a href="#${k}" data-g="${D.details[k].i}">${D.details[k].title}</a>`).join(''));
$('#arts').innerHTML = D.articles.map((a, i) => `<button type="button" data-art="${i}">${film(a.film, a.title)}<span><em>${a.topic}</em><h3>${a.title}</h3><p>${a.sum}</p><u>Read article</u></span></button>`).join('');
/* the work itself: stages, example, ways to buy, research, sources */
const K = D.work;
$('#stage-tabs').innerHTML = K.stages.map((x, i) => `<button type="button" role="tab" id="st-${i}" aria-controls="stage-box" data-g="${i % 6}">${x.name}</button>`).join('');
$('#example').innerHTML = K.example.map(([w, t]) => `<li class="${w === 'We' ? 'us' : 'you'}"><b>${w}</b> ${t}</li>`).join('');
$('#buy').innerHTML = K.buy.map(([n, w, r], i) => `<section data-g="${[0, 2, 3][i]}"><h3>${n}</h3><p>${w}</p><dl>${r.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl><a class="btn" href="#contact">Ask for a quote</a></section>`).join('');
$('#orders').innerHTML = K.research.map(([f, n, t, need], i) => `<article data-g="${i}">${film(f, n)}<div><h3>${n}</h3><p>${t}</p><a class="link" href="#contact" data-need="${need}">Ask for this research</a></div></article>`).join('');
$('#sources').innerHTML = K.sources.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
$('#care').innerHTML = K.care.map((x, i) => `<li data-g="${i}"><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('');
$('#labels').innerHTML = D.sectors.map((s, i) => `<span data-g="${i}">${s.short}</span>`).join('');
const radio = (box, name, list) => $(box).innerHTML = list.map((v, i) => `<label for="${name}-${i}"><input type="radio" id="${name}-${i}" name="${name}" value="${v}">${v}</label>`).join('');
radio('#need', 'need', [...D.services.map(s => s.short), 'Sample of your work', 'Something else']);
radio('#sector', 'sector', [...D.sectors.map(s => s.short), 'Other']);

/* split headlines into words for the page entrance */
const split = h => { const t = h.textContent; h.tabIndex = -1; h.innerHTML = t.split(' ').map((w, i) => `<span class="w" style="--i:${i}"><span>${w}</span></span>`).join(' '); };
$$('.page h1').forEach(split);

/* theme */
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
$('#theme').onclick = () => {
  const flip = () => { root.dataset.theme = isDark() ? 'light' : 'dark'; try { localStorage.setItem('maha-theme', root.dataset.theme); } catch (e) {} C && C.theme(); };
  flip();
};
new MutationObserver(() => C && C.theme()).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => C && C.theme());

/* pages */
const names = $$('.page').map(p => p.id.slice(2)), bar = $('.bar');
let now = null, busy;
const menu = on => { bar.classList.toggle('open', on); $('#shade').classList.toggle('on', on); $('#menu').setAttribute('aria-expanded', on); };
$('#menu').onclick = () => menu(!bar.classList.contains('open')); $('#shade').onclick = () => menu(false);
$$('.has>button').forEach(b => b.onclick = () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); $('#menu').focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.has')) $$('.bar:not(.open) .has>button').forEach(b => b.setAttribute('aria-expanded', false)); });
const pid = () => 'p-' + (D.details[now] ? 'detail' : now);
let came = 'home';
function show(name, first) {
  const det = D.details[name]; if (!det && (!names.includes(name) || name === 'detail')) name = 'home';
  menu(false);
  if (name === now) { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); return; }
  if (now && now !== 'contact') came = now; now = name; clearTimeout(busy); hush(); const main = $('#main');
  const swap = () => {
    if (det) detail(name, det);
    $$('.page').forEach(p => { p.hidden = p.id !== pid(); p.classList.remove('in'); });
    const p = $('#' + pid()); scrollTo({ top: 0, behavior: 'instant' }); void p.offsetWidth; p.classList.add('in');
    main.classList.remove('out'); document.title = now === 'home' ? 'Maha AI Talent' : (det ? det.title : p.dataset.title) + ' | Maha AI Talent';
    $$('nav a').forEach(a => a.getAttribute('href') === '#' + now || (det && a.getAttribute('href') === (det.kind === 'service' ? '#services' : '#industries')) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const go = () => det ? C.go('detail', det) : C.go(now);
    if (!first) { C && go(); $('h1', p).focus({ preventScroll: true }); }
    if (now === 'contact') step(at); scroll(); flow();
  };
  if (first || calm) { if (first && name !== 'home') C && (det ? C.go('detail', det) : C.go(name)); swap(); } else { main.classList.add('out'); busy = setTimeout(swap, 330); }
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href').slice(1); if (!names.includes(id) && !D.details[id]) return;
  e.preventDefault(); if (a.classList.contains('skip')) { $('#' + pid() + ' h1').focus(); return; }
  for (const k of ['need', 'sector']) if (a.dataset[k]) { const r = $$(`[name=${k}]`).find(x => x.value === a.dataset[k]); if (r) { r.checked = true; reset(); } }
  if (location.hash !== '#' + id) location.hash = id; else show(id);
});
addEventListener('hashchange', () => show(location.hash.slice(1)));

/* scroll drives the home story, and rests the 3D when it is covered */
const labels = $$('#labels span');
function scroll() {
  if (!C) return; const p = $('#' + pid()), sheet = $('.sheet', p).getBoundingClientRect();
  C.visible = sheet.top > 0; if (!C.visible && C.talking && !voice) C.talking = false;
  if (now === 'home') C.t = Math.max(0, scrollY / $('.scene').offsetHeight);
}
addEventListener('scroll', scroll, { passive: true });
if (C) C.onframe = () => {
  const on = now === 'home' ? Math.max(0, 1 - Math.abs(C.t - 2) * 3.2) : 0;
  labels.forEach((l, k) => { l.style.opacity = on; if (on) { const [x, y] = C.cluster(k); l.style.transform = `translate(${x}px,${y}px) translate(-50%,0)`; } });
};

/* pick a group in the scene */
$$('[data-pick]').forEach(box => {
  const list = D[box.dataset.pick]; box.innerHTML = list.map((s, i) => `<button type="button" aria-pressed="false" data-g="${i}">${s.short}</button>`).join('');
  let keep = -1; const set = v => C && (C.highlight = v);
  $$('button', box).forEach((b, i) => {
    b.onpointerenter = () => set(i); b.onpointerleave = () => set(keep);
    b.onclick = () => { keep = keep === i ? -1 : i; $$('button', box).forEach((x, k) => x.setAttribute('aria-pressed', k === keep)); set(keep); };
  });
});

/* sample papers */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-paper]'); if (!b) return; const box = b.closest('.samples'), i = +b.dataset.paper;
  $$('[data-paper]', box).forEach((x, k) => x.setAttribute('aria-pressed', k === i)); $$('.paper', box).forEach((p, k) => p.dataset.at = (k - i + 3) % 3);
});

/* films: 4K on large sharp screens, a lighter copy elsewhere; they play only while visible */
const saver = navigator.connection && navigator.connection.saveData;
function start(v) {
  if (calm || saver) return;
  if (!v.src) v.src = `film/${v.dataset.film}${v.clientWidth * devicePixelRatio > 900 ? '-4k' : ''}.mp4`;
  const p = v.play(); if (p) p.catch(() => addEventListener('pointerdown', () => v.play().catch(() => {}), { once: true }));
}
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? start(e.target) : e.target.pause()), { rootMargin: '120px' });
$$('video.mv').forEach(v => { seen.observe(v); if (calm && !v.closest('a,button')) v.controls = true; }); // visitors who turned motion off can still press play

/* one activity at a time, with its film */
function stage(i, focus) {
  const x = K.stages[i], box = $('#stage-box'); $$('#stage-tabs button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; if (focus && k === i) { b.focus(); b.scrollIntoView({ block: 'nearest', inline: 'center' }); } });
  $$('video', box).forEach(v => seen.unobserve(v)); box.dataset.g = i % 6; box.setAttribute('aria-labelledby', 'st-' + i);
  box.innerHTML = `${film(x.film, '')}<div class="in"><p class="lead">${x.aim}</p><h3>${x.ask ? 'Questions it answers' : 'What we do'}</h3><ul>${x.does.map(t => `<li>${t}</li>`).join('')}</ul></div><p class="out"><span>You receive</span><b>${x.out}</b></p>`;
  $$('video', box).forEach(v => seen.observe(v));
}
$('#stage-tabs').onclick = e => { const b = e.target.closest('button'); if (b) stage(+b.id.slice(3)); };
$('#stage-tabs').onkeydown = e => { const n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], at = $$('#stage-tabs button').findIndex(b => b.tabIndex === 0); if (n) { e.preventDefault(); stage((at + n + K.stages.length) % K.stages.length, true); } };
stage(0);

/* sector slideshow: films on turning cards */
const fl = $('#flow');
function flow() {
  const w = fl.clientWidth; if (!w) return;
  if (!fl.dataset.set) { fl.dataset.set = 1; fl.scrollLeft = $('.card').offsetWidth; } // open on the second card, so both sides are filled
  if (calm) return;
  $$('.card', fl).forEach(c => { const d = Math.max(-1.6, Math.min(1.6, (c.offsetLeft + c.offsetWidth / 2 - fl.offsetLeft - fl.scrollLeft - w / 2) / c.offsetWidth)); c.style.transform = `translateX(${-d * 9}%) rotateY(${-d * 38}deg) translateZ(${-Math.abs(d) * 130}px)`; c.style.zIndex = 9 - Math.round(Math.abs(d) * 4); });
}
fl.addEventListener('scroll', flow, { passive: true }); addEventListener('resize', flow);
const nudge = n => { const w = $('.card').offsetWidth, last = fl.scrollLeft + fl.clientWidth >= fl.scrollWidth - 8, first = fl.scrollLeft < 8; fl.scrollTo({ left: n > 0 && last ? 0 : n < 0 && first ? fl.scrollWidth : fl.scrollLeft + n * w, behavior: calm ? 'auto' : 'smooth' }); };
$('#flow-prev').onclick = () => { rest(); nudge(-1); }; $('#flow-next').onclick = () => { rest(); nudge(1); };
fl.onkeydown = e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); rest(); nudge(n); } };
let slide, held = calm; const rest = () => { held = true; clearInterval(slide); };
fl.addEventListener('pointerdown', rest); fl.addEventListener('pointerenter', () => clearInterval(slide)); fl.addEventListener('focusin', rest); fl.addEventListener('wheel', rest, { passive: true });
new IntersectionObserver(([e]) => { clearInterval(slide); if (e.isIntersecting && !held) slide = setInterval(() => nudge(1), 5000); }, { threshold: .5 }).observe(fl);

/* ---------- service and sector pages, each explained by a person ---------- */
const lineEl = $('#line'); let typing, lines = [], li = 0, voice = false;
const synth = window.speechSynthesis; if (!synth) $('#s-voice').hidden = true;
function hush() { clearTimeout(typing); synth && synth.cancel(); if (C) C.talking = false; }
function speak(n) {
  hush(); li = Math.max(0, Math.min(lines.length - 1, n)); const text = lines[li]; $('#s-dots').textContent = `${li + 1} of ${lines.length}`; $('#s-prev').disabled = !li; $('#s-next').disabled = li === lines.length - 1;
  if (C) C.talking = true; const stop = () => { if (C) C.talking = false; };
  if (voice && synth) { const u = new SpeechSynthesisUtterance(text); u.rate = .98; u.onend = stop; synth.speak(u); }
  if (calm) { lineEl.textContent = text; stop(); return; }
  lineEl.innerHTML = '<span></span><i></i>'; const [a, b] = lineEl.children; let k = 0; b.textContent = text;
  const tick = () => { k += 2; a.textContent = text.slice(0, k); b.textContent = text.slice(k); if (k < text.length) typing = setTimeout(tick, 34); else if (!voice) typing = setTimeout(stop, 900); }; typing = setTimeout(tick, li ? 60 : 1500);
}
$('#s-prev').onclick = () => speak(li - 1); $('#s-next').onclick = () => speak(li + 1);
$('#s-voice').onclick = e => { voice = !voice; e.currentTarget.setAttribute('aria-pressed', voice); if (voice) speak(li); else synth.cancel(); };
$('#d-more').onclick = () => $('#d-body').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
function detail(key, d) {
  const service = d.kind === 'service', list = service ? SV : SE, at = list.indexOf(key), others = [1, 2, 3].map(n => list[(at + n) % list.length]), page = $('#p-detail');
  page.dataset.g = d.i; $('#d-up').textContent = service ? 'Services' : 'Industries'; $('#d-up').href = service ? '#services' : '#industries'; $('#d-title').textContent = d.title; split($('#d-title')); $('#d-lead').textContent = d.lead; $('#d-cta').dataset.need = service ? D.services[d.i].short : ''; $('#d-cta').dataset.sector = service ? '' : D.sectors[d.i].short;
  $$('video', $('#d-body')).forEach(v => seen.unobserve(v));
  $('#d-body').innerHTML = `<div class="wide">${film(d.films[0], '')}</div>
    <div class="band duo"><h2 class="big">${service ? 'What this service does' : 'How we hire in this sector'}</h2><div>${d.what.map(p => `<p class="lead">${p}</p>`).join('')}</div></div>
    <div class="factline"><div class="factfilm">${film(d.films[1], '')}</div><div class="facttext"><b>${d.fact[0]}</b><p>${d.fact[1]}</p><a href="${d.fact[3]}">${d.fact[2]}</a></div></div>
    <div class="band"><h2 class="big">How it works</h2><ol class="steps">${d.steps.map((x, n) => `<li data-g="${(d.i + n) % 6}"><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('')}</ol></div>
    <div class="band night glow duo"><div><h2 class="big">When agencies call us</h2><ul class="ticks">${d.when.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h2 class="big">${d.getTitle}</h2><ul class="focus">${d.get.map((x, n) => `<li data-g="${(d.i + n) % 6}">${x}</li>`).join('')}</ul></div></div>
    <div class="wide">${film(d.films[2], '')}</div>
    <div class="band"><h2 class="big">Common questions</h2><div class="faq">${d.qa.map(x => `<details name="dq"><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join('')}</div></div>
    <div class="band next"><h2 class="big">${service ? 'Other services' : 'Other sectors'}</h2><div class="nexts">${others.map(k => `<a href="#${k}" data-g="${D.details[k].i}">${film(D.details[k].films[0], '')}<b>${D.details[k].title}</b></a>`).join('')}</div></div>
    <div class="cta glow"><div><h2>${service ? 'Try it on one assignment' : 'Hiring in this sector?'}</h2><a class="btn navy-btn" href="#contact" data-need="${service ? D.services[d.i].short : ''}" data-sector="${service ? '' : D.sectors[d.i].short}">Send a brief</a></div></div>`;
  $$('video', $('#d-body')).forEach(v => seen.observe(v)); lines = d.say; speak(0);
}

/* photos lean towards the pointer */
if (!calm) $$('.tilt,.sectors figure,.tiles>div').forEach(f => {
  f.onpointermove = e => { if (e.pointerType === 'touch') return; const r = f.getBoundingClientRect(); f.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg'); f.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 12 + 'deg'); };
  f.onpointerleave = () => { f.style.setProperty('--rx', '0deg'); f.style.setProperty('--ry', '0deg'); };
});

/* capacity calculator */
{ const g = i => +$('#c-' + i).value, run = () => {
  for (const k of ['roles', 'hours', 'week']) { const i = $('#c-' + k); $('#o-' + k).textContent = i.value; i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%'); }
  const h = g('roles') * g('hours'), n = h / g('week'); $('#r-hours').textContent = h + (h === 1 ? ' hour' : ' hours');
$('#r-line').textContent = 'a week goes on sourcing. That is ' + (n < 1 ? `about ${Math.max(1, Math.round(n * 100))}% of one person’s working week.` : n.toFixed(1) === '1.0' ? 'one person’s full working week.' : `the full working week of ${n.toFixed(1).replace('.0', '')} people.`); };
  $('#calc').oninput = run; $('#calc').onsubmit = e => e.preventDefault(); run(); }

/* article reader */
const dlg = $('#reader');
$('#arts').onclick = e => { const b = e.target.closest('[data-art]'); if (!b) return; const a = D.articles[b.dataset.art];
  $('#r-body').innerHTML = `${film(a.film, a.title)}<div id="r-text"><h2 id="r-title">${a.title}</h2>${a.body.map(p => `<p>${p}</p>`).join('')}${a.sources ? '<h3>Sources</h3><ul>' + a.sources.map(x => `<li><a href="${x[1]}">${x[0]}</a></li>`).join('') + '</ul>' : ''}<a class="btn" href="#contact">Send a brief</a></div>`; dlg.showModal(); dlg.scrollTop = 0; start($('#r-body video')); };
dlg.addEventListener('close', () => $('#r-body video')?.pause());
$('#r-close').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg || e.target.closest('a[href^="#"]')) dlg.close(); };

/* ---------- enquiries ---------- */
const form = $('#brief'), steps = $$('fieldset', form), err = $('.err', form), next = $('#next'), back = $('#back'); let at = 0;
function step(n) {
  at = n; steps.forEach((s, i) => s.hidden = i !== n); $$('.prog li').forEach((l, i) => l.classList.toggle('on', i <= n));
  back.hidden = !n; next.textContent = n < 2 ? 'Next' : 'Send brief'; err.textContent = ''; if (C && now === 'contact') glide(n);
}
let gl; function glide(to) { cancelAnimationFrame(gl); if (calm) { C.t = to; return; } const a = C.t, t0 = performance.now(); const go = t => { const p = Math.min(1, (t - t0) / 1500); C.t = a + (to - a) * p; if (p < 1 && now === 'contact') gl = requestAnimationFrame(go); }; gl = requestAnimationFrame(go); }
function reset() { form.hidden = false; $('#done').hidden = true; step(0); }
back.onclick = () => step(at - 1);
const mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
form.oninput = e => e.target.removeAttribute('aria-invalid');
form.onsubmit = async e => {
  e.preventDefault(); const f = new FormData(form);
  if (at === 0) return f.get('need') ? step(1) : void (err.textContent = 'Choose what you need, or “Something else”.');
  if (at === 1) return f.get('sector') ? step(2) : void (err.textContent = 'Choose a sector, or “Other”.');
  const bad = $$('[required]', steps[2]).filter(i => i.type === 'checkbox' ? !i.checked : !i.value.trim() || (i.type === 'email' && !mailOk(i.value.trim())));
  $$('[required]', steps[2]).forEach(i => bad.includes(i) ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'));
  if (bad.length) { err.textContent = bad[0].type === 'checkbox' ? 'Tick the box so we can use your details to reply.' : bad[0].type === 'email' && bad[0].value ? 'Check the email address. It should look like name@agency.com.' : 'Fill in the marked fields.'; bad[0].focus(); return; }
  if (f.get('website')) return;
  const v = k => (f.get(k) || '').toString().trim();
  const text = [['Need', v('need')], ['Sector', v('sector')], ['Role', v('role')], ['Location', v('where')], ['Name', v('name')], ['Company', v('company')], ['Email', v('email')], ['Country', v('country')], ['Message', v('message')]].filter(r => r[1]).map(r => r.join(': ')).join('\n');
  next.disabled = true; const sent = await deliver({ type: 'brief', ...Object.fromEntries(f), source: came }); next.disabled = false;
  if (C) glide(3); form.hidden = true; const d = $('#done'); d.hidden = false;
  if (sent) d.innerHTML = '<h2>Brief sent</h2><p>Thank you. Mahadevan will reply to the email address you gave.</p>';
  else { d.innerHTML = `<h2>Your brief is ready to send</h2><p>Open it in your email app, or copy it and send it to <b>${D.email}</b>.</p><pre></pre><p class="acts"><a class="btn">Open in email</a><button type="button" class="link">Copy brief</button></p><p class="note" role="status"></p>`;
    $('pre', d).textContent = text; $('.btn', d).href = mail('Recruitment brief from ' + v('company'), text);
    $('button', d).onclick = () => navigator.clipboard.writeText(text).then(() => $('.note', d).textContent = 'Copied.', () => $('.note', d).textContent = 'Copying is blocked here. Select the text above instead.'); }
  d.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
};
const mail = (s, b) => `mailto:${D.email}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;
async function deliver(data) {
  if (window.MAHA_SAVE) return window.MAHA_SAVE(data);
  const url = D.leadEndpoint || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && D.localEndpoint); if (!url) return false;
  try { return (await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).ok; } catch (e) { return false; }
}
$('#sub').onsubmit = async e => {
  e.preventDefault(); const i = $('#sub-email'), n = $('.note', e.target), v = i.value.trim(); i.toggleAttribute('aria-invalid', false);
  if (!mailOk(v)) { i.setAttribute('aria-invalid', 'true'); n.textContent = 'Enter an email address like name@agency.com.'; i.focus(); return; }
  if (await deliver({ type: 'subscribe', email: v })) { n.textContent = 'Subscribed.'; e.target.reset(); return; }
  n.innerHTML = `<a href="${mail('Subscribe to insights', 'Please add me to the insights list: ' + v).replace(/"/g, '')}">Send the subscribe request by email</a> to ${D.email}.`;
};

show(location.hash.slice(1) || 'home', true);
}
