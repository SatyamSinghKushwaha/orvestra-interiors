// EXTRA ROOMS used only for the gallery photos (study, pooja, bathroom).
// They are not part of the live walkthrough, so they cost visitors nothing.
// Each room sits at its own x offset: study 60, pooja 90, bathroom 120.
window.EXTRA_ROOMS = k => {
  const { T,S,rnd,tex,fill,grain,pic,std,col,lit,add,box,cyl,ball,wall,mat,ring,rug,hang,pot,bowl,books,booksX,stack,stems,plant,curtain,lamp,planks,m } = k;
  // an open-fronted room: back wall at z=-5, w metres wide
  const shell = (X,w,back,left,right,floor) => {
    const f=add(new T.PlaneGeometry(w,12),floor,X,0,0); f.rotation.x=-Math.PI/2;
    const c=add(new T.PlaneGeometry(w,12),m.soffit,X,3,0); c.rotation.x=Math.PI/2; c.castShadow=false;
    box(w+.4,3,.2,m.plaster,X,1.5,-5.1,0); box(.2,3,12,m.plaster,X-w/2-.1,1.5,1,0); box(.2,3,12,m.plaster,X+w/2+.1,1.5,1,0);
    wall(w,3,back,X,1.5,-4.99); wall(11,3,left,X-w/2+.01,1.5,.5,Math.PI/2); wall(11,3,right,X+w/2-.01,1.5,.5,-Math.PI/2);
    [[w,.5,X,-4.75],[w,.5,X,1.5]].forEach(([a,d,x,z])=>box(a,.12,d,m.soffit,x,2.92,z,0).castShadow=false); [-1,1].forEach(s=>box(.5,.12,12,m.soffit,X+s*(w/2-.25),2.92,0,0).castShadow=false);
    box(w-1,.02,.03,m.cove,X,2.94,-4.48).castShadow=false; [-1,1].forEach(s=>box(.03,.02,6,m.cove,X+s*(w/2-.52),2.94,-1.6).castShadow=false);
    box(w,.09,.03,m.white,X,.045,-4.97);
  };
  const boards = std({ map:tex(planks(12,46,true),2,4,1024) },.42);

  // ---------- STUDY ----------
  { const X=60; shell(X,5.4,m.accent,m.sandwall,m.sandwall,boards);
    for (let x=-2.65;x<-1.35;x+=.09) box(.05,3,.04,m.oak,X+x,1.5,-4.96,.004);
    box(2.7,.05,.72,m.oak,X+.15,.745,-4.6,.01); box(.5,.68,.66,m.cab,X-.9,.36,-4.62,.01); [.14,.36,.56].forEach(y=>box(.2,.012,.015,m.brass,X-.9,y+.06,-4.28)); box(.04,.72,.66,m.dark,X+1.46,.36,-4.62);
    // wall storage
    box(2.7,.72,.34,m.front,X+.15,2.15,-4.82,.008); [-.45,.6].forEach(a=>box(.006,.7,.005,m.dark,X+a,2.15,-4.648)); box(2.6,.015,.03,m.cove,X+.15,1.78,-4.75); box(2.7,.035,.26,m.oak,X+.15,1.4,-4.86);
    booksX(X-.95,1.42,-4.86); booksX(X-.7,1.42,-4.86); pot(X-.2,1.42,-4.86,m.clay,.65); stems(X-.2,1.62,-4.86,8,.36); bowl(X+.35,1.42,-4.86,m.white,.6); booksX(X+.85,1.42,-4.86); hang(X+1.25,1.6,-4.84,.2,.28,2);
    // laptop, lamp, pens
    box(.36,.015,.25,m.dark,X+.15,.78,-4.5,.004); const scr=box(.36,.24,.012,m.dark,X+.15,.9,-4.65,.004); scr.rotation.x=-.2; const s2=wall(.33,.21,lit(0xcfd9dc),X+.15,.9,-4.641); s2.rotation.x=-.2;
    lamp(X+1.15,.77,-4.7,.42,m.brass,.9); cyl(.04,.1,m.clay,X-.35,.82,-4.75); stack(X-.8,.77,-4.55); cyl(.035,.09,m.white,X+.55,.815,-4.4);
    // chair
    box(.52,.09,.5,m.chair,X+.15,.48,-3.72,.04); const b=box(.5,.5,.07,m.chair,X+.15,.84,-3.45,.035); b.rotation.x=.12; cyl(.025,.36,m.dark,X+.15,.27,-3.72); [0,1,2,3,4].forEach(i=>{const a=i*1.257,l=box(.3,.025,.04,m.dark,X+.15+Math.cos(a)*.15,.07,-3.72+Math.sin(a)*.15);l.rotation.y=-a;ball(.03,m.black,X+.15+Math.cos(a)*.3,.03,-3.72+Math.sin(a)*.3)}); [-.29,.29].forEach(a=>box(.04,.03,.3,m.dark,X+.15+a,.68,-3.66));
    // bookcase on the right, reading chair on the left
    box(.36,2.5,1.9,m.oak,X+2.5,1.26,-3.2,.01); for(let i=0;i<5;i++){ box(.02,.42,1.82,m.feature,X+2.315,.32+i*.47,-3.2,0); box(.3,.03,1.84,m.oak,X+2.2,.1+i*.47,-3.2,.004); box(.02,.01,1.78,m.cove,X+2.31,.525+i*.47,-3.2); [-.62,0,.5].forEach((a,j)=>{ const t=(i+j)%3; t===0?books(X+2.2,.115+i*.47,-3.3+a):t===1?pot(X+2.2,.115+i*.47,-3.15+a,[m.clay,m.white,m.mustard][j],.7):bowl(X+2.2,.115+i*.47,-3.2+a,m.blush,.6); }); }
    wall(1.9,1.7,lit(0xf2f6f8),X-2.67,1.75,-2.6,Math.PI/2); [-3.5,-2.6,-1.7].forEach(z=>box(.05,1.72,.05,m.dark,X-2.66,1.75,z)); [.9,2.6].forEach(y=>box(.05,.05,1.9,m.dark,X-2.66,y,-2.6)); curtain(X-2.55,-4.15,6,m.sheer,2.75); curtain(X-2.55,-1.75,6,m.sheer,2.75);
    rug(2.8,2.2,X+.1,-2.9,'#5d6350'); plant(X-2.1,-4.3,.72);
    box(.75,.22,.72,m.linen,X-1.7,.38,-1.4,.09); box(.18,.6,.75,m.linen,X-2.05,.66,-1.4,.09); [-.38,.38].forEach(a=>box(.75,.36,.12,m.linen,X-1.7,.46,-1.4+a,.05));
  }

  // ---------- POOJA ----------
  { const X=90; const marbleFloor=std({map:tex(k.marbleDraw('#cfc6b6','120,104,84'),2,4,1024)},.14); shell(X,4.2,m.sandwall,m.greige,m.greige,marbleFloor);
    // backlit jaali panel
    const jaali=tex(x=>{ fill(x,'#ffdfae'); const r=64; x.strokeStyle='#e9e0d0'; x.lineWidth=15; for(let i=0;i<9;i++)for(let j=0;j<9;j++){ x.beginPath(); x.arc(i*r,j*r,r*.72,0,7); x.stroke(); } x.lineWidth=5; x.strokeStyle='#cdbb9c'; for(let i=0;i<9;i++)for(let j=0;j<9;j++){ x.beginPath(); x.arc(i*r,j*r,r*.72+8,0,7); x.stroke(); } },1,1,1024);
    wall(2.2,2.5,new T.MeshBasicMaterial({map:jaali}),X,1.5,-4.93);
    [-1.13,1.13].forEach(a=>box(.09,2.62,.12,m.oak,X+a,1.5,-4.9)); box(2.35,.09,.12,m.oak,X,2.8,-4.9);
    const niche=new T.Shape(); niche.moveTo(-.55,0); niche.lineTo(-.55,1.1); niche.bezierCurveTo(-.55,1.5,-.14,1.5,0,1.75); niche.bezierCurveTo(.14,1.5,.55,1.5,.55,1.1); niche.lineTo(.55,0);
    const n1=add(new T.ShapeGeometry(niche,40),m.brass,X,.88,-4.865); n1.scale.set(1.07,1.04,1); const n2=add(new T.ShapeGeometry(niche,40),m.feature,X,.88,-4.855);
    // unit, steps, marble top
    box(2.4,.62,.62,m.cab,X,.43,-4.62,.01); [-.8,0,.8].forEach(a=>{ box(.76,.54,.01,m.oak,X+a,.43,-4.3,.004); cyl(.02,.02,m.brass,X+a,.55,-4.285).rotation.x=Math.PI/2; }); box(2.5,.05,.7,m.stone,X,.77,-4.6); box(1,.1,.4,m.stone,X,.84,-4.68); box(.7,.08,.28,m.stone,X,.93,-4.74); box(2.4,.02,.02,m.cove,X,.135,-4.32);
    // diyas, bells, flowers, kalash
    const diya=(x,y,z,s=1)=>{ cyl(.05*s,.025*s,m.brass,x,y+.06*s,z,.02*s); cyl(.012*s,.05*s,m.brass,x,y+.025*s,z); cyl(.035*s,.01,m.brass,x,y+.005,z); const f=ball(.013*s,m.globe,x,y+.095*s,z); f.scale.y=1.9; };
    cyl(.1,.13,m.brass,X,1.05,-4.74,.07); ball(.1,m.brass,X,1.08,-4.74); cyl(.06,.05,m.brass,X,1.19,-4.74,.04); stems(X,1.14,-4.74,9,.36); const coco=ball(.055,m.clay,X,1.26,-4.74); coco.scale.y=1.25;
    [-.38,.38].forEach(a=>diya(X+a,.89,-4.6,1.3)); [-.95,.95].forEach(a=>{ cyl(.1,.02,m.brass,X+a,.805,-4.6); cyl(.014,.5,m.brass,X+a,1.05,-4.6); [.2,.36,.5].forEach(h=>ring(.05,.008,m.brass,X+a,.8+h,-4.6).rotation.x=Math.PI/2); diya(X+a,1.28,-4.6,1.5); });
    [-.82,.82].forEach(a=>{ cyl(.005,.75,m.brass,X+a,2.45,-4.45); cyl(.03,.11,m.brass,X+a,2.03,-4.45,.075); ball(.018,m.brass,X+a,1.965,-4.45); });
    bowl(X-.62,.795,-4.42,m.brass,.55); for(let i=0;i<9;i++) ball(.026,i%3?m.mustard:m.chair,X-.62+Math.cos(i*2.4)*.05,.85+i%2*.015,-4.42+Math.sin(i*2.4)*.05); bowl(X+.62,.795,-4.42,m.brass,.5);
    for(let i=0;i<46;i++){ const t=i/45; const g=ball(.027,i%4?m.mustard:m.chair,X-.98+t*1.96,2.6-Math.sin(t*Math.PI*3)**2*.16,-4.82); }
    // folding doors
    [-1,1].forEach(s=>{ box(.04,2.5,.6,m.oak,X+s*1.45,1.3,-4.58,.004); for(let i=0;i<5;i++) box(.05,.03,.54,m.brass,X+s*1.45,.4+i*.5,-4.58); });
    mat(1.2,.8,m.chair,X,-3.3,.03); cyl(.26,.1,m.linen,X-.35,.08,-3.35); cyl(.26,.1,m.linen,X+.35,.08,-3.35);
    plant(X-1.72,-3.7,.62); box(.34,.5,.34,m.oak,X+1.72,.25,-3.7,.01); pot(X+1.72,.5,-3.7,m.brass,1.1); stems(X+1.72,.86,-3.7,14,.5); hang(X+2.07,1.6,-2.6,.8,1.1,2,-Math.PI/2); hang(X-2.07,1.6,-2.6,.8,1.1,0,Math.PI/2);
  }

  // ---------- BATHROOM ----------
  { const X=120; const t=(c,g,n)=>tex(x=>{ for(let i=0;i<n;i++)for(let j=0;j<n;j++) fill(x,`hsl(${c[0]},${c[1]}%,${c[2]+rnd()*4}%)`,i*512/n,j*512/n,512/n-2,512/n-2); x.globalCompositeOperation='destination-over'; fill(x,g); x.globalCompositeOperation='source-over'; },4,4,1024);
    const floorT=std({map:t([36,10,66],'#8d867a',2)},.3); const big=std({map:tex(k.marbleDraw('#ddd5c8','120,106,90'),2,1.5,1024)},.2);
    shell(X,4.6,big,big,m.greige,floorT);
    // fluted accent wall behind the vanity, drawn with slim tiles
    for(let x=-1.95;x<.55;x+=.075) box(.066,3,.03,m.feature,X+x,1.5,-4.965,.004);
    box(1.9,.44,.5,m.oak,X-.7,.62,-4.7,.01); box(.006,.42,.005,m.dark,X-.7,.62,-4.447); [-1.15,-.25].forEach(a=>box(.3,.014,.02,m.brass,X+a,.76,-4.44)); box(1.98,.05,.56,m.stone,X-.7,.87,-4.7); box(1.8,.015,.03,m.cove,X-.7,.39,-4.5);
    cyl(.2,.13,m.white,X-.7,.96,-4.66,.15); cyl(.18,.01,m.greige,X-.7,1.021,-4.66); cyl(.014,.36,m.brass,X-.7,1.07,-4.9); box(.022,.022,.2,m.brass,X-.7,1.25,-4.81);
    const mr=add(new T.CircleGeometry(.5,64),m.globe,X-.7,1.75,-4.925); add(new T.CircleGeometry(.47,64),m.mirror,X-.7,1.75,-4.915); ring(.47,.01,m.brass,X-.7,1.75,-4.91);
    pot(X-1.42,.895,-4.72,m.clay,.75); stems(X-1.42,1.12,-4.72,9,.42); cyl(.03,.15,m.dark,X-.2,.97,-4.74); cyl(.03,.12,m.white,X-.1,.955,-4.7); [-1.52,.12].forEach(a=>{ cyl(.005,1.1,m.dark,X+a,2.35,-4.7); cyl(.05,.24,m.globe,X+a,1.7,-4.7); cyl(.02,.06,m.brass,X+a,1.85,-4.7); });
    [0,1,2].forEach(i=>cyl(.06,.36,[m.white,m.linen,m.white][i],X-1.15+i*.14,.16+0,-4.65).rotation.x=Math.PI/2); box(1.5,.03,.4,m.oak,X-.7,.08,-4.7);
    // shower with glass screen
    const sx=1.55; box(.02,2.3,2.1,m.glass,X+.72,1.17,-3.95,0); [.02,2.32].forEach(y=>box(.03,.025,2.1,m.brass,X+.72,y,-3.95)); box(.03,2.3,.025,m.brass,X+.72,1.17,-2.9); mat(1.5,2.05,m.trav,X+1.52,-3.95,.02);
    cyl(.16,.015,m.brass,X+sx,2.35,-4.5); cyl(.01,.5,m.brass,X+sx,2.36,-4.75).rotation.x=Math.PI/2; cyl(.01,1.3,m.brass,X+sx,1.7,-4.95); box(.26,.06,.06,m.brass,X+sx,1.1,-4.93); box(.7,.36,.02,m.feature,X+sx,1.62,-4.975,0); box(.74,.03,.1,m.stone,X+sx,1.43,-4.93); cyl(.03,.16,m.dark,X+sx-.2,1.53,-4.93); cyl(.03,.13,m.clay,X+sx-.1,1.51,-4.93);
    // wall-hung WC, towel rail, window
    box(.12,1.1,.62,m.oak,X-2.22,.56,-2.9,.004); box(.14,.03,.66,m.stone,X-2.22,1.13,-2.9); box(.5,.18,.36,m.white,X-1.9,.36,-2.9,.08); box(.46,.04,.37,m.white,X-1.89,.47,-2.9,.02); box(.01,.12,.2,m.brass,X-2.155,.88,-2.9); pot(X-2.2,1.145,-3.05,m.white,.6); stems(X-2.2,1.33,-3.05,7,.3);
    wall(.9,1,lit(0xf2f6f8),X-2.285,2,-2.9,Math.PI/2); [2.5,1.5].forEach(y=>box(.04,.04,.94,m.dark,X-2.28,y,-2.9)); [-3.36,-2.44].forEach(z=>box(.04,1.04,.04,m.dark,X-2.28,2,z));
    mat(1.1,.65,m.wool,X-.7,-3.95,.035);
    cyl(.008,.5,m.brass,X+2.2,1.5,-2.2).rotation.x=Math.PI/2; box(.04,.7,.4,m.linen,X+2.2,1.15,-2.2,.015);
  }
};
