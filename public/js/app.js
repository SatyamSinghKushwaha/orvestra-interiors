// $("id") is a shortcut to find an element on the page
const $ = i => document.getElementById(i);
const drawer = $('drawer'), menu = $('menu'), panel = drawer.querySelector('form').elements;

// Show "Call us" links once a number is set in config.js
if (PHONE) document.querySelectorAll('.call').forEach(c => { c.href = 'tel:+' + PHONE; c.hidden = false; });

// Old links such as /#kitchen now have their own page
const old = location.hash.slice(1);
if (document.body.dataset.spaces && document.body.dataset.spaces.split(' ').includes(old)) location.replace('/spaces/' + old + '/');

// Arriving on a link such as /#packages: go straight there. Smooth scrolling is for moves within the page.
if (old && $(old) && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
  const go = () => $(old).scrollIntoView({ behavior: 'instant' });
  document.documentElement.style.scrollBehavior = 'auto'; go();
  addEventListener('load', () => { go(); document.documentElement.style.scrollBehavior = ''; }, { once: true });
}

// ---------- Enquiry panel ----------
// Any link with data-enquire opens it. data-service and data-msg fill in the form.
function openEnquiry(service, msg) {
  if (menu.open) menu.close();
  if (service) panel.service.value = service;
  if (msg) panel.msg.value = msg;
  if (!drawer.open) drawer.showModal();
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-enquire]');
  if (a) { e.preventDefault(); openEnquiry(a.dataset.service, a.dataset.msg); }
  else if (e.target.closest('[data-menu]')) menu.showModal();
  else if (e.target.closest('[data-close]') || e.target === drawer || e.target === menu) e.target.closest('dialog').close();
  else if (menu.open && e.target.closest('#menu a')) menu.close();
});
if (old === 'contact') openEnquiry();

// Build the message and send it through WhatsApp
document.querySelectorAll('.enq').forEach(form => form.onsubmit = e => {
  e.preventDefault();
  const v = form.elements, out = form.querySelector('output');
  const t = `Hello Orvestra, I am ${v.nm.value.trim()} (${v.ph.value.trim()}). City: ${v.city.value}. Interested in: ${v.service.value}. ${v.msg.value.trim()}`.trim();
  if (PHONE) { window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(t), '_blank', 'noopener'); out.textContent = 'WhatsApp is open with your message filled in. Press send there to reach us.'; return; }
  const show = ok => out.textContent = (ok ? 'Message copied. Paste it into our WhatsApp chat: ' : 'Copy this into our WhatsApp chat: ') + t;
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => show(true), () => show(false)); else show(false);
  window.open($('fab').href, '_blank', 'noopener');
});

// ---------- Space pages: look picker ----------
const viewer = document.querySelector('.viewer');
if (viewer) {
  const img = viewer.querySelector('.shot img'), radios = [...viewer.querySelectorAll('input[name=look]')], panes = [...viewer.querySelectorAll('.look')], name = viewer.dataset.name;
  let want = '';
  const pick = (k, save = true) => {
    const r = radios.find(r => r.value === k); if (!r || want === k) return;
    want = k; r.checked = true; panes.forEach(p => p.hidden = p.dataset.k !== k);
    if (save) history.replaceState(null, '', '?look=' + k);
    // swap only once the new picture is ready, so it never flashes blank
    const n = new Image(); n.sizes = img.sizes; n.srcset = r.dataset.srcset || ''; n.src = r.dataset.src;
    n.decode().catch(() => {}).then(() => { if (want !== k) return; const ghost = img.cloneNode(); ghost.className = 'ghost'; ghost.alt = ''; img.after(ghost); img.srcset = n.srcset; img.src = n.src; img.alt = `${name} in ${r.dataset.label}`; ghost.addEventListener('animationend', () => ghost.remove()); setTimeout(() => ghost.remove(), 700); });
  };
  want = radios[0].value;
  radios.forEach(r => { r.onchange = () => pick(r.value); r.parentElement.addEventListener('pointerenter', () => { const n = new Image(); n.sizes = img.sizes; n.srcset = r.dataset.srcset || ''; n.src = r.dataset.src; }, { once: true }); });
  pick(new URLSearchParams(location.search).get('look'), false);

  // "Continue to enquiry": carry the chosen options and look into the form
  document.querySelector('.plan').onsubmit = e => {
    e.preventDefault();
    const picked = [...e.target.querySelectorAll('select')].map(s => `${s.name}: ${s.value}`), look = radios.find(r => r.checked).dataset.label;
    openEnquiry(e.target.dataset.service, `${name}. ${picked.join(', ')}. Look: ${look}.`);
  };
}

// On phones, bring the current space and look into view in their swipe rows
const centre = (row, el) => { if (row && el) row.scrollLeft = el.offsetLeft - row.offsetLeft - (row.clientWidth - el.offsetWidth) / 2; };
centre(document.querySelector('.strip'), document.querySelector('.strip [aria-current]'));
if (viewer) centre(viewer.querySelector('.picker > div'), viewer.querySelector('input[name=look]:checked').parentElement);

// Highlight the section you are reading in the top menu
const marks = [...document.querySelectorAll('header nav a')].map(a => [a, document.getElementById(a.hash.slice(1))]).filter(m => m[1]);
if (marks.length) { const seen = new Set(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); marks.forEach(([a, s]) => seen.has(s) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }, { rootMargin: '-45% 0px -50%' }); marks.forEach(m => io.observe(m[1])); }
