{
const $=i=>document.getElementById(i),esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const names={};P.forEach(p=>p.parts.forEach(a=>names[a[0]]=a[1]));
/* ---------- plain HTML: list, panel, drawing viewer, grid ---------- */
$('nav').innerHTML='<button id="bk"><i></i>Home</button><b>Projects</b>'+P.map((p,i)=>`<button data-p="${i}"><i></i>${esc(p.short)}</button>`).join('')+'<button class="all" id="ao">See every drawing</button>';
$('ag').innerHTML=P.map(p=>`<h3>${esc(p.title)}</h3><div class="g">${p.parts.map(a=>`<button data-d="${a[0]}"><span><img loading="lazy" src="${PART_IMG[a[0]]}" alt=""></span>${esc(a[1])}</button>`).join('')}</div>`).join('');
let dk='',dl=[];
/* full drawings are big, so they load after the page is up */

const sheets=new Promise(r=>addEventListener('load',()=>{const s=document.createElement('script');s.src='sheets.js';s.onload=r;document.body.append(s)}));
$('ph').src=PART_IMG.cranephoto;
const zoom=z=>{$('vw').classList.toggle('z',z);$('dz').textContent=z?'Zoom out':'Zoom in'};
const draw=k=>{dk=k;dl=P.find(p=>p.parts.some(a=>a[0]==k)).parts.map(a=>a[0]);$('dt').textContent=names[k];sheets.then(()=>{if(dk==k)$('di').src=SHEET_IMG[k]});$('di').alt='Full drawing sheet: '+names[k];$('vw').classList.toggle('c',k.startsWith('sd'));zoom(false);if(!$('dlg').open)$('dlg').showModal()};
const stepD=n=>draw(dl[(dl.indexOf(dk)+n+dl.length)%dl.length]);
$('dp').onclick=()=>stepD(-1);$('dn').onclick=()=>stepD(1);$('dc').onclick=()=>$('dlg').close();$('dz').onclick=$('di').onclick=()=>zoom(!$('vw').classList.contains('z'));
$('ao').onclick=()=>$('all').showModal();$('ac').onclick=()=>$('all').close();
document.addEventListener('click',e=>{const d=e.target.closest('[data-d]'),p=e.target.closest('[data-p]');if(d)draw(d.dataset.d);else if(p)go(+p.dataset.p)});



$('dlg').addEventListener('keydown',e=>{if($('vw').classList.contains('z'))return;if(e.key=='ArrowRight')stepD(1);if(e.key=='ArrowLeft')stepD(-1)});

const SB=()=>innerWidth<540?0:innerWidth<760?172:innerWidth<1100?190:230,PW=()=>innerWidth<760?0:innerWidth<1100?270:Math.min(380,innerWidth*.3);
let sel=-1,hov=-1,hm='',pickT=0;
const go=i=>{location.hash=i<0?'machine':P[i].id};
const apply=()=>{const i=P.findIndex(p=>'#'+p.id==location.hash);if(i==sel)return;sel=i;hov=-1;hm='';pickT=0;document.body.classList.toggle('det',i>=0);{const b=$('nav').querySelector(i<0?'#bk':`[data-p="${i}"]`);$('nav').querySelectorAll('[aria-current]').forEach(q=>q.removeAttribute('aria-current'));b.setAttribute('aria-current','page');if(innerWidth<540)$('nav').scrollTo({left:b.offsetLeft-18,behavior:'smooth'})}
  if(i>=0){const p=P[i];$('pt').textContent=p.title;$('pd').textContent=p.date;$('px').textContent=p.text;$('ph').hidden=p.id!='crane';
    $('pl').innerHTML=p.parts.map(a=>`<button data-d="${a[0]}">${esc(a[1])}<small>${esc(a[2])}</small></button>`).join('');$('panel').scrollTop=0;if(G.ready)G.moons(i)}};
$('bk').onclick=$('bh').onclick=$('hm').onclick=()=>go(-1);$('st').onclick=()=>go(0);$('pv').onclick=()=>go((sel+P.length-1)%P.length);$('nx').onclick=()=>go((sel+1)%P.length);
addEventListener('hashchange',apply);
addEventListener('keydown',e=>{if($('dlg').open||$('all').open)return;if(e.key=='Escape'&&sel>=0){go(-1);return}if(sel>=0&&e.key=='ArrowRight')$('nx').click();if(sel>=0&&e.key=='ArrowLeft')$('pv').click()});
$('pl').addEventListener('pointerover',e=>{const b=e.target.closest('[data-d]');hm=b?b.dataset.d:''});$('pl').addEventListener('pointerleave',()=>{hm=''});
$('nav').addEventListener('pointerover',e=>{const b=e.target.closest('[data-p]');hov=b?+b.dataset.p:-1});$('nav').addEventListener('pointerleave',()=>hov=-1);

/* ---------- the machine ---------- */
const G={ready:false,moons(){}};
const start=()=>{
const T=THREE,cv=$('cv'),R=new T.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.5:2));R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene();S.background=new T.Color(0x0a0b0d);S.fog=new T.Fog(0x0a0b0d,22,46);
const C=new T.PerspectiveCamera(30,1,.1,100);
/* studio reflections: dark room with a few strip lights */
{const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(40,24,40),new T.MeshBasicMaterial({color:0x23272d,side:T.BackSide})));
 for(const [x,y,z,w,h,c,k] of [[0,11,0,20,9,0xffffff,7],[-17,3,4,3,15,0xdfe9ff,10],[17,4,-5,3,15,0xffe6c0,9],[3,4,18,14,2.4,0xffffff,6],[-6,5,-18,14,1,0xcfdcff,3]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
 const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(e,.02).texture}
const M=(c,m,r,o={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...o});
const brass=M(0xe3bf83,1,.25),brassD=M(0xbd965c,1,.34),steel=M(0xb4bac2,1,.26),gun=M(0x59606a,1,.36),blk=M(0x24272c,.9,.4);
const key=new T.DirectionalLight(0xffffff,2.1);key.position.set(-7,13,8);key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:2,far:34});key.shadow.bias=-.0006;key.shadow.normalBias=.03;S.add(key);
const core=new T.PointLight(0xffecd0,26,16,1.7);core.position.set(0,2.1,0);S.add(core);
const mesh=(g,m,p,cast=1)=>{const o=new T.Mesh(g,m);o.castShadow=!!cast;o.receiveShadow=true;if(p)p.add(o);return o};
const cyl=(r,h,m,p,y=0,r2=r)=>{const o=mesh(new T.CylinderGeometry(r2,r,h,48),m,p);o.position.y=y;return o};

/* real involute-ish gears: same module, so each pair truly meshes */
const MOD=.04,SUM=96,CD=SUM*MOD/2;
const gear=(n,th,spokes,hub)=>{const rp=n*MOD/2,ro=rp+MOD*.95,ri=rp-MOD*1.15,s=new T.Shape(),p=2*Math.PI/n;
 for(let k=0;k<n;k++){for(const [f,r] of [[-.3,ri],[-.235,rp],[-.12,ro],[.12,ro],[.235,rp],[.3,ri]]){const a=(k+f)*p;s[k==0&&f==-.3?'moveTo':'lineTo'](Math.cos(a)*r,Math.sin(a)*r)}}s.closePath();
 const a0=hub+.09,a1=ri-.13;if(a1-a0>.16)for(let k=0;k<spokes;k++){const w=2*Math.PI/spokes,g=.075,h=new T.Path(),q=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r],b0=k*w+g/a0,b1=(k+1)*w-g/a0,c0=k*w+g/a1,c1=(k+1)*w-g/a1;if(b1<b0+.1)continue;h.moveTo(...q(a0,b0));h.absarc(0,0,a0,b0,b1,false);h.lineTo(...q(a1,c1));h.absarc(0,0,a1,c1,c0,true);h.closePath();s.holes.push(h)}
 const g=new T.ExtrudeGeometry(s,{depth:th-.02,bevelEnabled:true,bevelThickness:.01,bevelSize:.008,bevelSegments:1,curveSegments:20});g.translate(0,0,-(th-.02)/2);g.rotateX(-Math.PI/2);return g};

const RAD=i=>innerWidth<760?2.35+i*.5:2.9+i*.86,OUT=innerWidth<760?6.2:9.2;const W=new T.Group();S.add(W);const intro=[];
const ease=x=>1-Math.pow(1-x,4),back=x=>{const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const add=(delay,dur,fn)=>intro.push([delay,dur,fn]);
/* floor with engraved orbits */
{const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d'),u=2048/26;x.fillStyle='#101215';x.fillRect(0,0,2048,2048);x.translate(1024,1024);
 P.forEach((_,i)=>{x.strokeStyle='#3a4048';x.lineWidth=2;x.beginPath();x.arc(0,0,RAD(i)*u,0,7);x.stroke()});
 x.strokeStyle='#59616b';for(let k=0;k<360;k+=2){const a=k*Math.PI/180,l=k%30==0?.55:k%10==0?.32:.16;x.lineWidth=k%30==0?3:1.5;x.beginPath();x.moveTo(Math.cos(a)*OUT*u,Math.sin(a)*OUT*u);x.lineTo(Math.cos(a)*(OUT+l)*u,Math.sin(a)*(OUT+l)*u);x.stroke()}
 x.lineWidth=2.5;x.beginPath();x.arc(0,0,OUT*u,0,7);x.stroke();
 const g=x.createRadialGradient(0,0,9*u,0,0,13*u);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=g;x.fillRect(-1024,-1024,2048,2048);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const f=mesh(new T.CircleGeometry(13,96),new T.MeshStandardMaterial({map:t,transparent:true,metalness:.3,roughness:.66,envMapIntensity:.22}),W,0);f.rotation.x=-Math.PI/2;f.position.y=-2.95;add(0,1.4,e=>{f.material.color.setScalar(e);f.rotation.z=(1-e)*.9})}
/* base */
const base=new T.Group();W.add(base);
mesh(new T.LatheGeometry([[0,-2.95],[3.35,-2.95],[3.35,-2.8],[3.2,-2.72],[3.2,-2.6],[3.05,-2.54],[0,-2.54]].map(a=>new T.Vector2(...a)),96),gun,base);
{const r=mesh(new T.TorusGeometry(3.2,.035,10,120),brass,base);r.rotation.x=Math.PI/2;r.position.y=-2.58}
for(let k=0;k<12;k++){const a=k*Math.PI/6,b=cyl(.07,.07,steel,base,-2.5);b.geometry=new T.CylinderGeometry(.075,.075,.07,6);b.position.x=Math.cos(a)*2.9;b.position.z=Math.sin(a)*2.9}
add(.1,.9,e=>base.scale.setScalar(Math.max(.001,e)));
/* main post, star and engraved ring */
const post=new T.Group();W.add(post);cyl(.085,4.6,steel,post,-.3);
const star=mesh(new T.SphereGeometry(.52,64,40),M(0xe0ae5c,1,.16,{emissive:0xff9a30,emissiveIntensity:.35}),post);star.position.y=2.1;
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'rgba(255,205,130,.55)');g.addColorStop(.35,'rgba(255,170,80,.16)');g.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=g;x.fillRect(0,0,256,256);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(4.2);s.position.y=2.1;post.add(s);G.glow=s}
const ring=new T.Group();ring.position.y=2.1;ring.rotation.z=.2;post.add(ring);
const inscribe=()=>{const c=document.createElement('canvas');c.width=4096;c.height=200;const x=c.getContext('2d');x.fillStyle='#24272c';x.fillRect(0,0,4096,200);x.fillStyle='#e9c584';x.font='600 138px Saira,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';for(let k=0;k<3;k++){x.fillText('Isabella Saras',4096*(k+.5)/3,106);x.beginPath();x.arc(4096*k/3+(k?0:9),100,11,0,7);x.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const band=mesh(new T.CylinderGeometry(1.02,1.02,.3,96,1,true),new T.MeshStandardMaterial({map:inscribe(),metalness:.7,roughness:.38,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:.22}),ring);band.material.emissiveMap=band.material.map;
document.fonts?.load('600 138px Saira').then(()=>{const t=inscribe();band.material.map=band.material.emissiveMap=t;band.material.needsUpdate=true}).catch(()=>{});
for(const y of[-.16,.16]){const r=mesh(new T.TorusGeometry(1.02,.022,10,96),brass,ring);r.rotation.x=Math.PI/2;r.position.y=y}
add(.35,1,e=>{post.position.y=(1-e)*5;post.scale.setScalar(Math.max(.001,e))});
/* countershaft and crank */
const counter=new T.Group();counter.position.x=CD;W.add(counter);cyl(.07,1.95,steel,counter,-1.62);
{const a=mesh(new T.BoxGeometry(.72,.06,.15),steel,counter);a.position.set(.3,-.66,0);cyl(.07,.3,brass,counter,-.49).position.x=.6;cyl(.13,.1,steel,counter,-.64)}
add(.5,.9,e=>{counter.position.y=(1-e)*6});
/* seven geared arms */
const tl=new T.TextureLoader(),tex={},load=k=>tex[k]||(tex[k]=new Promise(r=>tl.load(PART_IMG[k],t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;r(t)},undefined,()=>r(null))));
const sprite=(t,size,order)=>{const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,fog:false}));const a=t.image.width/t.image.height,k=size/Math.sqrt(a);s.userData.w=size*Math.min(1.3,Math.sqrt(a))*1;s.userData.h=s.userData.w/a;s.scale.set(s.userData.w,s.userData.h,1);s.renderOrder=order;return s};
const N=[52,56,60,64,68,72,76],orb=[];
P.forEach((p,i)=>{const n=N[i],q=SUM-n,yg=-2.36+i*.235,ya=-.5+(6-i)*.17,r=RAD(i),g=new T.Group();W.add(g);
 const rt=.13+i*.05;const tube=mesh(new T.CylinderGeometry(rt,rt,ya-yg+.1,40,1,false),i%2?steel:brassD,g);tube.position.y=(ya+yg)/2;
 const big=mesh(gear(n,.12,5,rt),i%2?brassD:brass,g);big.position.y=yg;
 const small=mesh(gear(q,.13,0,.07),steel,counter);small.position.y=yg;small.rotation.y=Math.PI/q;
 const arm=new T.Group();arm.position.y=ya;g.add(arm);cyl(rt+.1,.13,steel,g,ya);
 const sh=new T.Shape();sh.moveTo(rt,-.11);sh.lineTo(r,-.055);sh.absarc(r,0,.055,-Math.PI/2,Math.PI/2,false);sh.lineTo(rt,.11);sh.closePath();
 const bg=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2});bg.rotateX(-Math.PI/2);bg.translate(0,-.03,0);mesh(bg,i%2?steel:gun,arm);
 const tail=mesh(new T.BoxGeometry(.8,.05,.12),gun,arm);tail.position.x=-rt-.4;const cw=mesh(new T.CylinderGeometry(.15,.15,.16,32),brass,arm);cw.position.x=-rt-.78;
 const top=new T.Group();top.position.x=r;arm.add(top);const dy=.78-ya;cyl(.04,dy,steel,top,dy/2);
 const dish=new T.Group();dish.position.y=dy;top.add(dish);
 mesh(new T.LatheGeometry([[0,0],[.3,0],[.5,.07],[.54,.13],[.5,.13],[.28,.05],[0,.05]].map(a=>new T.Vector2(...a)),64),blk,dish);
 const rim=mesh(new T.TorusGeometry(.52,.022,10,72),M(0xb98a45,1,.3,{emissive:0xff3ec8,emissiveIntensity:0}),dish,0);rim.rotation.x=Math.PI/2;rim.position.y=.13;
 const tag=document.createElement('div');tag.className='tag';tag.textContent=p.short;$('tags').append(tag);
 const o={g,arm,dish,rim,tag,ratio:q/n,a0:i*2.399+.6,r,ya,spr:null,hi:0,pos:new T.Vector3(),on:0,i};orb.push(o);big.userData.i=i;dish.traverse(m=>m.userData.i=i);arm.traverse(m=>m.userData.i=i);
 add(.55+i*.09,.9,e=>{g.position.y=(1-e)*6});add(1.15+i*.1,.8,e=>{arm.scale.x=Math.max(.001,e)});add(1.75+i*.1,.7,(e,x)=>{o.on=x<=0?0:back(x);dish.scale.setScalar(Math.max(.001,o.on))})});

/* dust */
{const n=420,a=new Float32Array(n*3);for(let k=0;k<n;k++){const r=10+Math.random()*9,t=Math.random()*6.283;a[k*3]=Math.cos(t)*r;a[k*3+1]=2+Math.random()*13;a[k*3+2]=Math.sin(t)*r}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));G.dust=new T.Points(g,new T.PointsMaterial({color:0x8b929c,size:.032,transparent:true,opacity:.6,depthWrite:false}));S.add(G.dust)}

/* moons: the parts of the open project */
let moons=[],mt=0,gen=0;
G.moons=async i=>{const my=++gen;moons.forEach(m=>S.remove(m.s));moons=[];mt=0;const p=P[i],ks=p.parts.map(a=>a[0]).filter(k=>k!=p.hero);const ts=await Promise.all(ks.map(load));if(my!=gen)return;mt=0;
 ks.forEach((k,j)=>{if(!ts[j])return;const n=ks.length,s=sprite(ts[j],(n>12?.72:n>8?.86:1)*(small?.74:1),20);s.material.depthTest=false;s.material.opacity=0;s.userData.k=k;S.add(s);moons.push({s,k,a:j/n*6.2832,hi:0,o:0})})};
const mtag=document.createElement('div');mtag.className='tag on';mtag.style.opacity=0;$('tags').append(mtag);

/* camera rig in cylindrical coordinates so it swings round the machine, never through it */
const cam={a:.9,r:30,h:13,t:new T.Vector3(0,0,0),sx:0,sy:0},tmp=new T.Vector3(),rt=new T.Vector3(),up=new T.Vector3(),fw=new T.Vector3();
let tilt=0,w=0,h=0,small=false;
const size=()=>{w=innerWidth;h=innerHeight;small=w<760;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()};size();addEventListener('resize',size);
/* input */
let vel=0,ang=0,drag=null,moved=0,mx=-1,my=-1,px=0,py=0;
const ray=new T.Raycaster(),hit=(x,y)=>{ray.setFromCamera({x:x/w*2-1,y:1-y/h*2},C);if(sel>=0){const m=ray.intersectObjects(moons.filter(m=>m.o>.3).map(m=>m.s));if(m[0])return{k:m.sort((a,b)=>b.object.renderOrder-a.object.renderOrder)[0].object.userData.k};const c=orb[sel].spr&&ray.intersectObject(orb[sel].spr)[0];return c?{k:P[sel].hero}:{}}
 const s=ray.intersectObjects(orb.map(o=>o.spr).filter(Boolean))[0];if(s)return{i:s.object.userData.i};const d=ray.intersectObjects(orb.map(o=>o.dish))[0];return d?{i:d.object.userData.i}:{}};
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};moved=0;try{cv.setPointerCapture(e.pointerId)}catch{}cv.classList.add('d')});
cv.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;px=mx/w-.5;py=my/h-.5;if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved+=Math.abs(dx)+Math.abs(dy);drag={x:e.clientX,y:e.clientY};if(moved>5){if(sel<0){ang+=dx*.012;vel=dx*.45;tilt=Math.max(-3.5,Math.min(5,tilt+dy*.02))}else spin+=dx*.006}}else if(e.pointerType=='mouse')pickT=1});
const endDrag=e=>{if(drag&&moved<=5&&e.type=='pointerup'){const q=hit(e.clientX,e.clientY);if(q.k)draw(q.k);else if(q.i!=null)go(q.i)}drag=null;cv.classList.remove('d')};
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);cv.addEventListener('pointerleave',()=>{mx=-1;if(sel<0)hov=-1;else hm=''});
cv.addEventListener('wheel',e=>{e.preventDefault();if(sel<0)vel+=Math.max(-3,Math.min(3,e.deltaY*.012));else spin+=e.deltaY*.0006},{passive:false});

let time=0,spin=0,dim=0,ready2=false;
const K=(dt,k)=>calm?1:1-Math.exp(-dt*k);
const shade=(el,v)=>{el.style.opacity=v};
const tick=dt=>{time+=dt;
 for(const [d,l,f] of intro){const x=calm?1:Math.max(0,Math.min(1,(time-d)/l));f(ease(x),x)}
 const det=sel>=0;
 if(pickT&&mx>=0&&!drag){const q=hit(mx,my);if(det)hm=q.k||'';else hov=q.i??-1;cv.classList.toggle('h',q.k!=null||q.i!=null);pickT=0}
 /* drive train: one master angle turns everything through the real ratios */
 const idle=calm?0:det?.06:hov>=0?.05:.34;vel+=(idle-vel)*K(dt,1.6);if(!drag||det)ang+=vel*dt;const boost=calm?0:Math.max(0,1-time/3.2);ang+=boost*boost*3.2*dt;
 counter.rotation.y=-ang;orb.forEach(o=>{o.g.rotation.y=o.a0+ang*o.ratio});
 /* phase: keep each gear meshed with its pinion at start angle */
 ring.rotation.y=-ang*.25;
 dim+=((det?1:0)-dim)*K(dt,3.2);key.intensity=2.1*(1-.86*dim);core.intensity=26*(1-.9*dim);S.environmentIntensity=1;for(const m of[brass,brassD,steel,gun,blk])m.envMapIntensity=1-.8*dim;star.material.emissiveIntensity=.35*(1-.8*dim);G.glow.material.opacity=1-.9*dim;band.material.emissiveIntensity=.22*(1-.85*dim);band.material.envMapIntensity=1-.85*dim;
 W.updateMatrixWorld();
 orb.forEach(o=>{o.dish.getWorldPosition(o.pos);const act=o.i==hov&&!det||o.i==sel;o.hi+=((act?1:0)-o.hi)*K(dt,8);o.rim.material.emissiveIntensity=o.hi;o.rim.material.toneMapped=o.hi<.05;
  if(o.spr){const z=(o.i==sel?1+((P[sel].id=='vise'?1.2:P[sel].id=='crane'?1.5:1.4)*(small?.76:1)-1)*dim:1+.12*o.hi)*Math.max(.001,o.on);o.spr.scale.set(o.spr.userData.w*z,o.spr.userData.h*z,1);o.spr.position.set(o.pos.x,o.pos.y+.3+o.spr.userData.h*z/2+Math.sin(time*1.1+o.i)*.03*(calm?0:1),o.pos.z);o.spr.material.opacity=(o.i==sel?1:1-.96*dim)*Math.min(1,Math.max(0,o.on));o.spr.material.depthTest=o.i!=sel;o.spr.renderOrder=o.i==sel?20:10}});
 /* camera goal */
 let ga,gr,gh,gx,gy;const k=K(dt,2.6);
 if(det){const o=orb[sel],c=o.spr?o.spr.position:o.pos;ga=Math.atan2(c.z,c.x);const d=small?10.5/Math.min(1,(w-SB())/h*1.45):Math.max(9.6,13.5/C.aspect);gr=Math.hypot(c.x,c.z)+d;gh=c.y+1.5;tmp.copy(c);gx=(PW()-SB())/2/w;gy=small?-.24:0}
 else{const d=small?Math.max(26,18.5*h/(w-SB())):Math.max(23,36*h/(w-SB()));ga=.9+(calm?0:px*.16);gr=d*.93;gh=d*.42+tilt*1.4-(calm?0:py*1.2);tmp.set(0,.05,0);gx=-SB()/2/w;gy=small?-.03:-.01}
 let da=(ga-cam.a)%6.28318;if(da>Math.PI)da-=6.28318;if(da<-Math.PI)da+=6.28318;
 cam.a+=da*k;cam.r+=(gr-cam.r)*k;cam.h+=(gh-cam.h)*k;cam.t.lerp(tmp,k);cam.sx+=(gx-cam.sx)*k;cam.sy+=(gy-cam.sy)*k;
 C.position.set(Math.cos(cam.a)*cam.r,cam.h,Math.sin(cam.a)*cam.r);C.lookAt(cam.t);C.setViewOffset(w,h,cam.sx*w,-cam.sy*h,w,h);C.updateMatrixWorld();{const q=C.position.length();S.fog.near=q*.95;S.fog.far=q*2}
 /* moons orbit in a tilted ring that faces the viewer */
 if(moons.length){mt+=dt;spin+=(calm||hm?0:.1)*dt;C.matrixWorld.extractBasis(rt,up,fw);const c=det?orb[sel].spr.position:moons[0].c||orb[0].pos,hh=Math.tan(.2618)*C.position.distanceTo(c),pw=PW()+SB(),ph=small?.5:0,rx=hh*(w-pw)/h-(small?.42:.55),ry=hh*(1-ph)-(small?.45:.55);
  const ot=calm?1:ease(Math.max(0,Math.min(1,(mt-.35)/1.3)));let any=null;
  moons.forEach(m=>{const a=m.a+spin+(1-ot)*2.2,d=Math.sin(a+.6)*.5;m.hi+=((m.k==hm?1:0)-m.hi)*K(dt,9);m.o+=((det?(hm&&m.k!=hm?.38:1):0)-m.o)*K(dt,6);
   m.c=c;m.s.position.copy(c).addScaledVector(rt,Math.cos(a)*rx*ot).addScaledVector(up,Math.sin(a)*ry*ot).addScaledVector(fw,d*ot);
   const z=Math.max(.01,ot)*(1+.3*m.hi);m.s.scale.set(m.s.userData.w*z,m.s.userData.h*z,1);m.s.material.opacity=m.o*Math.min(1,ot*1.5);m.s.renderOrder=m.hi>.3?40:d>0?25:15;if(m.k==hm)any=m});
  if(!det&&moons[0].o<.02){moons.forEach(m=>S.remove(m.s));moons=[]}
  
  if(any&&det){tmp.copy(any.s.position).project(C);mtag.textContent=names[any.k];const tx=(tmp.x+1)/2*w,ty=(1-tmp.y)/2*h+any.s.scale.y*.5*h/(2*Math.tan(.2618)*C.position.distanceTo(any.s.position))+4;mtag.style.transform=`translate(${Math.min(w-180,tx-40)}px,${ty}px)`;shade(mtag,1)}else shade(mtag,0)}else shade(mtag,0);
 /* project labels, nearest first, hidden when they would collide */
 const used=[];[...orb].sort((a,b)=>(b.i==hov)-(a.i==hov)||C.position.distanceTo(a.pos)-C.position.distanceTo(b.pos)).forEach(o=>{tmp.copy(o.pos).project(C);const x=(tmp.x+1)/2*w+(small?14:26),y=(1-tmp.y)/2*h-2;const bw=o.tag.offsetWidth,hit=used.some(u=>Math.abs(u[1]-y)<24&&x<u[0]+u[2]+6&&u[0]<x+bw+6);const show=!det&&o.on>.9&&!hit&&dim<.3&&x+bw<w-4;if(show)used.push([x,y,bw]);o.tag.style.transform=`translate(${x}px,${y}px)`;shade(o.tag,show?(hov>=0&&o.i!=hov?.35:1):0);o.tag.classList.toggle('on',o.i==hov)});
 document.querySelectorAll('#nav [data-p]').forEach(b=>{const c=+b.dataset.p;b.classList.toggle('on',c==hov);b.classList.toggle('cur',c==sel)});$('bk').classList.toggle('cur',sel<0);
 if(det)for(const b of $('pl').children)b.classList.toggle('on',b.dataset.d==hm);
 G.dust.rotation.y=-time*.006;if(!window.__skip)R.render(S,C)};
/* gears start with a tooth on the +x contact line, whatever the arm's start angle */
orb.forEach((o,i)=>{const big=o.g.children.find(m=>m.userData.i==i&&m.geometry?.type=='ExtrudeGeometry');big.rotation.y=-o.a0});
let done=0;Promise.all(P.map((p,i)=>load(p.hero).then(t=>{$('lb').style.width=(++done/P.length*100)+'%';if(t){const s=sprite(t,1.75*({vise:1.3,crane:.74,autocad:1.25,more:.9}[P[i].id]||1),10);s.userData.i=i;s.material.opacity=0;s.material.alphaTest=.4;s.material.depthWrite=true;S.add(s);orb[i].spr=s}}))).then(()=>{G.ready=true;apply();if(sel>=0)G.moons(sel);$('ld').style.opacity=0;setTimeout(()=>$('ld').remove(),650);
 if(window.__still){window.__tick=tick;window.__orb=orb;window.__cam=C;return}
 let last=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(document.hidden||$('dlg').open||$('all').open)return;tick(dt)};requestAnimationFrame(loop)});
};
try{start()}catch(e){console.error(e);$('ld').remove();cvFallback()}
function cvFallback(){$('tip').textContent='3D needs WebGL, so here is the plain list.';$('all').showModal()}
}
