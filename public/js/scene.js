
// If 3D is not supported, the rest of the site still works
try{

// Renderer: draws the 3D room on the canvas
const T=THREE,R=new T.WebGLRenderer({canvas:$('c'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.1,80);S.background=new T.Color(0xd9d4ca);

// A simple bright surrounding that creates soft reflections
const env=new T.Scene();env.background=new T.Color(0x8d877d);[[0,6,0,8,.1,8],[8,2,0,.1,4,6]].forEach(([x,y,z,w,h,d])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:0xfff6e8}));m.position.set(x,y,z);env.add(m)});
S.environment=new T.PMREMGenerator(R).fromScene(env,.04).texture;

// Textures drawn in code: wood, marble and fabric
const tex=(draw,rx,ry)=>{const c=document.createElement('canvas');c.width=c.height=512;draw(c.getContext('2d'));
const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const grain=(x,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${a})`;x.fillRect(Math.random()*512,Math.random()*512,2,2)}};
const wood=(rx,ry)=>tex(x=>{for(let i=0;i<8;i++){x.fillStyle=`hsl(31,32%,${50+Math.random()*9}%)`;x.fillRect(i*64,0,64,512);x.fillStyle='#0003';x.fillRect(i*64,0,1,512);x.fillRect(i*64,Math.random()*512,64,1);for(let j=0;j<22;j++){x.strokeStyle='rgba(70,45,20,.12)';x.beginPath();
const u=i*64+Math.random()*64;x.moveTo(u,0);x.bezierCurveTo(u+6,170,u-6,340,u,512);x.stroke()}}},rx,ry);
const marble=tex(x=>{x.fillStyle='#e9e6e0';x.fillRect(0,0,512,512);for(let i=0;i<14;i++){let u=Math.random()*512,v=0;x.strokeStyle=`rgba(110,105,100,${.08+Math.random()*.2})`;x.lineWidth=Math.random()*2;x.beginPath();x.moveTo(u,v);while(v<512){u+=Math.random()*50-20;v+=20;x.lineTo(u,v)}x.stroke()}},1,1);
const weave=c=>tex(x=>{x.fillStyle=c;x.fillRect(0,0,512,512);grain(x,26000,.09)},2,2);

// Materials (surface colour, shine and metal)
const std=(o,r=.75,m=0)=>new T.MeshStandardMaterial(Object.assign({roughness:r,metalness:m,envMapIntensity:.45},o));
const col=(h,r,m)=>std({color:new T.Color(h).convertSRGBToLinear()},r,m);
const plaster=std({map:weave('#e7e2d8')},.95),linen=std({map:tex(x=>{x.fillStyle='#cdbb9c';x.fillRect(0,0,512,512);for(let i=0;i<9000;i++){x.fillStyle=['#e9dcc3','#b39f7e','#d8c7a8'][i%3];x.beginPath();x.arc(Math.random()*512,Math.random()*512,2+Math.random()*4,0,7);x.fill()}},1.6,1.6)},1),sage=col(0x5d5e62,.18,.25),dark=col(0x2b2a27,.35,.6),brass=col(0xa58a5c,.28,.9),oak=std({map:wood(1,1)},.5),stone=std({map:marble},.18),black=col(0x07090c,.08,.3),white=col(0xe8e4dc,.45),leaf=col(0x4c6340,.6);leaf.side=T.DoubleSide;

// Helpers that add shapes. box() takes width, height, depth, material, x, y, z
const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;S.add(o);return o};
// rounded box
const box=(w,h,d,m,x,y,z,r=.015)=>{r=Math.min(r,w/2.5,h/2.5,d/2.5);
const p=new T.Shape(),a=w/2-r,b=h/2-r;p.absarc(a,b,r,0,Math.PI/2);p.absarc(-a,b,r,Math.PI/2,Math.PI);p.absarc(-a,-b,r,Math.PI,Math.PI*1.5);p.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);
const g=new T.ExtrudeGeometry(p,{depth:d-2*r,bevelThickness:r,bevelSize:r*.6,bevelSegments:4,curveSegments:6});g.translate(0,0,-d/2+r);if(m.map){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.6,u.getY(i)*.6)}return add(g,m,x,y,z)};
const cyl=(r,h,m,x,y,z,b=r)=>add(new T.CylinderGeometry(r,b,h,48),m,x,y,z);
add(new T.PlaneGeometry(14,30),std({map:wood(4,8)},.38),0,0,-6).rotation.x=-Math.PI/2;
add(new T.PlaneGeometry(14,30),std({color:0xf3efe7,emissive:0x4a463f},1),0,3.8,-6).rotation.x=Math.PI/2;
box(14,4,.2,plaster,0,2,-20);box(.2,4,27,plaster,-7,2,-7);box(.2,4,27,plaster,7,2,-7);
for(let z=-18.5;z<-13.5;z+=.16)box(.07,3.8,.08,oak,-6.87,1.9,z);

// FURNITURE: change positions and sizes below
// living
box(4.6,.03,4.4,std({map:weave('#d8d1c3')},1),-4,.02,-2.2);
box(1.25,.3,3.9,linen,-5.9,.3,-2.3,.1);box(.3,.85,4.1,linen,-6.55,.6,-2.3,.14);[-3.6,-2.3,-1].forEach(z=>{box(1.1,.22,1.24,linen,-5.8,.55,z,.1);box(.25,.55,1.2,linen,-6.25,.9,z,.12).rotation.z=.18});[-4.4,-.2].forEach(z=>box(1.25,.55,.28,linen,-5.9,.45,z,.12));
box(.18,.45,.5,sage,-6,.9,-3.7,.09).rotation.z=.25;box(.18,.45,.5,oak,-6,.9,-.9,.09).rotation.z=.25;
const trav=std({map:tex(x=>{x.fillStyle='#d9c7a8';x.fillRect(0,0,512,512);for(let i=0;i<500;i++){x.fillStyle=i%3?'#a98f6c55':'#f0e4cc88';x.fillRect(Math.random()*512,Math.random()*512,4+Math.random()*16,2)}},1,1)},.35);
cyl(.85,.09,trav,-3.7,.45,-2);cyl(.45,.4,trav,-3.7,.21,-2);cyl(.09,.3,dark,-3.9,.64,-2.2,.13);box(.45,.05,.32,sage,-3.5,.51,-1.8);


// TV unit
// tv
const slab=std({map:tex(x=>{x.fillStyle='#bdb9b2';x.fillRect(0,0,512,512);for(let i=0;i<500;i++){x.fillStyle=i%2?'#ffffff1c':'#00000010';x.beginPath();x.ellipse(Math.random()*512,Math.random()*512,10+Math.random()*50,3+Math.random()*9,Math.random()*3,0,7);x.fill()}for(let u=0;u<512;u+=128){x.fillStyle='#6d695f';x.fillRect(u,0,2,512)}},1,1)},.8);
box(.12,3.8,3.6,slab,6.85,1.9,-2.5);box(.06,1.35,2.4,black,6.74,1.95,-2.5);box(.55,.55,3.2,white,6.55,.5,-2.5,.12);box(.57,.03,3.22,brass,6.55,.74,-2.5);box(.6,.04,3.85,stone,6.55,.78,-2.5);

// Kitchen
// kitchen
for(let i=0;i<5;i++){const z=-9-i*.95;box(.85,.86,.93,sage,-6.45,.45,z);box(.02,.02,.5,brass,-6,.78,z);box(.45,.9,.93,white,-6.68,2.5,z)}
box(.95,.06,4.8,stone,-6.42,.92,-10.9);box(.04,1.1,4.8,stone,-6.88,1.5,-10.9);box(1,.86,2.3,oak,-3.6,.45,-11);box(1.3,.07,2.6,stone,-3.55,.92,-11);
[-10.3,-11.7].forEach(z=>{cyl(.22,.07,oak,-2.6,.68,z);cyl(.03,.66,dark,-2.6,.33,z);cyl(.12,.25,brass,-3.6,2.3,z,.25);cyl(.008,1.4,dark,-3.6,3.1,z)});

// Wardrobe
// wardrobe
for(let i=0;i<5;i++){const z=-9-i;box(.75,3.6,.98,i%2?oak:white,6.55,1.8,z);box(.03,.9,.025,brass,6.15,1.5,z+.36)}

// Dining area
// dining
box(2.8,.07,1.3,oak,0,.78,-17,.03);[-1,1].forEach(x=>cyl(.12,.76,dark,x,.38,-17,.2));
[-.9,0,.9].forEach(x=>[-1,1].forEach(n=>{box(.55,.09,.52,linen,x,.48,-17+n*.95,.04);box(.55,.5,.08,linen,x,.82,-17+n*1.2,.04);[-.22,.22].forEach(a=>[-.2,.2].forEach(b=>cyl(.02,.45,dark,x+a,.22,-17+n*.95+b)))}));
[[.8,3.3],[.5,3.05]].forEach(([r,y])=>add(new T.TorusGeometry(r,.025,12,100),brass,0,y,-17).rotation.x=1.45);
box(3,1.7,.05,oak,0,2.2,-19.85);box(2.85,1.55,.03,plaster,0,2.2,-19.8);
// plants: thin leaves
const lg=new T.CircleGeometry(.13,14);lg.scale(.45,1.6,1);
[[-6.1,.9],[6.1,2.4],[-6,-19],[6,-19]].forEach(([x,z])=>{cyl(.3,.6,white,x,.3,z,.22);for(let i=0;i<90;i++){const a=i*2.4,r=.1+Math.random()*.42,l=add(lg,leaf,x+Math.cos(a)*r,.75+Math.random()*1.2,z+Math.sin(a)*r);l.rotation.set(Math.random()-.5,a,(Math.random()-.5)*1.6)}});

// Lights and shadows
// Room dividers with wide openings, skirting and ceiling light lines
[-6,-13.9].forEach(z=>{[-4.6,4.6].forEach(x=>box(4.8,3.8,.22,plaster,x,1.9,z));box(4.4,.6,.22,plaster,0,3.5,z)});
const glow=new T.MeshBasicMaterial({color:0xffe9c4});
[-6.86,6.86].forEach(x=>{box(.05,.1,26,white,x,.05,-7);box(.04,.03,26,glow,x,3.72,-7)});
// Daylight window with sheer curtains
add(new T.PlaneGeometry(2.6,2.4),new T.MeshBasicMaterial({color:0xf4f7f8}),-6.88,1.8,2.2).rotation.y=Math.PI/2;
const sheer=std({color:0xf5efe3,transparent:true,opacity:.75},1);for(let i=0;i<26;i++)cyl(.07,3.4,sheer,-6.72,1.75,.7+(i<13?i*.09:1.9+(i-13)*.09));
// Soft contact shadows under furniture
const blob=tex(x=>{const g=x.createRadialGradient(256,256,40,256,256,256);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,512,512)},1,1);
const soft=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false});
[[-5.8,-2.3,2.6,5],[-3.7,-2,2.4,2.4],[6.4,-2.5,1.5,5],[-6.3,-11,2,6],[-3.6,-11,2,3.6],[6.4,-11,2,6],[0,-17,4.4,3.4]].forEach(([x,z,w,d])=>{const o=add(new T.PlaneGeometry(w,d),soft,x,.052,z);o.rotation.x=-Math.PI/2;o.castShadow=false});

// DECOR: colours, wall designs and accessories
const terra=col(0xa8664a,.9),deep=col(0x35524d,.85),mustard=col(0xc59a45,.9),blush=col(0xd9ac97,.95),navy=col(0x2f4257,.8),clay=col(0xbb7a55,.5);
const wall=(w,h,m,x,y,z,ry=0)=>{const o=add(new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=ry;o.castShadow=false;return o};
const pic=(f)=>std({map:tex(f,1,1)},.9);
const fill=(x,c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},dot=(x,c,a,b,r,e=Math.PI*2)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,Math.PI,Math.PI+e);x.fill()};
const art=[pic(x=>{fill(x,'#efe6d6',0,0,512,512);dot(x,'#a8664a',256,300,170,Math.PI);fill(x,'#35524d',86,300,340,130);dot(x,'#c59a45',350,140,60)}),
pic(x=>{fill(x,'#2f4257',0,0,512,512);dot(x,'#d9ac97',180,200,110);dot(x,'#c59a45',330,420,150,Math.PI);fill(x,'#efe6d6',90,420,350,14)})];
const hang=(x,y,z,w,h,i,ry)=>{const n=Math.sin(ry),c=Math.cos(ry);box(w+.1,h+.1,.04,oak,x,y,z).rotation.y=ry;wall(w,h,art[i],x+n*.03,y,z+c*.03,ry)};
const pot=(x,y,z,m,s=1)=>{cyl(.07*s,.3*s,m,x,y+.15*s,z,.12*s);cyl(.04*s,.08*s,m,x,y+.34*s,z)};
const books=(x,y,z)=>[terra,deep,mustard,navy,blush].forEach((m,i)=>box(.2,.26+i%3*.04,.07,m,x,y+.14+i%3*.02,z+i*.085));
// living: terracotta wall, gallery art, cushions, patterned rug, curtains, floor lamp
wall(6.2,3.75,col(0x565b31,.9),-6.885,1.9,-2.8,Math.PI/2);
hang(-6.82,2.3,-4.5,.7,1,1,Math.PI/2);hang(-6.82,2.3,-.3,.7,1,0,Math.PI/2);
// olive panelled wall, mouldings and a large landscape painting
const trim=col(0x5c6134,.7),mould=(x,y,z,w,h,m)=>{[h/2,-h/2].forEach(d=>box(.04,.04,w,m,x,y+d,z));[w/2,-w/2].forEach(d=>box(.04,h,.04,m,x,y,z+d))};
mould(-6.86,2,-2.3,3.4,2.5,trim);mould(-6.86,2,-4.9,1,2.8,trim);mould(-6.86,2,.1,.8,2.8,trim);
const scene2=pic(x=>{const g=x.createLinearGradient(0,0,0,512);[[0,'#8a3f14'],[.3,'#e59a45'],[.55,'#f1c98a'],[.62,'#2e2418'],[.67,'#9fb8c2'],[1,'#e6e2da']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,512,512);for(let i=0;i<900;i++){x.fillStyle=i%2?'#ffffff22':'#3a200a22';x.fillRect(Math.random()*512,Math.random()*512,20+Math.random()*60,2)}});
box(.05,1.62,2.02,dark,-6.83,2.15,-2.3);wall(1.9,1.5,scene2,-6.775,2.15,-2.3,Math.PI/2);
// rust armchair
const rust=std({map:weave('#a84a1c')},1);box(1,.3,.9,rust,-3.4,.4,.1,.1);box(1,.75,.22,rust,-3.4,.8,.5,.1);[-.55,.55].forEach(a=>box(.18,.55,.9,rust,-3.4+a,.52,.1,.07));[-.4,.4].forEach(a=>[-.3,.3].forEach(b=>cyl(.025,.25,brass,-3.4+a,.12,.1+b)));
[[-3.1,col(0x4a5528,1)],[-1.7,linen],[-3.9,std({map:tex(x=>{x.fillStyle='#eee';x.fillRect(0,0,512,512);x.fillStyle='#222';for(let i=0;i<256;i++)x.fillRect((i%16)*32+(i>>4)%2*16,(i>>4)*32,16,16)},1,1)},1)]].forEach(([z,m])=>box(.16,.42,.46,m,-6.05,.9,z,.08).rotation.z=.22);
const rug=pic(x=>{fill(x,'#e8dcc4',0,0,512,512);fill(x,'#8a4b34',16,16,480,480);fill(x,'#e8dcc4',44,44,424,424);fill(x,'#5c6134',60,60,392,392);fill(x,'#dccbaa',70,70,372,372);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const u=117+i*93,v=117+j*93;[[34,'#b06a48'],[18,'#e8dcc4'],[8,'#35524d']].forEach(([r,c])=>{x.fillStyle=c;x.beginPath();x.moveTo(u,v-r);x.lineTo(u+r,v);x.lineTo(u,v+r);x.lineTo(u-r,v);x.fill()})}});
wall(4.4,4.2,rug,-4,.048,-2.2).rotation.x=-Math.PI/2;
for(let i=0;i<8;i++)cyl(.08,3.4,terra,-6.7,1.75,3.75+i*.1);
cyl(.2,.04,dark,-6.3,.03,-5.2);cyl(.015,1.6,brass,-6.3,.8,-5.2);cyl(.18,.3,blush,-6.3,1.7,-5.2,.28);pot(-3.3,.5,-2.3,clay);
// TV wall: deep green with shelves
wall(6.6,3.75,col(0xbfb8ab,.9),6.885,1.9,-2.6,-Math.PI/2);
[.35].forEach(z=>[1.2,1.9,2.6].forEach((y,i)=>{box(.3,.05,.8,oak,6.72,y,z);i%2?pot(6.7,y,z,mustard):books(6.72,y,z-.2)}));
pot(6.5,.8,-1,dark,1.3);
for(let z=-5.7;z<-4.35;z+=.11)cyl(.04,3.8,white,6.86,1.9,z);
const moon=(r,m,x)=>{const o=add(new T.CircleGeometry(r,48,Math.PI/2,Math.PI),m,x,1.9,-4.4);o.rotation.y=-Math.PI/2;o.castShadow=false};moon(1.1,new T.MeshBasicMaterial({color:0xfff0cc}),6.8);moon(1.05,col(0xb9c2c4,.04,1),6.78);box(.4,.07,1,white,6.62,1.15,-4.9);pot(6.5,.8,-4,blush);
// left divider: fluted oak. right divider: lit arch niche
for(let x=-6.7;x<-2.4;x+=.16)cyl(.06,3.8,oak,x,1.9,-5.86);
const arch=new T.Shape();arch.moveTo(-.8,0);arch.lineTo(-.8,1.9);arch.absarc(0,1.9,.8,Math.PI,0,true);arch.lineTo(.8,0);
wall(5,3.75,blush,4.6,1.9,-5.885);add(new T.ShapeGeometry(arch,32),deep,4.4,.3,-5.87);
[.9,1.5,2.1].forEach((y,i)=>{box(1.5,.05,.25,oak,4.4,y,-5.75);pot(4.05,y,-5.74,i%2?mustard:clay);box(.35,.09,.18,i%2?terra:white,4.75,y+.07,-5.74)});
// kitchen: tiled backsplash, chimney, hob, jars, fruit
const tiles=std({map:tex(x=>{x.fillStyle='#d8bd93';x.fillRect(0,0,512,512);for(let i=0;i<300;i++){x.fillStyle=i%2?'#fff3':'#a8845a22';x.fillRect(Math.random()*512,Math.random()*512,30+Math.random()*90,2)}x.fillStyle='#b59a73';x.fillRect(0,0,512,3);x.fillRect(0,0,3,512)},4,1)},.15);
wall(4.8,1.15,tiles,-6.855,1.5,-10.9,Math.PI/2);box(.04,.03,4.7,new T.MeshBasicMaterial({color:0xffd9a0}),-6.55,2.03,-10.9);wall(7.6,3.75,col(0xd5cbbb,.9),-6.89,1.9,-10,Math.PI/2);
box(.55,.12,.9,dark,-6.6,1.95,-11);box(.3,1.5,.35,dark,-6.7,2.75,-11);box(.6,.02,.8,black,-6.4,.96,-11);
[-9.2,-9.5,-9.8].forEach((z,i)=>cyl(.09,.25+i*.05,[clay,white,deep][i],-6.55,1.08+i*.025,z));
cyl(.25,.1,oak,-3.6,1,-11.4,.15);for(let i=0;i<6;i++)add(new T.SphereGeometry(.08,16,12),i%2?mustard:terra,-3.6+Math.cos(i)*.11,1.09,-11.4+Math.sin(i)*.11);
wall(1.1,3.4,std({map:tex(x=>{x.fillStyle='#d8cbb2';x.fillRect(0,0,512,512);for(let y=0;y<512;y+=64){x.fillStyle='#8a4b34';x.fillRect(0,y,512,14);x.fillStyle='#5c6134';x.fillRect(0,y+24,512,7)}x.fillStyle='#3b372f';x.fillRect(0,0,30,512);x.fillRect(482,0,30,512)},1,2)},1),-5.05,.035,-11).rotation.x=-Math.PI/2;
// wardrobe: navy wall, mirror door, bench
wall(7.6,3.75,col(0xb9a48a,.9),6.93,1.9,-10,-Math.PI/2);[-7.6,-14.1+.9].forEach(z=>mould(6.88,1.9,z,1.1,2.8,col(0xc9b79e,.7)));box(.02,3.3,.7,col(0xcfd8da,.04,1),6.15,1.8,-11);
box(.55,.3,1.5,blush,5.4,.37,-11,.1);[-.6,.6].forEach(a=>[-.18,.18].forEach(b=>cyl(.025,.24,brass,5.4+b,.12,-11+a)));
// dining: arch mural, art, table styling
wall(13.8,3.75,col(0x35524d,.9),0,1.9,-19.89);box(13.8,1,.05,oak,0,.5,-19.86);for(let x=-6.6;x<6.8;x+=.22)box(.05,1,.03,oak,x,.5,-19.82);box(13.8,.04,.09,brass,0,1.02,-19.84);
hang(0,2.2,-19.74,2.2,1.3,0,0);box(2.86,.05,1.36,trav,0,.83,-17,.02);pot(-.3,.86,-17,clay);pot(.1,.82,-17.1,white,1.4);wall(4.6,3.2,rug,0,.03,-17).rotation.x=-Math.PI/2;
box(2.4,.8,.45,oak,-4.6,.4,-19.6);pot(-5.2,.8,-19.6,blush,1.4);books(-4.3,.8,-19.75);hang(-4.6,1.9,-19.82,1,1.2,1,0);

// False ceiling: a dropped border with a warm cove in each room
const soffit=std({color:0xf1ebe0,emissive:0x2e2a24},1),cove=new T.MeshBasicMaterial({color:0xffdcaa});
[[5,-5.85],[-6.15,-13.75],[-14.05,-19.85]].forEach(([a,b])=>{const d=a-b,m=(a+b)/2;[[1.1,d,-6.35,m],[1.1,d,6.35,m],[11.6,.6,0,a-.3],[11.6,.6,0,b+.3],[.04,d-1.2,-5.78,m],[.04,d-1.2,5.78,m],[11.5,.04,0,a-.62],[11.5,.04,0,b+.62]].forEach(([w,l,x,z],i)=>{box(w,i<4?.14:.03,l,i<4?soffit:cove,x,i<4?3.68:3.76,z).castShadow=false})});
// Backing for the fluted divider and detail for the bare walls
box(4.4,3.8,.03,col(0x8a6642,.6),-4.55,1.9,-5.885);
const paper=std({map:tex(x=>{x.fillStyle='#d9c9b0';x.fillRect(0,0,512,512);x.strokeStyle='#b79f7c';x.lineWidth=3;for(let i=0;i<9;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,512);x.stroke()}},3,1)},.95);
// back of both dividers, seen from the kitchen and wardrobe
[-4.6,4.6].forEach((x,i)=>{wall(4.8,3.75,paper,x,1.9,-6.12,Math.PI);box(2.2,.75,.45,oak,x,.45,-6.38,.03);box(2.24,.04,.48,trav,x,.85,-6.4);hang(x,2.05,-6.17,1.1,1.1,i,Math.PI);pot(x-.7,.87,-6.4,clay);books(x+.6,.87,-6.55)});
// kitchen: tall pantry and open shelves
box(.7,2.9,1.1,sage,-6.55,1.45,-7.9);box(.03,1.2,.03,brass,-6.17,1.5,-7.45);[1.4,2,2.6].forEach((y,i)=>{box(.3,.05,1,oak,-6.72,y,-13.2);pot(-6.7,y,-13.4,i%2?clay:white)});
// wardrobe room: dresser with round mirror, rug
box(.5,.8,1.4,oak,6.6,.4,-7.5,.03);box(.54,.04,1.44,trav,6.6,.82,-7.5);const ring=add(new T.TorusGeometry(.55,.03,12,64),brass,6.84,1.75,-7.5);ring.rotation.y=Math.PI/2;wall(1.08,1.08,col(0xcfd8da,.04,1),6.855,1.75,-7.5,-Math.PI/2).geometry=new T.CircleGeometry(.54,48);pot(6.55,.84,-7,blush);
wall(3,3.6,rug,3.6,.035,-11).rotation.x=-Math.PI/2;
[-2.6,-2.6].forEach((x,i)=>cyl(.2,.03,dark,x,.02,[-10.3,-11.7][i]));
// wardrobe room: panelled side wall with art
wall(4.8,3.75,paper,4.6,1.9,-13.78);hang(4.3,2.05,-13.72,1.2,1.4,0,0);box(1.8,.45,.45,oak,4.3,.3,-13.55,.05);pot(3.7,.52,-13.55,clay,1.3);books(4.9,.52,-13.7);
// kitchen side wall: terracotta panel, lit shelves and art
wall(4.7,3.75,col(0xa8664a,.9),-4.55,1.9,-13.77);for(let x=-6.8;x<-5.2;x+=.14)box(.06,3.7,.04,oak,x,1.85,-13.74);
[1.2,1.8,2.4].forEach((y,i)=>{box(1.4,.05,.28,oak,-4.3,y,-13.62);box(1.36,.015,.02,cove,-4.3,y-.035,-13.5);pot(-4.7,y,-13.62,i%2?white:clay);books(-4,y,-13.76)});hang(-2.9,1.8,-13.72,.8,1.1,1,0);
// ceiling design: oak slats with light lines in every room, globe pendants in the living room
[-2.3,-10,-17].forEach((z,i)=>{const len=i?4.6:6;for(let x=-2.4;x<=2.41;x+=.3)box(.1,.07,len,oak,x,3.75,z).castShadow=false;[-3,3].forEach(x=>box(.07,.03,len,cove,x,3.77,z).castShadow=false)});
const globe=new T.MeshBasicMaterial({color:0xfff0d2});
[[-3.7,2.85,-2],[-3.3,2.6,-1.6],[-4.1,3.05,-1.7]].forEach(([x,y,z])=>{cyl(.006,3.8-y,dark,x,(3.8+y)/2,z);add(new T.SphereGeometry(.15,24,16),globe,x,y,z).castShadow=false;cyl(.05,.07,brass,x,y+.17,z)});
S.add(new T.HemisphereLight(0xffffff,0x6b5c48,.35));
const sun=new T.DirectionalLight(0xffdfb0,.9);sun.position.set(5,9,4);sun.target.position.set(-2,0,-8);S.add(sun,sun.target);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18});sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0004;sun.shadow.radius=4;
// ceiling would block the sun
S.children.forEach(o=>{if(o.position.y==3.8)o.castShadow=false});
[[-4,-2],[3,-2.5],[-4,-11],[4,-11],[0,-17]].forEach(([x,z])=>{const l=new T.PointLight(0xffd3a0,.35,9,2);l.position.set(x,3.1,z);S.add(l);
const d=add(new T.CircleGeometry(.09,24),new T.MeshBasicMaterial({color:0xfff2dc}),x,3.79,z);d.rotation.x=Math.PI/2;d.castShadow=false});

// Camera path: where it stands (pos) and what it looks at (look) while scrolling
const curve=p=>new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)),false,'centripetal');
// Eye-level path: one point per caption
const pos=curve([[1.2,1.6,4.8],[.6,1.55,1.4],[-.6,1.55,-1.6],[.4,1.55,-7.2],[-.6,1.55,-8.8],[.3,1.6,-13.2]]),look=curve([[-2.5,1.1,-4],[-5.5,.9,-3],[6.8,1.3,-3],[-6,1.1,-11],[6.5,1.3,-11.3],[0,1.1,-18]]);


// Take snapshots of the room for the picture grids
R.setSize(1200,900,false);cam.aspect=4/3;cam.updateProjectionMatrix();
const shots=[[[-1.2,1.6,1],[-5.5,.8,-2.8]],[[2,1.5,-1],[6.8,1.3,-2.7]],[[-1,1.8,-8],[-6,1,-11.5]],[[1.5,1.7,-8.5],[6.4,1.4,-11.5]],[[.8,1.9,-13.5],[0,1,-17.5]],[[2.5,2.2,3.5],[-2,.9,-5]],[[-2,1.4,-.2],[-5,.7,-2.8]],[[-1,1.7,-9],[-4,.9,-11]],[[2.3,1.8,-14.5],[-.5,1.2,-17.5]],[[-1.5,1.7,2],[-5.5,.9,-3]]];
const urls=shots.map(([p,l])=>{cam.position.set(...p);cam.lookAt(...l);R.render(S,cam);return $('c').toDataURL('image/jpeg',.9)});
document.querySelectorAll('img[data-v]').forEach(i=>i.src=PHOTOS[i.dataset.v]||urls[i.dataset.v]);

// Keep the view fitted to the screen size
const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?75:55;cam.updateProjectionMatrix()};addEventListener('resize',size);size();

// Animation loop: moves the camera as you scroll
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let t=0,last=0;
(function loop(now=0){const dt=Math.min(.05,(now-last)/1000);last=now;const q=document.querySelector('.stop'),g=Math.min(1,scrollY/((q.offsetHeight||1)*5))*5;
// ease in and out of each stop, like a person pausing to look
const i=Math.min(4,Math.floor(g)),f=g-i,goal=(i+f*f*(3-2*f))/5;t=still?Math.round(g)/5:t+(goal-t)*(1-Math.exp(-dt*2.5));
if(!$('home').hidden&&q.getBoundingClientRect().top>-q.offsetHeight*6){cam.position.copy(pos.getPoint(t));cam.lookAt(look.getPoint(t));R.render(S,cam)}requestAnimationFrame(loop)})();
// Idea cards: the same room photographed in different finishes
// [name, cabinets, fronts, wood tint, fabric tint, description]
const looks=[['Graphite gloss','#5d5e62','#e8e4dc','#ffffff','#ffffff','Glossy grey with natural wood. Clean and easy to wipe.'],['Warm white','#e3ddd0','#f4f1ea','#ffffff','#fffaf0','Light fronts that make a compact room feel more open.'],['Charcoal and walnut','#34342f','#77716a','#8a6a50','#aaa49c','Deep tones and darker wood for a quieter, richer mood.'],['Terracotta earth','#9c5f45','#e9dccb','#e0b896','#f0ddc8','Clay colour with warm wood, suited to earthy homes.'],['Mist blue','#64798a','#dfe4e6','#e8dccb','#dfe6ea','Soft blue with pale wood for a fresh, airy feel.'],['Sand and linen','#b7a78a','#e9e2d3','#f2e2c8','#f3ead8','Tone-on-tone neutrals with a gentle texture.']];
const view={'living':0,'tv-unit':1,'kitchen':2,'wardrobe':3,'dining':4,'whole-home':5};
const paint=(m,h)=>m.color.set(h).convertSRGBToLinear();
function ideas(){const k=location.hash.slice(1),page=$('p-'+k);if(!page)return;const grid=page.querySelector('.ideas');if(grid.children.length)return;
const name=page.querySelector('h1').textContent,[p,l]=shots[view[k]];R.setSize(800,600,false);cam.aspect=4/3;cam.fov=55;cam.updateProjectionMatrix();
looks.forEach(([n,a,w,o,f,d])=>{paint(sage,a);paint(white,w);oak.color.set(o);linen.color.set(f);cam.position.set(...p);cam.lookAt(...l);R.render(S,cam);
const c=document.createElement('article');c.className='idea';c.innerHTML=`<img src="${$('c').toDataURL('image/jpeg',.85)}" alt="${n} ${name}"><h3>${n}</h3><p>${d}</p><button type="button">Enquire</button>`;
c.querySelector('button').onclick=()=>{panel.service.value=SV[name];panel.msg.value=`I like the ${n} look for: ${name}`;openEnquiry()};grid.append(c)});
paint(sage,'#5d5e62');paint(white,'#e8e4dc');oak.color.set('#ffffff');linen.color.set('#ffffff');size()}
addEventListener('hashchange',ideas);ideas();
}catch(e){console.error(e)}
