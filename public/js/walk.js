// THE 3D WALKTHROUGH: moves the camera through the rooms as you scroll.
// Visitors see a photo first. The 3D loads afterwards and takes over when it is ready.
// If 3D is missing, too slow, or not wanted, the photos stay and change room by room.
// For testing, add ?photos or ?3d to the address to force either one.
(() => {
const tour = document.getElementById('tour'); if (!tour) return;
const canvas = document.getElementById('c'), stage = tour.querySelector('.stage'), caps = [...tour.querySelectorAll('.cap')], rail = tour.querySelector('.rail'), links = [...rail.querySelectorAll('a')], frames = [...tour.querySelectorAll('.frames picture')];
const N = caps.length, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, ask = new URLSearchParams(location.search);
let live = false, top = 0, step = 1, end = 0, current = 0;

// ---------- Which room are we in? ----------
const measure = () => { top = tour.offsetTop; step = (tour.offsetHeight - stage.offsetHeight) / (N - 1); end = top + tour.offsetHeight; };
const progress = () => Math.max(0, Math.min(N - 1, (scrollY - top) / step || 0));
const showFrame = i => { [i, i + 1].forEach(k => frames[k] && frames[k].querySelectorAll('[data-src]').forEach(e => { e[e.tagName === 'IMG' ? 'src' : 'srcset'] = e.dataset.src; e.removeAttribute('data-src'); })); frames.forEach((f, k) => f.classList.toggle('on', k === i)); };
function update() {
  const i = Math.round(progress());
  if (i !== current) {
    current = i;
    caps.forEach((c, k) => { c.classList.toggle('on', k === i); c.inert = k !== i; });
    links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    rail.scrollTo({ left: links[i].offsetLeft - rail.clientWidth / 2 + links[i].offsetWidth / 2 });
    if (!live) showFrame(i);
  }
  if (live) wake();
}
links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); measure(); scrollTo({ top: top + i * step + 1, behavior: calm ? 'auto' : 'smooth' }); }));
addEventListener('scroll', update, { passive: true });
new ResizeObserver(() => { measure(); update(); }).observe(tour);
measure(); caps.forEach((c, k) => c.inert = k !== 0); update();
new IntersectionObserver(([entry]) => rail.classList.toggle('in-tour', entry.isIntersecting)).observe(stage);

// ---------- 3D ----------
let wake = () => {};
const usePhotos = () => { live = false; tour.classList.remove('live'); showFrame(current); };
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });

async function start() {
  await load('/js/vendor/three-r128.min.js'); await load('/js/rooms.js');
  const T = THREE, lite = matchMedia('(pointer: coarse)').matches || innerWidth < 800;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  setupRenderer(R); R.shadowMap.type = lite ? T.PCFShadowMap : T.PCFSoftShadowMap;
  const { scene, relight } = buildHome(R, { lite });
  // Nothing in the rooms moves, so shadows are drawn once instead of on every frame
  R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;

  // Camera path through every stop
  const points = [], at = []; STOPS.forEach(s => { points.push(...(s.via || []), s); at.push(points.length - 1); });
  const curve = k => new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p[k])), false, 'centripetal');
  const posC = curve('at'), lookC = curve('look'), cam = new T.PerspectiveCamera(55, 1, .1, 60), pos = new T.Vector3(), look = new T.Vector3(), UP = new T.Vector3(0, 1, 0);

  // Sharpness adapts to the device: it drops while moving if frames are slow, and returns when you stop
  const best = Math.min(devicePixelRatio || 1, lite ? 1.5 : 2); let sharp = best, shown = 0, w = 0, h = 0;
  const setSharp = v => { if (v === shown) return; shown = v; R.setPixelRatio(v); R.setSize(w, h, false); };
  const fit = () => { const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || !b || (a === w && b === h)) return; w = a; h = b; shown = 0; setSharp(sharp); cam.aspect = w / h; cam.fov = cam.aspect < 1 ? 72 : 55; cam.updateProjectionMatrix(); wake(); };

  let t = progress(), yaw = 0, yawTo = 0, pitch = 0, pitchTo = 0, running = false, last = 0, slow = [], warm = 0;
  const draw = () => {
    const i = Math.min(N - 2, Math.floor(t)), u = (at[i] + (at[i + 1] - at[i]) * (t - i)) / (points.length - 1);
    posC.getPoint(u, pos); lookC.getPoint(u, look); cam.position.copy(pos); cam.lookAt(look);
    if (yaw) cam.rotateOnWorldAxis(UP, yaw); if (pitch) cam.rotateX(pitch);
    relight(cam); R.render(scene, cam);
  };
  const loop = now => {
    const gap = Math.max(0, now - last), dt = Math.min(.25, gap / 1000); last = now;
    // pause briefly at each stop, like a person looking around
    const g = progress(), i = Math.min(N - 2, Math.floor(g)), f = g - i, goal = i + f * f * (3 - 2 * f), k = calm ? 1 : 1 - Math.exp(-dt * 5);
    const target = calm ? Math.round(g) : goal;
    t = Math.max(0, Math.min(N - 1, t + (target - t) * k)); yaw += (yawTo - yaw) * k; pitch += (pitchTo - pitch) * k;
    const still = Math.abs(target - t) < .0004 && Math.abs(yawTo - yaw) < .0004 && Math.abs(pitchTo - pitch) < .0004;
    if (still || scrollY > end || !live) { running = false; if (live && scrollY <= end) { t = target; yaw = yawTo; pitch = pitchTo; setSharp(best); draw(); } return; }
    setSharp(sharp); draw();
    if (++warm > 12 && gap < 500) { slow.push(gap); if (slow.length === 20) { const avg = slow.reduce((a, b) => a + b) / 20; slow = [];
      if (avg > 24 && sharp > .7) sharp = Math.max(.7, sharp * .8); else if (avg > 90 && !ask.has('3d')) return running = false, usePhotos(); } }
    requestAnimationFrame(loop);
  };
  wake = () => { if (!running && live && scrollY <= end) { running = true; last = performance.now() - 16; slow = []; requestAnimationFrame(loop); } };

  // Drag sideways to look around. Vertical swipes still scroll the page.
  let grab = null;
  stage.addEventListener('pointerdown', e => { if (!live || e.button || e.target.closest('a,button')) return; grab = { x: e.clientX, y: e.clientY, yaw: yawTo, pitch: pitchTo }; stage.classList.add('drag'); });
  addEventListener('pointermove', e => { if (!grab) return; const s = 1.6 / Math.min(innerWidth, 900); yawTo = Math.max(-1.1, Math.min(1.1, grab.yaw + (e.clientX - grab.x) * s)); if (e.pointerType === 'mouse') pitchTo = Math.max(-.3, Math.min(.3, grab.pitch + (e.clientY - grab.y) * s * .6)); wake(); });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { grab = null; stage.classList.remove('drag'); }));
  addEventListener('scroll', () => { if (!grab && (yawTo || pitchTo)) yawTo = pitchTo = 0; }, { passive: true });

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); usePhotos(); });
  canvas.addEventListener('webglcontextrestored', () => { R.shadowMap.needsUpdate = true; live = true; tour.classList.add('live'); wake(); });

  fit(); new ResizeObserver(fit).observe(canvas);
  live = true; t = progress(); draw(); tour.classList.add('live'); wake();
  window.walkInfo = () => ({ calls: R.info.render.calls, triangles: R.info.render.triangles, sharp, shown, running });
}
const weak = (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 2);
if (ask.has('photos') || (weak && !ask.has('3d'))) return;
// Wait until the page has settled and the walkthrough is on screen
const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 300);
const begin = () => { const seen = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { seen.disconnect(); idle(() => start().catch(e => { console.warn('3D walkthrough unavailable, showing photos.', e); usePhotos(); })); } }, { rootMargin: '50%' }); seen.observe(stage); };
document.readyState === 'complete' ? begin() : addEventListener('load', begin);
})();
