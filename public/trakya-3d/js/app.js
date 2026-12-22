/* Trakya 3D: terrain, camera, picking and the side panel. Texts are in content.js, landmark models in models.js. */
import {DISTRICTS as DI,PROVINCES as PV} from './content.js';
import {MODEL,kit,mat,V3} from './models.js';
import {UI} from './ui-text.js';
const THREE=window.THREE,NAMES=Object.keys(DI);
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const popOf=n=>DI[n].pop[DI[n].pop.length-1][1],sum=l=>l.reduce((a,n)=>a+popOf(n),0),MAX=Math.max(...NAMES.map(popOf));
const list=p=>NAMES.filter(n=>!p||DI[n].prov===p).sort((a,b)=>popOf(b)-popOf(a));
const slug=n=>n.toLocaleLowerCase('tr').replace(/[ığüşöç ]/g,c=>({'ı':'i','ğ':'g','ü':'u','ş':'s','ö':'o','ç':'c',' ':'-'})[c]);
/* sel: open district, prov: province in focus, lmSel: open landmark, mode: 0 terrain, 1 population */
let lang='tr',L=UI.tr,DA,dem,sel=null,prov=null,lmSel=null,mode=0,hover=null;
const VE=8,LON=27.1,LAT=41.27,KX=83.7,KZ=111.1,X=o=>(o-LON)*KX,Z=a=>-(a-LAT)*KZ;
const text=n=>DI[n][lang];
const num=(n,d=0)=>new Intl.NumberFormat(L.loc,{maximumFractionDigits:d}).format(n);
function hAt(o,a){let x=(o-DA.W)/DA.dx,y=(DA.N-a)/DA.dy;x=Math.max(0,Math.min(DA.nx-1.001,x));y=Math.max(0,Math.min(DA.ny-1.001,y));const i=x|0,j=y|0,u=x-i,v=y-j,k=j*DA.nx+i;return(dem[k]*(1-u)+dem[k+1]*u)*(1-v)+(dem[k+DA.nx]*(1-u)+dem[k+DA.nx+1]*u)*v}
const inside=(r,x,y)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[p,q]=r[j];if((b>y)!==(q>y)&&x<(p-a)*(y-b)/(q-b)+a)c=!c}return c};

/* ---- scene ---- */
const cv=$('gl');let R,scene,cam,root;const G={},labs={},ray=new THREE.Raycaster;
const cg={x:0,y:0,z:2,r:190,a:-.35,p:.82},cn={...cg};
function build(){
 R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.localClippingEnabled=true;scene=new THREE.Scene;cam=new THREE.PerspectiveCamera(32,1,1,1500);
 G._hemi=new THREE.HemisphereLight('#fff','#5f7a78',.62);scene.add(G._hemi);const s=G._sun=new THREE.DirectionalLight('#fff1d6',.56);s.position.set(-70,62,34);scene.add(s);
 const x0=X(DA.W),x1=X(DA.W+(DA.nx-1)*DA.dx),z0=Z(DA.N),z1=Z(DA.N-(DA.ny-1)*DA.dy),w=x1-x0,d=z1-z0;
 // the block the model stands on, with the sea on top
 const bx=new THREE.Mesh(new THREE.BoxGeometry(w,4,d),[0,0,1,0,0,0].map(i=>new THREE.MeshLambertMaterial({color:i?'#2e8dac':'#17566b'})));bx.position.set((x0+x1)/2,-2,(z0+z1)/2);scene.add(bx);G._sea=bx;
 // neighbours in plain grey; the province itself is cut out below
 const m=document.createElement('canvas');m.width=DA.nx;m.height=DA.ny;const q=m.getContext('2d',{willReadFrequently:true});q.fillStyle='#fff';for(const k in DA.d){q.beginPath();DA.d[k].ring.forEach(([o,a])=>q.lineTo((o-DA.W)/DA.dx,(DA.N-a)/DA.dy));q.fill()}const md=q.getImageData(0,0,DA.nx,DA.ny).data;
 const st=2,nx=Math.floor((DA.nx-1)/st)+1,ny=Math.floor((DA.ny-1)/st)+1,P=new Float32Array(nx*ny*3),I=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*st*DA.nx+i*st,e=!i||!j||i===nx-1||j===ny-1,h=dem[k];P.set([X(DA.W+i*st*DA.dx),e?-.3:md[k*4+3]>200?-.3:h<=0?-.35:Math.max(.05,h*VE/1000),Z(DA.N-j*st*DA.dy)],(j*nx+i)*3);if(i<nx-1&&j<ny-1){const a=j*nx+i;I.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}}
 const ng=new THREE.BufferGeometry;ng.setAttribute('position',new THREE.BufferAttribute(P,3));ng.setIndex(I);ng.computeVertexNormals();G._land=new THREE.Mesh(ng,new THREE.MeshLambertMaterial({color:'#b3bdb8'}));scene.add(G._land);
 for(const n in DA.d)district(n);movers()}
/* the surface of a district: rivers, roads and railway drawn at px pixels per km */
function paint(n,b,px){const r=DA.d[n].ring;
 const T=document.createElement('canvas'),W=Math.min(2048,Math.round((b[2]-b[0])*KX*px)),Hh=Math.round(W*(b[3]-b[1])*KZ/((b[2]-b[0])*KX));T.width=W;T.height=Hh;const q=T.getContext('2d'),u=o=>(o-b[0])/(b[2]-b[0])*W,v=a=>(b[3]-a)/(b[3]-b[1])*Hh,path=l=>{q.beginPath();l.forEach(([o,a])=>q.lineTo(u(o),v(a)))},km=W/((b[2]-b[0])*KX);
 path(r);q.closePath();q.fillStyle='#fff';q.fill();q.globalCompositeOperation='source-atop';q.lineJoin=q.lineCap='round';
 for(const[a,l]of DA.riv){path(l);q.strokeStyle='#3aa0d8';q.lineWidth=km*Math.min(.75,.2+a/6000);q.stroke()}
 for(const[a,l]of DA.road){path(l);q.strokeStyle='#7a5a2e';q.lineWidth=km*(a?.95:.66);q.stroke();path(l);q.strokeStyle=a?'#ffb02e':'#fff6dc';q.lineWidth=km*(a?.6:.36);q.stroke()}
 for(const l of DA.rail){path(l);q.strokeStyle='#2b2b33';q.lineWidth=km*.52;q.stroke();q.setLineDash([km*.9,km*.9]);path(l);q.strokeStyle='#fff';q.lineWidth=km*.26;q.stroke();q.setLineDash([])}
 path(r);q.closePath();q.strokeStyle='#4a4632';q.lineWidth=km*.45;q.stroke();
 // roads, rail and rivers again on a self-lit layer, so the field colours do not swallow them
 const E=document.createElement('canvas');E.width=W;E.height=Hh;const e=E.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,W,Hh);e.lineCap=e.lineJoin='round';const ln=(l,c,w,d=[])=>{e.setLineDash(d);e.beginPath();l.forEach(([o,a])=>e.lineTo(u(o),v(a)));e.strokeStyle=c;e.lineWidth=km*w;e.stroke()};
 for(const[a,l]of DA.riv)ln(l,'#0d5f96',Math.min(.7,.18+a/6000));for(const[a,l]of DA.road)ln(l,a?'#c76a10':'#a39a80',a?.6:.36);for(const l of DA.rail)ln(l,'#d8d8e0',.26,[km*.9,km*.9]);
 const ex=new THREE.CanvasTexture(E),tx=new THREE.CanvasTexture(T);tx.anisotropy=8;return[tx,ex]}
function sharp(n){const g=G[n],m=g.top.material;if(!g.lo)g.lo=[m.map,m.emissiveMap];const[a,b]=paint(n,g.b,Math.min(24,1500/g.size));m.map=a;m.emissiveMap=b}
function soft(n){const g=G[n],m=g.top.material;if(g.lo&&m.map!==g.lo[0]){m.map.dispose();m.emissiveMap.dispose();[m.map,m.emissiveMap]=g.lo}}
function district(n){const D=DA.d[n],r=D.ring,lo=r.map(p=>p[0]),la=r.map(p=>p[1]),b=[Math.min(...lo)-.006,Math.min(...la)-.006,Math.max(...lo)+.006,Math.max(...la)+.006],nx=Math.ceil((b[2]-b[0])/DA.dx)+1,ny=Math.ceil((b[3]-b[1])/DA.dy)+1;
 const[tx,ex]=paint(n,b,9);
 const P=new Float32Array(nx*ny*3),C=new Float32Array(nx*ny*3),U=new Float32Array(nx*ny*2),I=[],c0=new THREE.Color(DI[n].tint),c1=new THREE.Color('#5b7d46'),c2=new THREE.Color('#8d7a5c'),c=new THREE.Color;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const o=b[0]+(b[2]-b[0])*i/(nx-1),a=b[3]-(b[3]-b[1])*j/(ny-1),h=Math.max(6,hAt(o,a)),k=j*nx+i;P.set([X(o),h*VE/1000,Z(a)],k*3);c.copy(c0).lerp(c1,Math.min(.85,Math.max(0,(h-90)/330))).lerp(c2,Math.min(.8,Math.max(0,(h-480)/500)));C.set([c.r,c.g,c.b],k*3);U.set([i/(nx-1),1-j/(ny-1)],k*2);if(i<nx-1&&j<ny-1)I.push(k,k+nx,k+1,k+1,k+nx,k+nx+1)}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const top=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tx,emissive:'#fff',emissiveMap:ex,vertexColors:true,alphaTest:.5}));
 // side walls follow the border; whatever would sink below the sea is clipped
 const w=[],wi=[];for(let i=0;i<r.length-1;i++){const[p0,p1]=[r[i],r[i+1]],m=Math.max(1,Math.ceil(Math.hypot((p1[0]-p0[0])*KX,(p1[1]-p0[1])*KZ)/.5));for(let s=0;s<m;s++){const o=p0[0]+(p1[0]-p0[0])*s/m,a=p0[1]+(p1[1]-p0[1])*s/m;w.push(X(o),Math.max(6,hAt(o,a))*VE/1000,Z(a),X(o),-16,Z(a))}}const N=w.length/6;for(let i=0;i<N;i++){const a=i*2,e=(i+1)%N*2;wi.push(a,a+1,e,e,a+1,e+1)}
 const wg=new THREE.BufferGeometry;wg.setAttribute('position',new THREE.Float32BufferAttribute(w,3));wg.setIndex(wi);wg.computeVertexNormals();const side=new THREE.Mesh(wg,new THREE.MeshLambertMaterial({color:c0.clone().multiplyScalar(.62),side:THREE.DoubleSide,clippingPlanes:[new THREE.Plane(V3(0,1,0),.02)]}));
 const grp=new THREE.Group;grp.add(top,side);scene.add(grp);const cx=X((b[0]+b[2])/2),cz=Z((b[1]+b[3])/2),size=Math.max((b[2]-b[0])*KX,(b[3]-b[1])*KZ);
 G[n]={grp,top,side,b,size,cx,cz,y:0,dim:1,lm:null,tick:[],base:c0.clone().multiplyScalar(.62)};nature(n)}
// Trees where the hills carry forest, houses around each settlement, and a light over every house for the night view.
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
/* where forest grows, by eye: Strandzha, Ganos, the Koru hills and the hills north of Edirne */
const wood=(o,a,h)=>a>41.47&&o>27.6?.75:a>41.68&&o>27.1&&h>230?.7:a>41.8&&h>280?.35:a<40.86&&o>27&&h>230?Math.min(.8,(h-200)/420):a<40.78&&o<26.95&&h>110?.55:0;
function nature(n){const g=G[n],r=DA.d[n].ring,b=g.b,T=[],H=[];for(let i=0;i<g.size*g.size*1.25;i++){const o=b[0]+(b[2]-b[0])*rnd(),a=b[1]+(b[3]-b[1])*rnd(),h=hAt(o,a),w=wood(o,a,h);if(rnd()<w&&inside(r,o,a))T.push([o,a,h,.75+rnd()*.7])}
 const mk=(geo,m,l,f)=>{const x=new THREE.InstancedMesh(geo,m,Math.max(1,l.length));l.forEach((p,i)=>x.setMatrixAt(i,f(p)));if(!l.length)x.count=0;x.frustumCulled=false;g.grp.add(x);return x},M=new THREE.Matrix4,Q=new THREE.Quaternion,U=V3(0,1,0),cone=new THREE.ConeGeometry(.26,.95,6);cone.translate(0,.42,0);
 g.treeM=new THREE.MeshLambertMaterial({color:'#2f6b3f',flatShading:true});mk(cone,g.treeM,T,p=>M.compose(V3(X(p[0]),p[2]*VE/1000,Z(p[1])),Q,V3(p[3],p[3],p[3])).clone());
 g.set=DA.set.filter(s=>s[3]===n);for(const[nm,o,a]of g.set){const main=nm===n,c=main?Math.min(95,14+popOf(n)/3400):9,R1=main?.9+Math.sqrt(popOf(n))/210:.7;for(let i=0;i<c;i++){const q=Math.sqrt(rnd())*R1,t=rnd()*6.283,x=o+Math.cos(t)*q/KX,y=a+Math.sin(t)*q/KZ;if(inside(r,x,y))H.push([x,y,Math.max(6,hAt(x,y)),main?.25+(1-q/R1)*Math.min(1.5,popOf(n)/170000)*(.5+rnd()*.7):.2,rnd()*1.57])}}
 const box=new THREE.BoxGeometry(.27,1,.27);box.translate(0,.5,0);g.houseM=new THREE.MeshLambertMaterial({color:'#fff'});g.H=H;g.houses=mk(box,g.houseM,H,p=>M.compose(V3(X(p[0]),p[2]*VE/1000-.03,Z(p[1])),Q.setFromAxisAngle(U,p[4]),V3(1,p[3],1)).clone());const cs=['#f7efe0','#e9c9a6','#e5eaea','#d98f6a'].map(c=>new THREE.Color(c));H.forEach((_,i)=>g.houses.setColorAt(i,cs[i%4]));
 const lg=new THREE.BufferGeometry;lg.setAttribute('position',new THREE.Float32BufferAttribute(H.flatMap(p=>[X(p[0]),p[2]*VE/1000+p[3]+.1,Z(p[1])]),3));g.glow=new THREE.Points(lg,glowM());g.glow.frustumCulled=false;g.glow.visible=false;g.grp.add(g.glow)}
let gT;function glowM(){if(!gT){const c=document.createElement('canvas');c.width=c.height=32;const q=c.getContext('2d'),f=q.createRadialGradient(16,16,0,16,16,16);f.addColorStop(0,'#fff');f.addColorStop(.25,'#ffd782');f.addColorStop(1,'rgba(255,170,60,0)');q.fillStyle=f;q.fillRect(0,0,32,32);gT=new THREE.CanvasTexture(c)}return new THREE.PointsMaterial({map:gT,size:2.2,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})}
// hide the houses that would poke through a landmark while its district is open
function clear(n,on){const g=G[n],m=new THREE.Matrix4,z=new THREE.Matrix4().makeScale(0,0,0);if(!g.keep)g.keep=g.H.map((_,i)=>{g.houses.getMatrixAt(i,m);return m.clone()});g.H.forEach((p,i)=>g.houses.setMatrixAt(i,on&&g.pt.some(q=>Math.max(Math.abs(q.position.x-X(p[0])),Math.abs(q.position.z-Z(p[1])))<g.s*1.3)?z:g.keep[i]));g.houses.instanceMatrix.needsUpdate=true;const h=g.H;g.glow.geometry.setDrawRange(0,h.length)}
/* traffic on the real lines: a train, cars and ships */
/* which district a point is in; boxes first, since this runs for every car */
function at(o,a){for(const n of NAMES){const b=G[n].b;if(o>b[0]&&o<b[2]&&a>b[1]&&a<b[3]&&inside(DA.d[n].ring,o,a))return n}}
const MV=[];function track(l){const p=l.map(([o,a])=>[X(o),Z(a),o,a]),c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{L:c[c.length-1],at(d){let i=1;while(i<c.length-1&&c[i]<d)i++;const t=Math.max(0,Math.min(1,(d-c[i-1])/(c[i]-c[i-1]||1))),a=p[i-1],b=p[i];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t,Math.atan2(-(b[1]-a[1]),b[0]-a[0])]}}}
function movers(){const put=(geo,c,tr,sp,off)=>{const m=new THREE.Mesh(geo,mat(c));scene.add(m);MV.push(t=>{const u=((t*sp+off)%(2*tr.L)+2*tr.L)%(2*tr.L),d=u>tr.L?2*tr.L-u:u,[x,z,o,a,r]=tr.at(d),n=at(o,a);m.visible=!sel&&!mode&&!!n&&(!prov||DI[n].prov===prov);if(n)m.position.set(x,Math.max(6,hAt(o,a))*VE/1000+G[n].y+.22,z);m.rotation.y=r})};
 const w=new THREE.BoxGeometry(1.5,.55,.5);DA.rail.slice(0,3).forEach((l,j)=>{const T=track(l);for(let i=0;i<4;i++)put(w,i?'#fff':'#c8102e',T,2.6+j*.3,j*40-i*1.65)});const car=new THREE.BoxGeometry(.62,.36,.36),cs=['#c8102e','#1f5fa8','#fff','#ffc629','#2f7f5f'];DA.road.map(x=>track(x[1])).filter(t=>t.L>14).forEach((t,k)=>{for(let i=0;i<Math.round(t.L/16);i++)put(car,cs[(i+k)%5],t,1.6+(i%3)*.35,i*16.3)});
 [[27.62,40.86,9],[27.95,40.8,13],[27.5,40.72,7],[28.2,41.85,9],[26.2,40.52,5]].forEach(([o,a,R1],i)=>{const g=new THREE.Group,k=kit(g);k.box(2.1,.35,.6,i%2?'#1b3a57':'#c8102e');k.box(.45,.5,.5,'#fff',-.7,.35);for(let j=0;j<3;j++)k.box(.36,.25,.45,['#ffc629','#2f7f5f','#c25a35'][j],-.1+j*.42,.35);scene.add(g);MV.push(t=>{const u=t*.05*(i%2?-1:1)+i*2;g.position.set(X(o)+Math.cos(u)*R1,.02,Z(a)+Math.sin(u)*R1*.45);g.rotation.y=-u-(i%2?-1:1)*Math.PI/2;g.visible=!sel})})}
let night=false;function setNight(v){night=v;$('stage').classList.toggle('night',v);G._hemi.intensity=v?.5:.62;G._hemi.color.set(v?'#7f97dc':'#fff');G._sun.intensity=v?.3:.56;G._sun.color.set(v?'#9db4ff':'#fff1d6');for(const n in DI)G[n].glow.visible=v;dirty=true}
let tour=0,tourI=0;function setTour(v){clearTimeout(tour);tour=0;if(v){const go=()=>{const l=list(prov),n=l[(tourI>>1)%l.length],k=DI[n].models.length;tourI&1?select(n,(tourI>>1)%k):select(n);tourI++;tour=setTimeout(go,tourI&1?3600:4200)};tourI=0;go()}modes()}
function models(n){const g=G[n];if(g.lm)return;g.lm=new THREE.Group;g.grp.add(g.lm);const s=Math.max(1.5,Math.min(3.1,Math.sqrt(DA.d[n].area)*.1));g.s=s;const P=DA.d[n].pts.map(p=>[...p]),R0=DA.d[n].ring;
 // models closer than their own width step apart, staying inside the border
 for(let t=0;t<60;t++)for(let i=0;i<P.length;i++)for(let j=0;j<i;j++){const x=(P[i][0]-P[j][0])*KX||.1,y=(P[i][1]-P[j][1])*KZ||.1,q=Math.hypot(x,y),w=2.45*s;if(q<w){const k=(w-q)/q*.25;[[i,k],[j,-k]].forEach(([a,f])=>{const o=P[a][0]+x*f/KX,b=P[a][1]+y*f/KZ;if(inside(R0,o,b))P[a]=[o,b];else{const c=DA.d[n].c,u=.04;P[a]=[P[a][0]+(c[0]-P[a][0])*u,P[a][1]+(c[1]-P[a][1])*u]}})}}
 g.pt=P.map(([o,a],i)=>{const m=new THREE.Group,k=kit(m);k.g=m;MODEL[DI[n].models[i]](k,g.tick);let y=0;for(const[u,v]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])y=Math.max(y,Math.min(hAt(o+u*s/KX,a+v*s/KZ),hAt(o,a)+90));m.position.set(X(o),Math.max(6,y)*VE/1000,Z(a));m.scale.setScalar(.001);m.userData.i=i;g.lm.add(m);return m});g.tick.forEach(f=>f(3))}

/* ---- moves ---- */
let born=0,dirty=true,moverState=-1;const wide=()=>innerWidth>820;
function view(){const as=cv.clientWidth/Math.max(1,cv.clientHeight),f=Math.max(1,1.12/as);if(sel){const g=G[sel];if(lmSel!=null){const m=g.pt[lmSel];Object.assign(cg,{x:m.position.x,y:m.position.y+1.6+g.s*.5,z:m.position.z,r:g.s*8.4*Math.max(1,.9/as),p:1.05})}else Object.assign(cg,{x:g.cx,y:2.5,z:g.cz,r:(g.size*1.62+9)*f,p:.9})}else {const ns=list(prov),b=ns.map(n=>G[n].b),x0=X(Math.min(...b.map(q=>q[0]))),x1=X(Math.max(...b.map(q=>q[2]))),z0=Z(Math.max(...b.map(q=>q[3]))),z1=Z(Math.min(...b.map(q=>q[1]))),w=x1-x0,d=z1-z0;Object.assign(cg,{x:(x0+x1)/2,y:0,z:(z0+z1)/2+d*.05,r:Math.max(w*1.75*Math.max(1,1.25/as),d*2)*(mode?1.04:1),p:mode?.95:.76,a:prov?-.2:-.25})};dirty=true}
function select(n,i=null){if(sel!==n){born=performance.now();if(sel){clear(sel,false);soft(sel)}if(n){models(n);clear(n,true);sharp(n)}}sel=n;if(n&&prov!==DI[n].prov){prov=DI[n].prov;modes()}lmSel=i;hover=null;view();panel();labels();link()}
function focus(p){prov=p;select(null);modes()}
/* the address follows the view, so any district can be shared: #edirne, #kesan */
let quiet=false;function link(){const h=sel?slug(sel):prov||'';if(location.hash.slice(1)===h)return;try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch{}}
function fromLink(){const h=decodeURIComponent(location.hash.slice(1)),n=NAMES.find(n=>slug(n)===h);if(n){select(n);return true}if(PV[h]){focus(h);return true}return false}
function step(t){for(const n in DI){const g=G[n],away=prov&&DI[n].prov!==prov,up=mode&&!sel?(away?0:popOf(n)/MAX*16):sel===n?1.6:hover===n?1.3:0,dm=sel?(sel===n?1:.36):away?.42:1;if(Math.abs(g.y-up)>.004||Math.abs(g.dim-dm)>.004){g.y+=still?up-g.y:(up-g.y)*.14;g.dim+=still?dm-g.dim:(dm-g.dim)*.14;dirty=true}g.grp.position.y=g.y;g.top.material.color.setScalar(g.dim);g.top.material.emissiveIntensity=g.dim*(night?.55:.8);g.side.material.color.copy(g.base).multiplyScalar(g.dim);g.treeM.color.set('#2f6b3f').multiplyScalar(g.dim);g.houseM.color.setScalar(g.dim);
  if(g.lm){const on=sel===n;g.lm.visible=on;if(on)g.pt.forEach((m,i)=>{const u=still?1:Math.max(.001,Math.min(1,(t-born-250-i*160)/520)),e=u>=1?1:1-Math.pow(2,-9*u)*Math.cos(u*9);m.scale.setScalar(g.s*e*(lmSel==null||lmSel===i?1:.6))})}}
 const d=sel?.36:prov?.6:1;G._land.material.color.set('#b3bdb8').multiplyScalar(d);G._sea.material[2].color.set('#2e8dac').multiplyScalar(sel?.55:1);
 for(const k in cn){const v=cg[k]-cn[k];if(Math.abs(v)>.0005){cn[k]+=still?v:v*.11;dirty=true}}
 if(!still&&!sel&&!mode){MV.forEach(f=>f(t/1000));dirty=true}else if(moverState!==(sel||mode)){MV.forEach(f=>f(still?5:t/1000));dirty=true}moverState=sel||mode;
 if(sel&&!still){G[sel].tick.forEach(f=>f(t/1000));dirty=true}}
let slow=0,lf=0;
function frame(t){if(t-lf>60&&t-lf<900){if(++slow===40)R.setPixelRatio(1),size2();}else if(slow<40)slow=Math.max(0,slow-.5);lf=t;step(t);if(dirty&&!document.hidden){dirty=false;const w=cv.clientWidth,h=cv.clientHeight;cam.position.set(cn.x+Math.sin(cn.a)*Math.sin(cn.p)*cn.r,cn.y+Math.cos(cn.p)*cn.r,cn.z+Math.cos(cn.a)*Math.sin(cn.p)*cn.r);cam.lookAt(cn.x,cn.y,cn.z);cam.near=Math.max(.5,cn.r*.04);cam.updateProjectionMatrix();R.render(scene,cam);place(w,h)}requestAnimationFrame(frame)}
function size2(){const w=cv.clientWidth,h=cv.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;dirty=true}function size(){size2();view()}
/* labels keep clear of one another: later ones step up */
function place(w,h){const used=[],v=V3(0,0,0);for(const e of $('labs').children){const[n,i]=[e.dataset.n,e.dataset.i],p=e.dataset.p;if(p){const[o,a,h]=p.split(',').map(Number);v.set(X(o),h+(n?G[n].y:0),Z(a))}else if(i!==undefined){const m=G[n].pt[i];v.set(m.position.x,m.position.y+G[n].y+G[n].s*2.25,m.position.z)}else{const[o,a]=DA.d[n].c;v.set(X(o),Math.max(6,hAt(o,a))*VE/1000+G[n].y+1,Z(a))}v.project(cam);const W=e.offsetWidth,H=e.offsetHeight;if(p){const x=(v.x+1)/2*w-W/2,y=(1-v.y)/2*h-H/2,hitB=used.some(b=>x<b[0]+b[2]&&x+W>b[0]&&y<b[1]+b[3]&&y+H>b[1]);e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.style.visibility=v.z<1&&!hitB&&x>0&&x+W<w&&y>50&&y+H<h?'visible':'hidden';if(!hitB)used.push([x,y,W,H]);continue}let x=(v.x+1)/2*w-W/2,y=(1-v.y)/2*h-H/2;x=Math.max(4,Math.min(w-W-4,x));for(let t=0;t<(i===undefined?0:8);t++){const u=used.find(b=>x<b[0]+b[2]+3&&x+W+3>b[0]&&y<b[1]+b[3]+3&&y+H+3>b[1]);if(!u)break;y=u[1]-H-4}const lost=i===undefined&&used.some(b=>x<b[0]+b[2]&&x+W>b[0]&&y<b[1]+b[3]&&y+H>b[1])&&hover!==n;if(!lost)used.push([x,y,W,H]);e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.style.visibility=!lost&&v.z<1&&y>-H&&y<h?'visible':'hidden'}}
function labels(){$('labs').className=sel?'':prov?'mid':'all';$('labs').replaceChildren(...(sel?DI[sel].models.map((_,i)=>{const b=el('button',lmSel===i?'on':'',text(sel)[i+1][0]);b.dataset.n=sel;b.dataset.i=i;b.onclick=()=>select(sel,lmSel===i?null:i);return b}):list(prov).map(n=>{const b=el('button',hover===n?'on':'',mode?`${n} ${num(popOf(n)/1000)}${L.k}`:n);b.dataset.n=n;b.onclick=()=>select(n);b.onpointerenter=()=>over(n);b.onpointerleave=()=>over(null);return b})));
 const tag=(t,c,o,a,h,n)=>{const e=el('span',c,t);e.dataset.p=[o,a,h];if(n)e.dataset.n=n;$('labs').append(e)};
 if(sel)G[sel].set.forEach(([t,o,a])=>tag(t,'',o,a,Math.max(6,hAt(o,a))*VE/1000+(t===sel?2.4:.9),sel));else{L.seas.forEach(([t,o,a])=>tag(t,'sea',o,a,0));if(!mode)L.peaks.forEach(([t,n])=>{if(!prov||DI[n].prov===prov)tag(t,'pk',...DA.d[n].topAt,8.6)})}dirty=true}
function over(n){if(hover===n||sel)return;hover=n;[...$('labs').children].forEach(e=>e.classList.toggle('on',e.dataset.n===n));cv.style.cursor=n?'pointer':'';dirty=true}
function pick(h){const o=h.point.x/KX+LON,a=LAT-h.point.z/KZ;return[o,a]}
function hit(e){const b=cv.getBoundingClientRect(),p={x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2};ray.setFromCamera(p,cam);if(sel){const h=ray.intersectObjects(G[sel].lm.children,true)[0];if(h){let o=h.object;while(o.userData.i===undefined)o=o.parent;return{i:o.userData.i}}}
 const hs=ray.intersectObjects(NAMES.flatMap(n=>[G[n].top,G[n].side]));for(const h of hs){const n=NAMES.find(k=>G[k].top===h.object||G[k].side===h.object),pt=pick(h);if(h.object===G[n].side?h.point.y>0:inside(DA.d[n].ring,...pt))return{n,pt}}return{}}
const setTourOff=()=>{if(tour)setTour(false)};const pts=new Map;let moved=0,pinch=0,hv=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)moved=0;pinch=0};
cv.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o){if(e.pointerType==='mouse'&&performance.now()-hv>45){hv=performance.now();const h=hit(e);if(!sel)over(h.n&&(!prov||DI[h.n].prov===prov)?h.n:null);$('tip').textContent=h.n&&h.pt?L.read(h.n,num(Math.max(0,hAt(...h.pt))),num(h.pt[0],3),num(h.pt[1],3)):L.tip}return}setTourOff();const dx=e.clientX-o[0],dy=e.clientY-o[1];moved+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.clientX,e.clientY]);
 const pan=()=>{const k=cg.r*.0011/(pts.size||1);cg.x-=(Math.cos(cg.a)*dx+Math.sin(cg.a)*dy)*k;cg.z-=(-Math.sin(cg.a)*dx+Math.cos(cg.a)*dy)*k;cg.x=Math.max(-110,Math.min(110,cg.x));cg.z=Math.max(-105,Math.min(105,cg.z))};
 if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;pan()}else if(e.buttons===2||e.shiftKey)pan();else if(moved>5){cg.a-=dx*.006;cg.p=Math.max(.12,Math.min(1.42,cg.p-dy*.005))}dirty=true};
cv.onpointerup=e=>{if(pts.size===1&&moved<7){const h=hit(e);if(h.i!==undefined)select(sel,h.i===lmSel?null:h.i);else if(h.n)h.n===sel?lmSel!=null&&select(sel):select(h.n);else if(sel)lmSel!=null?select(sel):select(null);else if(prov)focus(null)}pts.delete(e.pointerId);pinch=0};cv.onpointercancel=e=>pts.delete(e.pointerId);cv.oncontextmenu=e=>e.preventDefault();
const zoom=k=>{cg.r=Math.max(7,Math.min(700,cg.r*k));dirty=true};cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0025))},{passive:false});$('zi').onclick=()=>zoom(.75);$('zo').onclick=()=>zoom(1.33);
addEventListener('keydown',e=>{if(e.key==='Escape')sel?lmSel!=null?select(sel):select(null):prov&&focus(null)});

/* ---- panel ---- */
function langButton(){const b=el('button','',L.other);b.id='lang';b.lang=lang==='tr'?'en':'tr';b.onclick=()=>{setLang(lang==='tr'?'en':'tr');try{localStorage.setItem('lang',lang)}catch{}};return b}
function sources(){const s=el('div','src');s.append(...[L.src,L.cr,L.by].map(t=>el('p','',t)));for(const[t,h]of[['GitHub: buraktnrvrdi','https://github.com/buraktnrvrdi'],['buraktnrvrdi.github.io','https://buraktnrvrdi.github.io']]){const a=el('a','',t);a.href=h;s.append(a)}return s}
function crumbs(){const c=el('nav','crumb'),add=(t,f)=>{const b=el('button','',t);b.onclick=f;c.append(b)};c.setAttribute('aria-label',L.path);if(prov)add('← Trakya',()=>focus(null));if(sel)add(PV[prov].name,()=>select(null));return c}
function row(n,label,value,max,f){const e=el('button','li'),s=el('span'),r=el('s');s.append(label,el('b','',num(value)));r.style.width=value/max*100+'%';if(n)r.style.background=DI[n].tint;e.append(s,r);e.onclick=f;return e}
function panel(){const S=$('side'),hd=el('div','hd');
 if(!sel){const l=list(prov),big=el('p','big',num(sum(l)));big.append(el('small','',L.tot(l.length)));if(prov){hd.append(crumbs(),langButton())}else hd.append(el('h1','','Trakya 3D'),langButton());
  const out=[hd];if(prov){const h=el('h2','',PV[prov].name);h.style.marginTop='14px';out.push(h)}out.push(el('p','lead',prov?PV[prov][lang]:L.lead),big);
  if(!prov){const m=Math.max(...Object.keys(PV).map(p=>sum(list(p))));out.push(el('h3','',L.provs),...Object.keys(PV).sort((a,b)=>sum(list(b))-sum(list(a))).map(p=>row(list(p)[0],PV[p].name,sum(list(p)),m,()=>focus(p))),el('h3','',L.dists))}
  out.push(...l.map(n=>{const e=row(n,n,popOf(n),popOf(l[0]),()=>select(n));e.onpointerenter=()=>over(n);e.onpointerleave=()=>over(null);return e}),sources());S.replaceChildren(...out);S.scrollTop=0;return}
 const D=DA.d[sel],I=DI[sel],T=text(sel),dl=el('dl'),l=list(prov),o=l.indexOf(sel),now=I.pop[I.pop.length-1],was=I.pop[I.pop.length-2],df=now[1]-was[1];hd.append(crumbs(),langButton());
 [[L.pop,num(now[1])],[L.dens,`${num(now[1]/D.area)} ${L.per}`],[L.area,`${num(D.area)} km²`],[L.top,`~${num(D.top)} m`]].forEach(([k,v])=>{const d=el('div');d.append(el('dt','',k),el('dd','',v));dl.append(d)});
 const h=el('h2','',sel),nv=el('div','nav'),sh=el('button','share',L.share);h.style.marginTop='14px';[[L.prev,-1],[L.next,1]].forEach(([t,k])=>{const n=l[(o+k+l.length)%l.length],b=el('button','',`${t}: ${n}`);b.onclick=()=>select(n);nv.append(b)});
 sh.onclick=async()=>{const u=location.href.split('#')[0]+'#'+slug(sel);try{await navigator.clipboard.writeText(u);sh.textContent=L.copied}catch{sh.textContent=u}};
 const yr=el('div','yr');yr.style.gridTemplateColumns=`repeat(${I.pop.length},1fr)`;I.pop.forEach(([y,v])=>{const d=el('div');d.append(el('span','',y),el('b','',num(v)));yr.append(d)});
 S.replaceChildren(hd,h,el('p','lead',T[0]),dl,el('p','dim',`${L.rank(PV[prov].name,o+1)} ${(df>0?L.up:L.dn)(was[0],now[0],num(Math.abs(df)))}`),yr,el('h3','',L.places),...I.models.map((_,i)=>{const[t,x]=T[i+1],b=el('button','lm');b.append(el('strong','',t),el('span','',x));b.setAttribute('aria-pressed',lmSel===i);b.onclick=()=>select(sel,lmSel===i?null:i);return b}),nv,sh,sources());if(lmSel==null)S.scrollTop=0}
function modes(){const B=(t,on,f)=>{const b=el('button','',t);b.setAttribute('aria-pressed',!!on);b.onclick=f;return b},stop=()=>{if(tour){clearTimeout(tour);tour=0}};
 $('prov').replaceChildren(B('Trakya',!prov,()=>{stop();focus(null)}),...Object.keys(PV).map(p=>B(PV[p].name,prov===p,()=>{stop();focus(p)})));
 $('mode').replaceChildren(...L.modes.map((t,i)=>B(t,i===mode&&!tour,()=>{mode=i;stop();select(null);modes()})),B(L.night,night,()=>{setNight(!night);modes()}),B(tour?L.stop:L.tour,tour,()=>{const on=!tour;mode=0;setTour(on);if(!on)select(null)}))}
function setLang(x){lang=UI[x]?x:'tr';L=UI[lang];document.documentElement.lang=lang;if(DA)modes();$('tip').textContent=L.tip;$('zi').setAttribute('aria-label',L.in);$('zo').setAttribute('aria-label',L.out);cv.setAttribute('aria-label',L.lead);if(DA){panel();if(R)labels()}}
async function start(){let f=navigator.language?.startsWith('tr')?'tr':'en';try{f=localStorage.getItem('lang')||f}catch{}setLang(f);
 try{const r=await fetch('data/map.json');if(!r.ok)throw 0;const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;$('load').textContent=L.load(Math.round(n/1024))}DA=await new Response(new Blob(ch)).json();
  const z=Uint8Array.from(atob(DA.dem),c=>c.charCodeAt(0)),d=new Int16Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());for(let j=0;j<DA.ny;j++)for(let i=1;i<DA.nx;i++)d[j*DA.nx+i]+=d[j*DA.nx+i-1];dem=d}
 catch{$('load').textContent=L.bad;return}
 panel();try{build()}catch(e){console.error(e);$('load').textContent=L.nogl;R=null;return}$('load').remove();modes();new ResizeObserver(size).observe($('stage'));size();if(!fromLink())labels();Object.assign(cn,cg);if(!still)Object.assign(cn,{r:cg.r*1.5,a:cg.a-.8});addEventListener('hashchange',fromLink);requestAnimationFrame(frame)}
start();
