// THE 3D HOME: materials, furniture and lights.
// Used by walk.js (the live walkthrough) and tools/render-photos.mjs (the gallery photos).
// Positions are x (left/right), y (height), z (depth: more negative is further in), in metres.
//
// buildHome(renderer, options) returns the finished scene.
//   lite:   fewer details and lights, for phones
//   photo:  extra surface detail, for the gallery photos
//   extras: a function that adds more rooms before everything is merged (see tools/sets.js)
window.buildHome = function (R, { lite = false, photo = false, extras } = {}) {
const T = THREE, S = new T.Scene();
S.background = new T.Color(0xd9d4ca);

// Same "random" numbers every time, so the photos match the live rooms
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// A bright surrounding that creates soft reflections
const env = new T.Scene();
env.background = new T.Color(0x8b857b);
[[0,6,0,9,.1,9,0xfff6e8],[8,2,0,.1,4,7,0xfdfaf4],[-8,2,3,.1,5,3,0xeef3f6],[0,-5,0,12,.1,12,0x6d5a45]].forEach(([x,y,z,w,h,d,c]) => {
  const m = new T.Mesh(new T.BoxGeometry(w,h,d), new T.MeshBasicMaterial({ color:c })); m.position.set(x,y,z); env.add(m);
});
S.environment = new T.PMREMGenerator(R).fromScene(env, .04).texture;

// ---------- TEXTURES, drawn in code ----------
const noise = document.createElement('canvas'); noise.width = noise.height = 256;
{ const n = noise.getContext('2d'), d = n.createImageData(256,256);
  for (let i = 0; i < d.data.length; i += 4) { const v = rnd() < .5 ? 0 : 255; d.data[i] = d.data[i+1] = d.data[i+2] = v; d.data[i+3] = rnd()*255; }
  n.putImageData(d,0,0); }
const tex = (draw, rx=1, ry=1, size=512) => {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); x.scale(size/512, size/512); draw(x);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx,ry); t.anisotropy = lite ? 4 : 8; return t;
};
const fill = (x,c,a=0,b=0,w=512,h=512) => { x.fillStyle = c; x.fillRect(a,b,w,h); };
const grain = (x,a,s=1) => { x.save(); x.globalAlpha = a; x.scale(s,s); for (let i=0;i<512/s;i+=256) for (let j=0;j<512/s;j+=256) x.drawImage(noise,i,j); x.restore(); };
const dot = (x,c,a,b,r,e=Math.PI*2) => { x.fillStyle = c; x.beginPath(); x.arc(a,b,r,Math.PI,Math.PI+e); x.fill(); };
// planks of timber: n boards across, with staggered joints
const planks = (n,light,joint) => x => {
  const w = 512/n;
  for (let i=0;i<n;i++) {
    const cut = joint ? rnd()*512 : 512;
    [[0,cut],[cut,512-cut]].forEach(([y,h]) => {
      x.save(); x.beginPath(); x.rect(i*w,y,w,h); x.clip();
      fill(x,`hsl(${30+rnd()*4},${(joint?17:22)+rnd()*5}%,${light+rnd()*(joint?8:4)}%)`,i*w,y,w,h);
      for (let j=0;j<9;j++) { const u=i*w+rnd()*w, k=rnd()*7-3; x.strokeStyle=`rgba(74,52,30,${.05+rnd()*.1})`; x.lineWidth=.5+rnd()*.9; x.beginPath(); x.moveTo(u,0); x.bezierCurveTo(u+k,170,u-k,340,u,512); x.stroke(); }
      x.restore();
      if (joint) fill(x,'#3a291966',i*w,y,w,.8);
    });
    if (joint) fill(x,'#3a291977',i*w,0,.8,512);
  }
};
const marbleDraw = (base,vein) => x => { fill(x,base); for (let i=0;i<15;i++) { let u=rnd()*620-60,v=0,s=rnd()*4; x.strokeStyle=`rgba(${vein},${.05+rnd()*.17})`; x.lineWidth=.4+rnd()*1.8; x.beginPath(); x.moveTo(u,v); while(v<512){s=s*.9+(rnd()-.42)*2.4;u+=s;v+=7;x.lineTo(u,v)} x.stroke(); } };
const weave = (c,a=.16,rep=2) => tex(x => { fill(x,c); grain(x,a,1); }, rep, rep);

// ---------- MATERIALS: std(options, roughness, metalness) and col(colour, roughness, metalness) ----------
// Corners, skirting and ceiling edges are gently darkened so rooms feel solid.
const corners = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOp;varying vec3 vOn;')
    .replace('#include <project_vertex>','#include <project_vertex>\nvOp=(modelMatrix*vec4(transformed,1.)).xyz;vOn=normalize(mat3(modelMatrix)*objectNormal);');
  s.fragmentShader = s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vOp;varying vec3 vOn;
float oE(float d,float w){return 1.-.42*w*exp(-max(d,0.)*2.8);}
float oAO(){if(vOp.x>20.)return 1.;vec3 n=1.-abs(normalize(vOn));float side=smoothstep(2.,2.7,abs(vOp.x));
return oE(vOp.y,n.y)*oE(3.8-vOp.y,n.y)*oE(6.9-abs(vOp.x),n.x)*oE(abs(vOp.z+6.),n.z*side)*oE(abs(vOp.z+13.9),n.z*side)*oE(abs(vOp.z+20.),n.z*(1.-smoothstep(3.2,3.6,vOp.x)*(1.-smoothstep(5.8,6.2,vOp.x))))*oE(vOp.z+27.,n.z);}`)
    .replace('#include <aomap_fragment>','#include <aomap_fragment>\nfloat oA=oAO();reflectedLight.indirectDiffuse*=oA;reflectedLight.directDiffuse*=mix(1.,oA,.6);reflectedLight.indirectSpecular*=oA;');
};
const std = (o,r=.75,m=0) => { const a = new T.MeshStandardMaterial(Object.assign({ roughness:r, metalness:m, envMapIntensity:.55 }, o)); if (photo && a.map && r > .6) { a.bumpMap = a.map; a.bumpScale = .004; } a.onBeforeCompile = corners; return a; };
const col = (h,r,m) => std({ color:new T.Color(h).convertSRGBToLinear() }, r, m);
const lit = h => new T.MeshBasicMaterial({ color:h });

// These are the ones the "looks" recolour
const oak = std({ map:tex(planks(6,57,false)) }, .5), linen = std({ map:tex(x => { fill(x,'#d3c7b2'); for (let i=0;i<5200;i++){ x.fillStyle=['#e6dcc9','#c2b399','#dacdb6'][i%3]; x.beginPath(); x.arc(rnd()*512,rnd()*512,1.5+rnd()*3,0,7); x.fill(); } },2,2) }, 1),
  cab = col(0x53564f,.32,.08), front = col(0xdcd6ca,.4), accent = col(0x5b5d4c,.92), chair = std({ map:weave('#a5805f',.2) }, .95), feature = col(0x40504a,.9);
// Fixed ones
const plaster = std({ map:tex(x => { fill(x,'#e6e0d5'); grain(x,.05,2); },2,2) }, .95), white = col(0xded9cf,.45), dark = col(0x2b2a27,.4,.5), brass = col(0xa88c5c,.26,.9), black = col(0x090b0e,photo?.5:.42,.1),
  stone = std({ map:tex(marbleDraw('#dcd7ce','112,104,96')) }, .16), trav = std({ map:tex(x => { fill(x,'#d6c8b0'); for (let i=0;i<420;i++) fill(x,i%3?'#a48e7038':'#efe4d066',rnd()*512,rnd()*512,8+rnd()*40,1.6); }) }, .38),
  leaf = col(0x48603f,.6), mirror = col(0xd3dadb,.03,1), glass = std({ color:0xdfe8e8, transparent:true, opacity:.22 }, .04), sheer = std({ color:0xf5efe3, transparent:true, opacity:.78 }, 1),
  clay = col(0x9c7562,.7), deep = col(0x35524d,.85), mustard = col(0xb8954f,.9), blush = col(0xc9a994,.95), navy = col(0x34475a,.8), greige = col(0xcdc2b2,.92), sandwall = col(0xd6cdbf,.92), wool = std({ map:weave('#d3c9b7',.22,3) }, 1), paper = std({ map:tex(x => { fill(x,'#d9cfbf'); for (let i=0;i<9;i++) fill(x,'#b8a88d',i*64,0,2,512); },3,1) }, .95),
  cove = lit(0xffdcaa), globe = lit(0xfff0d2), soffit = std({ color:0xf1ebe0, emissive:0x2e2a24 }, 1);
leaf.side = T.DoubleSide;

// ---------- SHAPES: box(width, height, depth, material, x, y, z, corner radius) ----------
const add = (g,m,x,y,z) => { const o = new T.Mesh(g,m); o.position.set(x,y,z); o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial; S.add(o); return o; };
const box = (w,h,d,m,x,y,z,r=.015) => {
  r = Math.min(r,w/2.5,h/2.5,d/2.5);
  let g;
  if (r < .012 || Math.min(w,h,d) < .07) { g = new T.BoxGeometry(w,h,d);
    const u=g.attributes.uv, n=g.attributes.normal, p=g.attributes.position; for (let i=0;i<u.count;i++) Math.abs(n.getX(i))>.5 ? u.setXY(i,p.getZ(i),p.getY(i)) : Math.abs(n.getY(i))>.5 ? u.setXY(i,p.getX(i),p.getZ(i)) : u.setXY(i,p.getX(i),p.getY(i)); }
  else { const p=new T.Shape(),a=w/2-r,b=h/2-r,H=Math.PI/2; p.absarc(a,b,r,0,H); p.absarc(-a,b,r,H,2*H); p.absarc(-a,-b,r,2*H,3*H); p.absarc(a,-b,r,3*H,4*H);
    const big = r > .05 && !lite || photo; g = new T.ExtrudeGeometry(p,{ depth:d-2*r, bevelThickness:r, bevelSize:r*.6, bevelSegments:big?4:r>.05?3:1, curveSegments:big?5:r>.05?3:1 }); g.translate(0,0,-d/2+r); }
  if (m.map) { const u=g.attributes.uv; for (let i=0;i<u.count;i++) u.setXY(i,u.getX(i)*.6,u.getY(i)*.6); }
  return add(g,m,x,y,z); };
const cyl = (r,h,m,x,y,z,b=r) => add(new T.CylinderGeometry(r,b,h,Math.max(r,b)<.05?8:photo?48:lite?18:28),m,x,y,z);
const ball = (r,m,x,y,z) => add(new T.SphereGeometry(r,photo?32:16,photo?20:10),m,x,y,z);
const wall = (w,h,m,x,y,z,ry=0) => { const o=add(new T.PlaneGeometry(w,h),m,x,y,z); o.rotation.y=ry; o.castShadow=false; return o; };
const mat = (w,d,m,x,z,y=.03) => { box(w,.02,d,m,x,y-.008,z,.005).castShadow=false; };
const ring = (r,t,m,x,y,z) => add(new T.TorusGeometry(r,t,8,photo?100:48),m,x,y,z);

// ---------- DECOR pieces ----------
const pic = (f,size) => std({ map:tex(f,1,1,size) }, .9);
const art = [
  pic(x => { fill(x,'#ece4d6'); dot(x,'#a9745a',256,300,165,Math.PI); fill(x,'#3c514b',91,300,330,120); dot(x,'#c3a05c',350,140,52); grain(x,.05); }),
  pic(x => { fill(x,'#34475a'); dot(x,'#d3b8a4',180,200,105); dot(x,'#b8954f',330,420,145,Math.PI); fill(x,'#ece4d6',90,420,350,12); grain(x,.05); }),
  pic(x => { fill(x,'#e9e2d4'); x.strokeStyle='#3b4234'; x.lineWidth=5; x.beginPath(); x.moveTo(256,470); x.bezierCurveTo(230,330,290,230,250,60); x.stroke(); for (let i=0;i<9;i++) { const y=420-i*40,s=i%2?1:-1; x.fillStyle=i%3?'#59634a':'#8b9077'; x.beginPath(); x.ellipse(256+s*52,y-14,52-i*3,17,-s*.5,0,7); x.fill(); } grain(x,.04); }),
  pic(x => { const g=x.createLinearGradient(0,0,0,512); [[0,'#c9c3b4'],[.38,'#e2d3b8'],[.5,'#dcb98d'],[.53,'#59604f'],[.62,'#7d8673'],[.8,'#b7ad94'],[1,'#8d8069']].forEach(a=>g.addColorStop(...a)); fill(x,g); for (let i=0;i<520;i++) { const y=rnd()*512; fill(x,i%2?'#fffaf01c':'#3a302018',rnd()*512,y,30+rnd()*120,1+rnd()*3); } x.fillStyle='#4a5245'; x.beginPath(); x.moveTo(0,270); x.bezierCurveTo(120,205,190,250,290,228); x.bezierCurveTo(380,205,430,250,512,220); x.lineTo(512,282); x.lineTo(0,288); x.fill(); })];
const hang = (x,y,z,w,h,i,ry=0,f=oak) => { const n=Math.sin(ry),c=Math.cos(ry); box(w+.09,h+.09,.04,f,x,y,z,.004).rotation.y=ry; wall(w,h,art[i],x+n*.03,y,z+c*.03,ry); };
const pot = (x,y,z,m,s=1) => { cyl(.07*s,.3*s,m,x,y+.15*s,z,.12*s); cyl(.045*s,.08*s,m,x,y+.34*s,z,.07*s); };
const bowl = (x,y,z,m,s=1) => cyl(.2*s,.09*s,m,x,y+.045*s,z,.09*s);
const books = (x,y,z) => [clay,deep,mustard,navy,blush].forEach((m,i) => box(.2,.26+i%3*.04,.05,m,x,y+.14+i%3*.02,z+i*.06,.004));
const booksX = (x,y,z) => [deep,white,clay,navy].forEach((m,i) => box(.05,.25+i%3*.04,.19,m,x+i*.06,y+.13+i%3*.02,z,.004));
const stack = (x,y,z) => { box(.34,.035,.25,white,x,y+.018,z,.004); box(.3,.03,.22,clay,x,y+.05,z,.004); };
// stems in a vase
const lg = new T.CircleGeometry(.13,photo?14:6); lg.scale(.42,1.7,1);
const stems = (x,y,z,n=9,s=.45) => { for (let i=0;i<n;i++) { const a=i*2.4,r=.03+rnd()*.14; const l=add(lg,leaf,x+Math.cos(a)*r,y+.1+rnd()*.34,z+Math.sin(a)*r); l.scale.setScalar(s); l.rotation.set(rnd()-.5,a,(rnd()-.5)*1.4); } };
const plant = (x,z,s=1) => { cyl(.28*s,.55*s,white,x,.28*s,z,.21*s); cyl(.26*s,.02,dark,x,.55*s,z); const n=lite?46:80; for (let i=0;i<n;i++) { const a=i*2.4,r=(.08+rnd()*.42)*s,l=add(lg,leaf,x+Math.cos(a)*r,(.72+rnd()*1.15)*s,z+Math.sin(a)*r); l.scale.setScalar(s*1.1); l.rotation.set(rnd()-.5,a,(rnd()-.5)*1.5); } };
const mouldX = (x,y,z,w,h,m) => { [h/2,-h/2].forEach(d => box(.035,.035,w,m,x,y+d,z)); [w/2,-w/2].forEach(d => box(.035,h,.035,m,x,y,z+d)); };
const curtain = (x,z0,n,m,h=3.45) => { for (let i=0;i<n;i++) cyl(.055+(i%3)*.012,h,m,x+(i%2)*.04,h/2+.03,z0+i*.095); };
const lamp = (x,y,z,h,m=brass,s=1) => { cyl(.13*s,.03,dark,x,y+.015,z); cyl(.012,h,m,x,y+h/2,z); cyl(.13*s,.24*s,globe,x,y+h,z,.19*s); };

// ---------- SHELL: floor, ceiling, walls ----------
add(new T.PlaneGeometry(14,37), std({ map:tex(planks(16,45,true),4,10,lite?512:1024) }, .42), 0,0,-9.5).rotation.x = -Math.PI/2;
const ceiling = add(new T.PlaneGeometry(14,37), std({ color:0xf3efe7, emissive:0x4a463f }, 1), 0,3.8,-9.5); ceiling.rotation.x = Math.PI/2; ceiling.castShadow = false;
box(.2,4,34,plaster,-7,2,-10.4,0); box(.2,4,34,plaster,7,2,-10.4,0);
[-6,-13.9].forEach(z => { [-4.6,4.6].forEach(x => box(4.8,3.8,.22,plaster,x,1.9,z,0)); box(4.4,.6,.22,plaster,0,3.5,z,0); });
// oak lining around both wide openings
[-6,-13.9].forEach(z => { [-2.19,2.19].forEach(x => box(.05,3.2,.3,oak,x,1.6,z)); box(4.4,.05,.3,oak,0,3.2,z); });
// front wall with the entrance door
box(14,4,.2,plaster,0,2,6.6,0); wall(13.8,3.75,greige,0,1.9,6.49,Math.PI); box(1.15,2.45,.06,oak,2.6,1.22,6.46,.01); box(1.35,.07,.1,dark,2.6,2.5,6.45); [1.96,3.24].forEach(x => box(.07,2.5,.1,dark,x,1.25,6.45)); box(.03,.9,.03,brass,2.15,1.15,6.4); box(1.6,.06,.36,oak,-1.2,.82,6.28,.01); [-1.9,-.5].forEach(x => box(.04,.8,.32,dark,x,.4,6.28)); pot(-1.7,.85,6.28,clay); stems(-1.7,1.16,6.28,11,.55); hang(-1.1,1.8,6.45,.9,1.1,2,Math.PI);
[-6.86,6.86].forEach(x => box(.05,.1,33,white,x,.05,-10.4));

// ---------- LIVING ROOM ----------
const rug = (w,d,x,z,edge='#6b6754') => { const m = pic(c => { fill(c,'#cfc5b2'); c.strokeStyle=edge; c.lineWidth=5; c.strokeRect(26,26,460,460); c.lineWidth=1.6; c.strokeRect(38,38,436,436); for (let i=0;i<9;i++) for (let j=0;j<9;j++) { c.strokeStyle='#b9ab9166'; c.lineWidth=2; const u=64+i*48,v=64+j*48; c.beginPath(); c.moveTo(u,v-20); c.lineTo(u+20,v); c.lineTo(u,v+20); c.lineTo(u-20,v); c.closePath(); c.stroke(); } grain(c,.13); }); const o=wall(w,d,m,x,.04,z); o.rotation.x=-Math.PI/2; mat(w,d,wool,x,z,.03); };
rug(5,4.8,-4.1,-2.2);
wall(6.2,3.75,accent,-6.885,1.9,-2.8,Math.PI/2);
mouldX(-6.86,2,-2.3,3.4,2.6,accent); mouldX(-6.86,2,-4.9,1,2.6,accent); mouldX(-6.86,2,-.1,.62,2.6,accent);
hang(-6.82,2.15,-4.9,.62,.86,2,Math.PI/2); hang(-6.82,2.15,-.1,.38,.54,1,Math.PI/2);
hang(-6.83,2.2,-2.3,2.1,1.4,3,Math.PI/2,dark);
box(1.25,.3,3.9,linen,-5.9,.3,-2.3,.1); box(.3,.85,4.1,linen,-6.55,.6,-2.3,.14);
[-3.6,-2.3,-1].forEach(z => { box(1.1,.22,1.24,linen,-5.8,.55,z,.1); box(.25,.55,1.2,linen,-6.25,.9,z,.12).rotation.z = .18; });
[-4.4,-.2].forEach(z => box(1.25,.55,.28,linen,-5.9,.45,z,.12));
[[-3.75,chair],[-3.2,accent],[-1.35,white],[-.85,chair]].forEach(([z,m]) => box(.17,.44,.46,m,-6.02,.9,z,.085).rotation.z = .24);

cyl(.85,.08,trav,-3.7,.4,-2); cyl(.5,.36,trav,-3.7,.18,-2); cyl(.42,.07,oak,-2.75,.52,-2.75); cyl(.3,.48,oak,-2.75,.24,-2.75,.34);
stack(-3.5,.44,-1.75); pot(-3.95,.44,-2.2,dark,.8); stems(-3.95,.72,-2.2); bowl(-2.75,.555,-2.75,clay,.7);
// armchair
[[-3.3,.35]].forEach(([x,z]) => { box(.95,.26,.9,chair,x,.4,z,.1); box(.98,.72,.2,chair,x,.78,z+.42,.1); [-.54,.54].forEach(a => box(.15,.5,.92,chair,x+a,.52,z,.07)); [-.4,.4].forEach(a => [-.32,.36].forEach(b => cyl(.022,.28,dark,x+a,.14,z+b))); box(.42,.36,.15,linen,x,.72,z+.24,.07).rotation.x = -.2; });
lamp(-6.3,0,-5.3,1.65,brass,1.35); box(.5,.5,.5,oak,-6.35,.28,.42,.02); lamp(-6.35,.53,.42,.42,brass,.95);
// daylight window with curtains
wall(2.5,2.5,lit(0xf2f6f8),-6.885,1.85,2.2,Math.PI/2); [1,2.2,3.4].forEach(z => box(.06,2.5,.05,dark,-6.86,1.85,z)); [.62,3.1].forEach(y => box(.06,.05,2.45,dark,-6.86,y,2.2));
curtain(-6.72,.55,9,sheer); curtain(-6.72,3.2,9,sheer); curtain(-6.66,4,6,linen); box(.04,.04,4.6,brass,-6.7,3.5,2.3);
plant(-6.15,1.35,1.02);
// globe pendants
[[-3.7,2.7,-2.1],[-3.3,2.45,-1.7],[-4.1,2.92,-1.75]].forEach(([x,y,z]) => { cyl(.006,3.8-y,dark,x,(3.8+y)/2,z); ball(.14,globe,x,y,z); cyl(.04,.07,brass,x,y+.16,z); });

// ---------- TV UNIT ----------
const slab = std({ map:tex(marbleDraw('#c2bbb0','82,74,66'),1,1) }, .3);
wall(6.6,3.75,greige,6.885,1.9,-2.6,-Math.PI/2);
box(.1,3.75,3.6,slab,6.85,1.9,-2.5,0); [-3.7,-1.3].forEach(z => box(.02,3.7,.012,brass,6.795,1.9,z));
box(.03,3.7,.03,cove,6.83,1.9,-.67); box(.03,3.7,.03,cove,6.83,1.9,-4.33);
box(.05,1.32,2.36,black,6.75,1.95,-2.5,.005); box(.5,.36,4.6,front,6.58,.5,-2.5,.02); [-3.65,-2.5,-1.35].forEach(z => box(.005,.34,.008,dark,6.327,.5,z)); box(.54,.04,4.66,stone,6.57,.7,-2.5); box(.42,.02,4.4,cove,6.6,.305,-2.5);
box(.22,.07,1,dark,6.6,.755,-2.5,.02); pot(6.6,.72,-.65,dark,1.15); stems(6.6,1.1,-.65,12,.55); bowl(6.58,.72,-4.1,clay,.9); stack(6.55,.72,-1.05);
// slatted panels either side, shelves
for (let z=-5.75;z<-4.4;z+=.1) box(.05,3.75,.05,oak,6.86,1.9,z,.004);
for (let z=-.6;z<.75;z+=.1) box(.05,3.75,.05,oak,6.86,1.9,z,.004);
[1.35,2,2.65].forEach((y,i) => { box(.28,.04,1.1,front,6.72,y,.1); box(.02,.012,1.06,cove,6.82,y-.026,.1); i%2 ? (pot(6.7,y,-.2,clay,.8),stack(6.7,y+.02,.3)) : books(6.72,y,-.1); });
box(.3,.04,1,front,6.71,1.45,-5.05); pot(6.7,1.47,-5.2,mustard,.85); hang(6.8,2.35,-5.05,.6,.8,2,-Math.PI/2);

// ---------- DIVIDER, living side ----------
box(4.5,3.75,.03,col(0x8a7258,.6),-4.5,1.9,-5.88,0);
for (let x=-6.7;x<-2.3;x+=.12) box(.07,3.75,.06,oak,x,1.9,-5.85,.004);
const arch = new T.Shape(); arch.moveTo(-.8,0); arch.lineTo(-.8,1.9); arch.absarc(0,1.9,.8,Math.PI,0,true); arch.lineTo(.8,0);
wall(4.7,3.75,sandwall,4.6,1.9,-5.885); add(new T.ShapeGeometry(arch,32),feature,4.4,.3,-5.87).castShadow = false;
[.9,1.5,2.1].forEach((y,i) => { box(1.5,.04,.25,oak,4.4,y,-5.75); box(1.4,.012,.02,cove,4.4,y-.027,-5.83); pot(4.0,y,-5.74,[clay,white,mustard][i],.85); i===1 ? booksX(4.7,y,-5.75) : bowl(4.8,y+.02,-5.74,i?white:blush,.7); });
// console and chair by the arch
plant(6.3,-5.2,.8);

// ---------- KITCHEN ----------
wall(7.6,3.75,sandwall,-6.89,1.9,-10,Math.PI/2);
for (let i=0;i<5;i++) { const z=-9-i*.95; box(.85,.42,.93,cab,-6.45,.66,z,.008); box(.85,.42,.93,cab,-6.45,.23,z,.008); [.83,.4].forEach(y => box(.02,.015,.42,brass,-6.01,y,z)); if (i!==2) box(.4,.95,.93,front,-6.68,2.55,z,.008); }
box(.95,.05,4.85,stone,-6.42,.92,-10.9); box(.03,1.08,4.85,stone,-6.87,1.5,-10.9,0); box(.03,.02,4.7,cove,-6.52,2.065,-10.9);
box(.5,.5,.9,dark,-6.62,2.3,-10.9,.02); box(.3,1.2,.4,dark,-6.7,3.1,-10.9); box(.58,.012,.8,black,-6.42,.95,-10.9); [-.2,.2].forEach(a => [-.13,.13].forEach(b => ring(.08,.005,dark,-6.42+b,.957,-10.9+a).rotation.x = Math.PI/2));
// sink and tap, jars, board
box(.5,.015,.7,dark,-6.42,.948,-12.3); cyl(.014,.36,brass,-6.72,1.12,-12.3); box(.22,.02,.02,brass,-6.62,1.3,-12.3);
[-9.0,-9.22,-9.46].forEach((z,i) => { cyl(.075,.2+i*.05,[clay,white,deep][i],-6.6,1.05+i*.025,z); cyl(.078,.02,oak,-6.6,1.16+i*.05,z); }); box(.03,.42,.3,oak,-6.8,1.16,-9.85,.01).rotation.z = -.14; pot(-6.6,.945,-13.05,white,.7); stems(-6.6,1.18,-13.05,9,.4);
// tall unit with built-in oven, open shelves
box(.72,2.95,1.1,cab,-6.53,1.48,-7.9,.008); box(.02,.58,.6,black,-6.16,1.35,-7.9); box(.03,.02,.5,brass,-6.14,1.68,-7.9); [.75,2.2].forEach(y => box(.005,.008,1.08,dark,-6.168,y,-7.9));
[1.4,2,2.6].forEach((y,i) => { box(.3,.04,.6,oak,-6.72,y,-13.45); pot(-6.7,y,-13.5,i%2?clay:white,.75); });
// island
box(1,.86,2.3,oak,-3.6,.45,-11,.01); for (let z=-12.1;z<-9.85;z+=.1) box(.03,.8,.05,oak,-3.09,.45,z,.004); box(1.4,.06,2.7,stone,-3.5,.92,-11,.01); box(.06,.88,2.7,stone,-4.17,.46,-11,0);
[-10.3,-11,-11.7].forEach(z => { cyl(.2,.06,chair,-2.6,.7,z); cyl(.02,.68,dark,-2.6,.34,z); cyl(.17,.02,dark,-2.6,.012,z); ring(.14,.01,brass,-2.6,.3,z).rotation.x = Math.PI/2; });
[-10.2,-11,-11.8].forEach(z => { cyl(.05,.3,brass,-3.6,2.3,z,.15); ball(.05,globe,-3.6,2.16,z); cyl(.006,1.4,dark,-3.6,3.1,z); });
bowl(-3.5,.95,-11.5,oak,1.15); for (let i=0;i<6;i++) ball(.065,i%2?mustard:clay,-3.5+Math.cos(i)*.1,1.07,-11.5+Math.sin(i)*.1); pot(-3.6,.95,-10.35,white,.9); stems(-3.6,1.24,-10.35,11,.55);
wall(1,3.4,std({ map:weave('#b9ab93',.25,3) },1),-5.2,.035,-11).rotation.x = -Math.PI/2;
// back of the dividers, seen from the kitchen and wardrobe
[-4.6,4.6].forEach((x,i) => { wall(4.8,3.75,paper,x,1.9,-6.12,Math.PI); box(2.2,.7,.45,i?front:oak,x,.45,-6.38,.02); box(2.24,.04,.48,trav,x,.82,-6.4); hang(x,2.05,-6.17,1.1,1.1,i*2,Math.PI); pot(x-.7,.84,-6.4,clay); stems(x-.7,1.15,-6.4,11,.55); booksX(x+.6,.84,-6.45); });
// side wall: warm panel, lit shelves
wall(4.7,3.75,clay,-4.55,1.9,-13.77); for (let x=-6.8;x<-5.2;x+=.12) box(.06,3.7,.04,oak,x,1.85,-13.74,.004);
[1.2,1.8,2.4].forEach((y,i) => { box(1.4,.04,.26,oak,-4.3,y,-13.63); box(1.36,.012,.02,cove,-4.3,y-.026,-13.72); pot(-4.75,y,-13.62,i%2?white:deep,.85); i===1 ? bowl(-4,y+.02,-13.62,white,.75) : booksX(-4.2,y,-13.64); }); hang(-2.95,1.8,-13.72,.8,1.1,1);

// ---------- WARDROBE ----------
wall(7.6,3.75,greige,6.89,1.9,-10,-Math.PI/2);
for (let i=0;i<5;i++) { const z=-9-i; if (i===2) continue; box(.72,3.5,.98,i%2?oak:front,6.55,1.78,z,.008); box(.025,1.1,.02,brass,6.17,1.5,z+(i<2?-.4:.4)); box(.004,.008,.96,dark,6.188,2.75,z); }
// open centre bay with lit shelves and hanging rail
box(.03,3.5,.98,cab,6.88,1.78,-11,0); [.06,3.5].forEach(y => box(.72,.05,.98,oak,6.55,y,-11)); [.5,.85,2.6,3.05].forEach(y => { box(.66,.03,.96,oak,6.57,y,-11); box(.02,.012,.9,cove,6.26,y-.022,-11); }); cyl(.012,.95,brass,6.5,2.45,-11).rotation.x = Math.PI/2;
[linen,navy,white,clay,deep,linen,chair].forEach((m,i) => box(.42,.95+i%3*.12,.05,m,6.5,1.9-i%3*.06,-11.36+i*.12,.02)); [0,1].forEach(i => box(.3,.14,.36,[white,blush][i],6.5,.6+i*.35,-11.22+i*.4,.05)); box(.3,.2,.4,chair,6.5,2.72,-11.1,.04);
wall(3,3.8,pic(x => { fill(x,'#c8bca7'); grain(x,.18); fill(x,'#a8977b',0,0,512,10); fill(x,'#a8977b',0,502,512,10); }),3.9,.035,-11).rotation.x = -Math.PI/2; mat(3,3.8,wool,3.9,-11,.028);
box(.62,.3,1.5,chair,4.6,.37,-11,.1); [-.6,.6].forEach(a => [-.2,.2].forEach(b => cyl(.018,.24,brass,4.6+b,.12,-11+a)));
// dresser with round mirror
box(.5,.7,1.5,oak,6.6,.45,-7.5,.02); [.28,.62].forEach(y => box(.005,.008,1.48,dark,6.348,y,-7.5)); box(.54,.04,1.54,trav,6.6,.82,-7.5); ring(.55,.02,brass,6.84,1.75,-7.5).rotation.y = Math.PI/2; wall(1,1,mirror,6.855,1.75,-7.5,-Math.PI/2).geometry = new T.CircleGeometry(.54,48); pot(6.55,.84,-7,blush,.9); stems(6.55,1.12,-7,9,.45); lamp(6.6,.84,-8.05,.42,brass,.9);
// panelled side wall
wall(4.8,3.75,paper,4.6,1.9,-13.78); hang(4.3,2.05,-13.72,1.1,1.3,2); box(1.8,.45,.45,oak,4.3,.3,-13.55,.02); pot(3.7,.52,-13.55,clay,1.1); booksX(4.8,.52,-13.6);

// ---------- DINING ----------
// back wall with a doorway to the bedroom
box(10.6,4,.2,plaster,-1.7,2,-20,0); box(1.2,4,.2,plaster,6.4,2,-20,0); box(2.2,1.2,.2,plaster,4.7,3.2,-20,0); [3.6,5.8].forEach(x => box(.06,2.62,.32,oak,x,1.31,-20)); box(2.26,.06,.32,oak,4.7,2.6,-20);
wall(10.48,3.75,feature,-1.66,1.9,-19.89); wall(1.14,3.75,feature,6.36,1.9,-19.89); wall(2.3,1.2,feature,4.7,3.2,-19.888);
[[10.46,-1.66],[1.12,6.38]].forEach(([w,x]) => { box(w,1,.04,oak,x,.5,-19.87,0); box(w,.03,.08,brass,x,1.02,-19.85); }); for (let x=-6.8;x<6.8;x+=.14) if (x<3.5||x>5.9) box(.07,.96,.03,oak,x,.49,-19.83,.004);
hang(0,2.15,-19.82,2.2,1.4,3,0,dark);
rug(4.8,3.4,0,-17,'#4d5a52');
box(2.8,.06,1.25,oak,0,.76,-17,.02); [-.95,.95].forEach(x => { box(.08,.72,.95,dark,x,.37,-17,.01); }); box(1.9,.06,.06,dark,0,.2,-17);
[-.9,0,.9].forEach(x => [-1,1].forEach(n => { box(.52,.1,.5,linen,x,.48,-17+n*.92,.04); box(.54,.44,.08,linen,x,.82,-17+n*1.17,.04).rotation.x = n*.1; [-.2,.2].forEach(a => [-.2,.2].forEach(b => cyl(.015,.45,dark,x+a,.22,-17+n*.95+b))); }));
[-.9,0,.9].forEach(x => [-1,1].forEach(n => { cyl(.15,.012,white,x,.797,-17+n*.4); cyl(.1,.012,stone,x,.808,-17+n*.4); cyl(.03,.11,glass,x+.22,.85,-17+n*.28); }));
box(1.5,.008,.3,wool,0,.795,-17,.002); pot(0,.8,-17,clay,1); stems(0,1.1,-17,16,.65); [-.35,.35].forEach(x => { cyl(.012,.2,brass,x,.9,-17); cyl(.012,.14,white,x,1.06,-17); });
[[.8,2.75],[.52,2.45]].forEach(([r,y]) => { ring(r,.022,brass,0,y,-17).rotation.x = Math.PI/2; ring(r,.01,globe,0,y-.02,-17).rotation.x = Math.PI/2; [0,2.1,4.2].forEach(a => cyl(.004,3.8-y,dark,Math.cos(a)*r,(3.8+y)/2,-17+Math.sin(a)*r)); });
box(2.4,.72,.45,oak,-4.6,.46,-19.58,.02); for (let x=-5.75;x<-3.4;x+=.08) box(.04,.66,.02,oak,x,.46,-19.35,.004); box(2.44,.03,.48,stone,-4.6,.835,-19.58); pot(-5.4,.85,-19.58,blush,1.2); stems(-5.4,1.25,-19.58,13,.6); booksX(-4.5,.85,-19.6); lamp(-3.7,.85,-19.58,.5,brass,1.1); hang(-4.6,1.95,-19.82,.9,1.05,0);
// glass-front crockery unit on the side wall
box(.45,2.5,2.2,cab,-6.65,1.3,-16.8,.01); [.95,1.4,1.85,2.3].forEach(y => { box(.02,.012,2,cove,-6.42,y-.03,-16.8); box(.05,.02,2.05,oak,-6.42,y,-16.8); [-.7,-.2,.35,.75].forEach((a,i) => i%2 ? bowl(-6.38,y+.01,-16.8+a,white,.45) : pot(-6.38,y+.01,-16.8+a,[clay,white,mustard][(i+y*10|0)%3],.5)); }); [-17.9,-16.8,-15.7].forEach(z => box(.17,1.78,.035,cab,-6.36,1.62,z,.004)); [.74,2.5].forEach(y => box(.17,.04,2.235,cab,-6.36,y,-16.8,.004)); box(.45,.72,2.235,cab,-6.55,.38,-16.8,.006); box(.01,1.7,2.1,glass,-6.28,1.62,-16.8,0);
wall(5.7,3.75,sandwall,6.885,1.9,-16.9,-Math.PI/2); [-18.3,-16.9,-15.5].forEach((z,i) => hang(6.85,1.8,z,.85,1.15,[2,0,1][i],-Math.PI/2)); wall(5.7,3.75,sandwall,-6.885,1.9,-16.9,Math.PI/2);
plant(6.4,-14.6,.85); plant(-6.3,-19.2,.8);

// ---------- BEDROOM ----------
box(.2,4,7,plaster,-2.1,2,-23.6,0); box(9.2,4,.2,plaster,2.5,2,-27.1,0);
wall(9,3.75,accent,2.5,1.9,-26.98); [-1.2,6.1].forEach(x => { [.9,3.2].forEach(y => box(1.1,.03,.03,accent,x,y,-26.96)); [-.55,.55].forEach(a => box(.03,2.3,.03,accent,x+a,2.05,-26.96)); });
for (let x=-.42;x<5.4;x+=.1) box(.055,3.75,.04,oak,x,1.9,-26.95,.004); for (let i=0;i<9;i++) box(.5,1.15,.14,linen,.3+i*.52,1,-26.86,.05);
box(2.15,.28,2.3,oak,2.4,.24,-25.65,.03); box(2,.24,2.15,white,2.4,.48,-25.65,.09); box(2.14,.14,1.55,linen,2.4,.6,-25.32,.06); box(2.16,.09,.5,chair,2.4,.665,-24.95,.04); box(2.06,.06,.3,white,2.4,.655,-26.15,.03);
[1.9,2.9].forEach(x => { box(.8,.5,.17,white,x,.87,-26.56,.08).rotation.x = -.35; box(.62,.42,.15,linen,x,.84,-26.34,.07).rotation.x = -.42; }); box(.62,.32,.13,accent,2.4,.8,-26.13,.06).rotation.x = -.45;
[.82,3.98].forEach(x => { box(.62,.4,.48,oak,x,.38,-26.6,.02); box(.005,.005,.46,dark,x,.4,-26.36); box(.64,.03,.5,stone,x,.595,-26.6); cyl(.006,2.1,dark,x,2.75,-26.55); cyl(.06,.26,globe,x,1.62,-26.55,.09); cyl(.03,.08,brass,x,1.78,-26.55); }); stack(.78,.61,-26.55); pot(4.0,.61,-26.6,clay,.65); stems(4.0,.82,-26.6,8,.38);
rug(4.6,3.2,2.4,-24.7,'#7c735f'); box(1.5,.18,.5,linen,2.4,.45,-23.95,.07); [-.62,.62].forEach(a => [-.17,.17].forEach(b => cyl(.016,.36,dark,2.4+a,.18,-23.95+b)));
// bedroom window, curtains, reading chair
wall(2.9,2.5,lit(0xf2f6f8),-1.985,1.85,-23.7,Math.PI/2); [-25.1,-23.7,-22.3].forEach(z => box(.05,2.5,.05,dark,-1.97,1.85,z)); curtain(-1.85,-25.9,9,sheer); curtain(-1.85,-22.75,9,sheer); curtain(-1.8,-26.6,7,linen); curtain(-1.8,-21.75,7,linen); box(.04,.04,5.8,brass,-1.84,3.5,-24);
box(.85,.24,.8,chair,-.7,.4,-22.6,.1); box(.2,.65,.85,chair,-1.08,.72,-22.6,.1); [-.42,.42].forEach(a => box(.85,.42,.13,chair,-.7,.5,-22.6+a,.06)); [-.3,.3].forEach(a => [-.3,.3].forEach(b => cyl(.02,.28,dark,-.7+a,.14,-22.6+b))); cyl(.22,.03,trav,-.45,.5,-23.5); cyl(.015,.5,dark,-.45,.25,-23.5); cyl(.15,.02,dark,-.45,.012,-23.5); stack(-.45,.515,-23.5); plant(-1.35,-21.1,.8);
// sliding wardrobe and dresser on the right
box(.62,2.9,3,front,6.58,1.48,-25.3,.01); [-26.3,-24.3].forEach(z => box(.02,2.8,.96,oak,6.265,1.48,z,.004)); box(.02,2.8,.98,mirror,6.265,1.48,-25.3,0); [-25.8,-24.8].forEach(z => box(.03,2.82,.02,brass,6.26,1.48,z)); box(.6,.8,3,sandwall,6.6,3.35,-25.3,0);
box(.5,.72,1.5,oak,6.62,.44,-22.4,.02); box(.54,.03,1.54,stone,6.61,.82,-22.4); hang(6.86,1.85,-22.4,.9,1.2,0,-Math.PI/2); lamp(6.62,.835,-22.95,.45,brass,.95); pot(6.62,.835,-21.95,white,.85); stems(6.62,1.1,-21.95,10,.5);

// ---------- CEILING DESIGN: dropped border, warm coves, slats, downlights ----------
[[5,-5.85],[-6.15,-13.75],[-14.05,-19.85]].forEach(([a,b]) => { const d=a-b,m=(a+b)/2; [[1.1,d,-6.35,m],[1.1,d,6.35,m],[11.6,.6,0,a-.3],[11.6,.6,0,b+.3],[.04,d-1.2,-5.78,m],[.04,d-1.2,5.78,m],[11.5,.04,0,a-.62],[11.5,.04,0,b+.62]].forEach(([w,l,x,z],i) => box(w,i<4?.14:.03,l,i<4?soffit:cove,x,i<4?3.68:3.76,z,0).castShadow=false); });
[[.9,6.8,-1.6,-23.5],[.9,6.8,6.5,-23.5],[7.3,.7,2.45,-26.65],[7.3,.6,2.45,-20.4]].forEach(([w,l,x,z]) => box(w,.14,l,soffit,x,3.68,z,0).castShadow=false); [[-1.13,5.6],[6.03,5.6]].forEach(([x,l]) => box(.04,.03,l,cove,x,3.76,-23.5).castShadow=false); [-26.28,-20.72].forEach(z => box(7.1,.03,.04,cove,2.45,3.76,z).castShadow=false);
[[-2.3,6],[-10,4.6]].forEach(([z,len]) => { for (let x=-2.1;x<=2.11;x+=.21) box(.06,.09,len,oak,x,3.74,z,.004).castShadow=false; [-2.5,2.5].forEach(x => box(.05,.03,len,cove,x,3.77,z).castShadow=false); });

if (extras) extras({ T,S,rnd,tex,fill,dot,grain,pic,std,col,lit,add,box,cyl,ball,wall,mat,ring,rug,hang,pot,bowl,books,booksX,stack,stems,plant,curtain,lamp,planks,marbleDraw,weave,m:{oak,linen,cab,front,accent,chair,feature,plaster,white,dark,brass,black,stone,trav,leaf,mirror,glass,sheer,clay,deep,mustard,blush,navy,greige,sandwall,wool,paper,cove,globe,slab,soffit} });

// ---------- LIGHTS ----------
S.add(new T.HemisphereLight(0xfffaf2,0x8a7458,.42));
const sun = new T.DirectionalLight(0xffe2bd,.85); sun.position.set(5,11,6); sun.target.position.set(-1,0,-9); S.add(sun,sun.target); sun.castShadow = true;
Object.assign(sun.shadow.camera,{ left:-20,right:20,top:18,bottom:-18,near:.5,far:50 }); sun.shadow.mapSize.setScalar(lite?2048:4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = lite?2:5;
const lampSpots = [[-4,-2],[3.6,-2.5],[-4,-11],[4,-11],[0,-17],[2.6,-24]].map(a => new T.Vector3(a[0],3,a[1]));
lampSpots.forEach(p => { const d=add(new T.CircleGeometry(.08,20),globe,p.x,3.79,p.z); d.rotation.x=Math.PI/2; });
// Phones get three lamps that move to the rooms nearest the camera; computers get all six
const LAMP = .38, lamps = lampSpots.slice(0,lite?3:6).map(p => { const l=new T.PointLight(0xffd8ab,LAMP,9,2); l.position.copy(p); S.add(l); return l; });
const relight = cam => { if (!lite) return; const near = lampSpots.map(p => ({ p, d:p.distanceTo(cam.position) })).sort((a,b) => a.d-b.d), edge = near[3].d; lamps.forEach((l,i) => { l.position.copy(near[i].p); l.intensity = LAMP*Math.min(1,(edge-near[i].d)/1.5); }); };

// Soft contact shadows under furniture (the photos use real soft light instead)
if (!photo) { const blob = tex(x => { const g=x.createRadialGradient(256,256,40,256,256,256); g.addColorStop(0,'rgba(20,12,4,.42)'); g.addColorStop(1,'rgba(20,12,4,0)'); fill(x,g); },1,1,128), soft = new T.MeshBasicMaterial({ map:blob, transparent:true, depthWrite:false });
  [[-5.8,-2.3,2.8,5.4],[-3.5,-2.1,2.8,2.6],[-3.3,.4,1.8,1.7],[6.4,-2.5,1.6,5.6],[-6.3,-11,2.2,6.4],[-3.5,-11,2.2,3.8],[6.4,-11,1.9,6.4],[4.6,-11,1.3,2.2],[0,-17,4.4,3.6],[2.4,-25.5,3.4,4],[2.4,-23.95,2,.9],[-.7,-22.6,1.5,1.5]].forEach(([x,z,w,d]) => { const o=wall(w,d,soft,x,.055,z); o.rotation.x=-Math.PI/2; }); }

// ---------- MERGE: join everything that shares a material, so the graphics chip gets ~100 jobs instead of ~1,000 ----------
const groups = new Map();
S.updateMatrixWorld(true);
S.children.filter(o => o.isMesh).forEach(o => { const z=o.position.z, zone=o.position.x>20?'x'+Math.round(o.position.x/30):z>-5.95?0:z>-13.85?1:z>-20?2:3, k=[o.material.uuid,zone,o.castShadow].join(); (groups.get(k)||groups.set(k,[]).get(k)).push(o); S.remove(o); });
groups.forEach(list => {
  let nv=0,ni=0; list.forEach(o => { const g=o.geometry; nv+=g.attributes.position.count; ni+=g.index?g.index.count:g.attributes.position.count; });
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new (nv>65535?Uint32Array:Uint16Array)(ni); let v=0,i=0;
  const a=new T.Vector3(),nm=new T.Matrix3();
  list.forEach(o => { const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv; nm.getNormalMatrix(o.matrixWorld);
    for (let k=0;k<p.count;k++) { a.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld).toArray(P,(v+k)*3); a.fromBufferAttribute(n,k).applyMatrix3(nm).normalize().toArray(N,(v+k)*3); U[(v+k)*2]=u.getX(k); U[(v+k)*2+1]=u.getY(k); }
    if (g.index) for (let k=0;k<g.index.count;k++) I[i++]=g.index.getX(k)+v; else for (let k=0;k<p.count;k++) I[i++]=v+k; v+=p.count; });
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(P,3)); g.setAttribute('normal',new T.BufferAttribute(N,3)); g.setAttribute('uv',new T.BufferAttribute(U,2)); g.setIndex(new T.BufferAttribute(I,1));
  const m=new T.Mesh(g,list[0].material); m.castShadow=list[0].castShadow; m.receiveShadow=list[0].receiveShadow; m.matrixAutoUpdate=false; S.add(m); });

// Repaint named materials with a look from the data file, e.g. { cab:'#34342f' }
const named = { cab,front,oak,linen,accent,chair,feature,stone }, original = Object.fromEntries(Object.entries(named).map(([k,m]) => [k,m.color.clone()]));
const paint = look => Object.entries(named).forEach(([k,m]) => look[k] ? m.color.set(look[k]).convertSRGBToLinear() : m.color.copy(original[k]));
return { scene:S, sun, lamps, relight, paint };
};

// Shared drawing settings
window.setupRenderer = function (R) { R.outputEncoding=THREE.sRGBEncoding; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=1; R.shadowMap.enabled=true; };

// CAMERA PATH. One entry per stop in the walkthrough, in the same order as src/data/walk.js.
// at = where you stand, look = what you look at, via = points passed on the way to this stop
window.STOPS = [
  { at:[1.2,1.6,4.8],    look:[-2.4,1.15,-4] },
  { at:[.2,1.5,1.5],     look:[-5.4,1,-3] },
  { at:[-.9,1.5,-1.7],   look:[6.8,1.3,-2.6] },
  { at:[.6,1.55,-7.4],   look:[-6,1.1,-11.2], via:[{ at:[0,1.55,-4.6], look:[0,1.3,-12] }] },
  { at:[-.9,1.55,-9],    look:[6.5,1.45,-11.2] },
  { at:[.3,1.6,-13.1],   look:[0,1.15,-18] },
  { at:[5.1,1.6,-20.9],  look:[1.7,1,-26.2], via:[{ at:[3.3,1.6,-16], look:[4.3,1.3,-21] },{ at:[4.6,1.6,-19], look:[3.4,1.2,-25] }] },
];
