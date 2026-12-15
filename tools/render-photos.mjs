// Re-creates every picture in public/images/rooms and public/images/walk from the 3D scene.
// Run "npm run photos" after changing rooms.js, tools/sets.js, or the looks and views in src/data.
//   npm run photos kitchen      only one space
//   npm run photos walk         only the walkthrough stills
// Needs Google Chrome. If it is not found, set CHROME=/path/to/chrome
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { spaces, looks } from '../src/data/spaces.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const only = process.argv[2], match = process.argv[3], samples = +(process.env.SAMPLES || 56), dest = process.env.OUT || path.join(root, 'public/images');
const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
if (!chrome) throw new Error('Google Chrome not found. Set CHROME=/path/to/chrome');

const page = `<!doctype html><canvas id="c"></canvas>
<script src="/public/js/vendor/three-r128.min.js"></script><script src="/public/js/rooms.js"></script><script src="/tools/sets.js"></script>
<script>
const R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true});setupRenderer(R);R.setPixelRatio(1);R.shadowMap.type=THREE.PCFSoftShadowMap;
const H=buildHome(R,{photo:true,extras:window.EXTRA_ROOMS}),S=H.scene,sun=H.sun,cam=new THREE.PerspectiveCamera(50,1,.05,60);
// Soft daylight: many faint lights from all over the sky are averaged into one picture
const sky=new THREE.DirectionalLight(0xfff6ea,1.05);sky.castShadow=true;sky.shadow.mapSize.setScalar(2048);sky.shadow.bias=-.0006;sky.shadow.normalBias=.03;S.add(sky,sky.target);
for(const l of [sun,sky])Object.assign(l.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:40}),l.shadow.camera.updateProjectionMatrix();
S.traverse(o=>{if(o.isHemisphereLight)o.intensity=.04;if(o.material&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=.42});sun.intensity=.62;H.lamps.forEach(l=>l.intensity=.24);
window.shoot=({at,look,fov=50,w,h,paint={},n=56})=>{
  H.paint(paint);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=fov;
  cam.position.set(...at);cam.lookAt(...look);cam.updateProjectionMatrix();
  // lamps follow the room being photographed
  const extra=at[0]>20;H.lamps.forEach((l,i)=>{l.userData.p=l.userData.p||l.position.clone();l.position.copy(l.userData.p);if(extra&&i<2)l.position.set(Math.round(at[0]/30)*30+(i?1:-1),2.6,-2.6)});
  const C=new THREE.Vector3().fromArray(at).lerp(new THREE.Vector3().fromArray(look),.6);if(extra)C.set(Math.round(at[0]/30)*30,0,-3);C.y=0;
  const g=R.getContext(),sum=new Float32Array(w*h*4),px=new Uint8Array(w*h*4);
  for(let i=0;i<n;i++){
    const a=i*2.39996,u=(i+.5)/n,r=Math.sqrt(u)*.93,y=Math.sqrt(1-r*r);
    sky.target.position.copy(C);sky.position.set(C.x+Math.cos(a)*r*16,y*16,C.z+Math.sin(a)*r*16);
    const b=i*1.7,q=Math.sqrt(((i*.618)%1))*1.1;sun.target.position.copy(C);sun.position.set(C.x+4.5+Math.cos(b)*q,11,C.z+5+Math.sin(b)*q);
    cam.setViewOffset(w,h,((i*.7549)%1)-.5,((i*.5698)%1)-.5,w,h);
    R.render(S,cam);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,px);for(let k=0;k<px.length;k++)sum[k]+=px[k];
  }
  cam.clearViewOffset();
  const o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d'),d=x.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const s=((h-1-j)*w+i)*4,t=(j*w+i)*4;
    const vx=(i/w-.5),vy=(j/h-.5),v=1-.28*Math.pow(vx*vx+vy*vy,1.2)*1.6;
    for(let k=0;k<3;k++){let c=sum[s+k]/n/255;c=c+(c*c*(3-2*c)-c)*.28;d.data[t+k]=c*v*255}d.data[t+3]=255}
  x.putImageData(d,0,0);window.last=o;return true};
window.save=(w,q)=>{const s=window.last,o=document.createElement('canvas');o.width=w;o.height=Math.round(s.height*w/s.width);const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,o.width,o.height);return o.toDataURL('image/webp',q).split(',')[1]};
window.ready=true;
</script>`;

const types = { '.js':'text/javascript' };
const server = http.createServer((q, s) => {
  if (q.url === '/') return s.writeHead(200, { 'content-type':'text/html' }).end(page);
  const f = path.join(root, path.normalize(q.url)); if (!f.startsWith(root) || !fs.existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { 'content-type':types[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(0, '127.0.0.1');
const browser = await puppeteer.launch({ executablePath:chrome, headless:'new', protocolTimeout:600000, args:['--no-sandbox','--ignore-gpu-blocklist','--use-gl=angle', ...(process.platform === 'linux' ? ['--use-angle=gl-egl'] : [])] });
try {
  const p = await browser.newPage();
  p.on('pageerror', e => console.log('page error:', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction('window.ready', { timeout:120000 });
  const shot = async (file, o, sizes) => {
    if (match && !file.includes(match)) return;
    const t = Date.now(); await p.evaluate(o => shoot(o), { n:samples, ...o });
    for (const [suffix, w, q] of sizes) { const f = path.join(dest, file + suffix + '.webp'); fs.mkdirSync(path.dirname(f), { recursive:true }); fs.writeFileSync(f, Buffer.from(await p.evaluate((w, q) => save(w, q), w, q), 'base64')); }
    console.log(file, Date.now() - t, 'ms');
  };
  const std = [['', 1280, .8], ['-sm', 640, .76]];
  for (const s of spaces) {
    if (only && only !== s.slug) continue;
    for (const k of s.looks) await shot(`rooms/${s.slug}-${k}`, { ...s.hero, paint:looks[k].paint, w:1280, h:960 }, std);
    for (const [i, v] of s.views.entries()) await shot(`rooms/${s.slug}-view${i + 1}`, { ...v.shot, paint:looks[s.looks[0]].paint, w:1280, h:960 }, std);
  }
  if (!only || only === 'walk') {
    const stops = await p.evaluate(() => STOPS);
    for (const [i, s] of stops.entries()) {
      await shot(`walk/${i}-wide`, { at:s.at, look:s.look, fov:55, w:1600, h:900 }, [['', 1600, .78]]);
      await shot(`walk/${i}-tall`, { at:s.at, look:s.look, fov:75, w:780, h:1500 }, [['', 780, .76]]);
    }
  }
} finally { await browser.close(); server.close(); }
