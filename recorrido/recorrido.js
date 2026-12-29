// "Ni un ladrillo": el recorrido de la muestra. Coordenadas del plano (x,y,z) en metros como en Rhino/Blender; en Three.js son (x,z,-y).
import * as THREE from 'three';
import {GLTFLoader} from './lib/addons/loaders/GLTFLoader.js';
import {EXRLoader} from './lib/addons/loaders/EXRLoader.js';
import {MeshoptDecoder} from './lib/addons/libs/meshopt_decoder.module.js';
import {Reflector} from './lib/addons/objects/Reflector.js';

const $=i=>document.getElementById(i), V=(x,y,z)=>new THREE.Vector3(x,z,-y), M='modelo/';
const movil=matchMedia('(pointer:coarse)').matches, quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
// idioma: el que se escogio en el resto del sitio (sitio.js); si no hay, el del navegador
let L10=null; try{L10=localStorage.getItem('knox-idioma')}catch{} const en=L10?L10==='en':!/^es/i.test(navigator.language||'');
const T10=en?{carga:'Loading the model',luz:'Turning on the evening light',medidas:'Measures',completa:'Full screen',volver:'Back',titulo:'Ni un ladrillo',alto:'3.10 m high',ventana:'Window',dedo:'Drag to look. Tap the floor or use the stick to walk.',mouse:'Drag to look. Walk with WASD or the arrows, or click on the floor.',fallo:'The walkthrough could not load',recarga:'Reload the page.',vista:'3D view of the room. Arrows or WASD to walk, drag to look.',plano:'Floor plan with your position',ambientes:'Rooms'}
  :{carga:'Cargando el modelo',luz:'Encendiendo la luz de la tarde',medidas:'Medidas',completa:'Pantalla completa',volver:'Volver',titulo:'Ni un ladrillo',alto:'3,10 m de alto',ventana:'Ventanal',dedo:'Arrastra para mirar. Toca el piso o usa la palanca para caminar.',mouse:'Arrastra para mirar. Camina con WASD o las flechas, o haz clic en el piso.',fallo:'No se pudo cargar el recorrido',recarga:'Recarga la página.',vista:'Vista en 3D del cuarto. Flechas o WASD para caminar, arrastra para mirar.',plano:'Plano con tu posición',ambientes:'Ambientes'};
document.documentElement.lang=en?'en':'es'; document.title=T10.titulo+' · KNOX';
for(const [i,t] of [['estado','carga'],['medidas','medidas'],['completa','completa'],['volver','volver'],['titulo','titulo']]) $(i).textContent=T10[t];
$('vista').setAttribute('aria-label',T10.vista);$('plano').setAttribute('aria-label',T10.plano);document.querySelector('nav').setAttribute('aria-label',T10.ambientes);
if(new URLSearchParams(location.search).get('plano')==='afuera') document.body.classList.add('plano-afuera'); // la pagina que lo incrusta ya trae el plano
if(self!==top) $('volver').hidden=true; // dentro de otra pagina ya hay como volver
else $('volver').addEventListener('click',e=>{if(document.referrer.startsWith(location.origin+'/')&&history.length>1){e.preventDefault();history.back()}});
const OJOS=1.6, PASO=1.5, num=(n,d=2)=>en?n.toFixed(d):n.toFixed(d).replace('.',',');

// ---------- ambientes: contorno, entrada sugerida (x, y, mira hacia x, y) y medidas ----------
const SALAS={
  cuarto:{n:en?'Bedroom':'Cuarto',area:28.25,p:[[0,0],[4.6,0],[4.6,6],[-.5,6],[-.5,4.7],[0,4.7]],ir:[3.55,3.05,1.6,.2],caja:[-.5,4.6,0,6],sonda:[2,2.4],cotas:[[[0,.35],[4.6,.35]],[[2.75,0],[2.75,6]]],alto:[4.55,.05]},
  bano:{n:en?'Bathroom':'Baño',area:11.33,p:[[-5,0],[-.2,0],[-.2,2.4],[-5,2.4]],ir:[-1.05,.85,-5,1.0],caja:[-5,-.2,0,2.4],sonda:[-2.4,.8],cotas:[[[-5,.3],[-.2,.3]],[[-1.6,0],[-1.6,2.4]]],alto:[-4.95,.05]},
  closet:{n:'Closet',area:6.08,p:[[-3.4,2.6],[-.2,2.6],[-.2,4.5],[-3.4,4.5]],ir:[-.75,3.72,-3.4,3.6],caja:[-3.4,-.2,2.6,4.5],sonda:[-1.7,3.65],cotas:[[[-3.4,3.7],[-.2,3.7]],[[-1.8,2.6],[-1.8,4.5]]],alto:[-3.35,4.4]}};
const VENTANAL={a:4.20,h:2.85};

// ---------- luz: solo la horneada; el entorno aporta unicamente reflejos, corregidos a la caja del ambiente ----------
const C=THREE.ShaderChunk;
C.lights_fragment_maps=C.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );','');
function conCaja(m,sala){
  const [x0,x1,y0,y1]=sala.caja, [sx,sy]=sala.sonda;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{cMin:{value:new THREE.Vector3(x0,0,-y1)},cMax:{value:new THREE.Vector3(x1,3.1,-y0)},cSonda:{value:V(sx,sy,1.5)}});
    s.vertexShader='varying vec3 vMundo;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMundo=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='varying vec3 vMundo; uniform vec3 cMin,cMax,cSonda;\n'+s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',C.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec',
      'vec3 pm=clamp(vMundo,cMin+.01,cMax-.01); vec3 rd=reflectVec+vec3(1e-5); vec3 tt=max((cMax-pm)/rd,(cMin-pm)/rd); reflectVec=normalize(pm+rd*min(min(tt.x,tt.y),tt.z)-cSonda);\nvec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec'));
  };
  m.customProgramCacheKey=()=>'caja';
}

// ---------- escena ----------
const lienzo=$('vista'), R=new THREE.WebGLRenderer({canvas:lienzo,antialias:true,powerPreference:'high-performance'});
R.toneMapping=THREE.NoToneMapping; // el color final lo pone la tabla de Blender en revelar()
const escena=new THREE.Scene(), cam=new THREE.PerspectiveCamera(62,1,.04,120); cam.rotation.order='YXZ';
let escala=Math.min(devicePixelRatio,movil?1.5:2);
const lienzoLuz=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,colorSpace:THREE.LinearSRGBColorSpace});
function medir(){const w=innerWidth,h=innerHeight;R.setPixelRatio(escala);R.setSize(w,h,false);lienzoLuz.setSize(Math.round(w*escala),Math.round(h*escala));cam.aspect=w/h;cam.fov=w<h?74:62;cam.updateProjectionMatrix()}
addEventListener('resize',medir);medir();

// ---------- revelado: la misma vista AgX de los renders de Cycles, leida de una tabla exportada desde Blender ----------
const revelado=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{luz:{value:lienzoLuz.texture},tabla:{value:null}},
  vertexShader:'out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`precision highp sampler3D;in vec2 u;out vec4 o;uniform sampler2D luz;uniform sampler3D tabla;
    void main(){vec3 c=max(texture(luz,u).rgb,vec3(1e-6));vec3 t=clamp((log2(c)+11.)/17.,0.,1.);t=t*(47./48.)+.5/48.;
    float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;o=vec4(texture(tabla,t).rgb+g/255.,1.);}`});
const hoja=new THREE.Mesh(new THREE.PlaneGeometry(2,2),revelado), camHoja=new THREE.Camera(); hoja.frustumCulled=false;
function revelar(){R.setRenderTarget(lienzoLuz);R.render(escena,cam);R.setRenderTarget(null);R.render(hoja,camHoja)}

// ---------- carga con avance real ----------
const PESO={total:1,ya:0};
async function traer(f){
  const r=await fetch(M+f); if(!r.ok) throw Error(f+' '+r.status);
  const l=r.body.getReader(), p=[]; let n=0;
  for(;;){const {done,value}=await l.read(); if(done)break; p.push(value); n+=value.length; PESO.ya+=value.length; $('barra').value=Math.min(1,PESO.ya/PESO.total)}
  const o=new Uint8Array(n); let k=0; for(const q of p){o.set(q,k);k+=q.length} return o.buffer}
function exr(buf){
  const d=new EXRLoader().setDataType(THREE.HalfFloatType).parse(buf);
  const t=new THREE.DataTexture(d.data,d.width,d.height,d.format,d.type); t.colorSpace=THREE.LinearSRGBColorSpace; t.minFilter=t.magFilter=THREE.LinearFilter; t.generateMipmaps=false; t.flipY=false; t.needsUpdate=true; return t}

const GR={cuarto:'cuarto',muebles:'cuarto',objetos:'cuarto',bano:'bano',closet:'closet'}, espejos=[];
let mapa, solidos=[];
async function cargar(){
  const pesos=await (await fetch(M+'pesos.json')).json(); PESO.total=Object.entries(pesos).reduce((a,[f,b])=>a+(/^luz_(?!papel)/.test(f)&&/_m\./.test(f)!==movil?0:b),0); // en celular, la luz a la mitad de resolucion
  const E={},L={}, ciudadF=traer('ciudad.jpg'), glb=traer('cuarto.glb'), mp=traer('caminable.json'), papelF=traer('luz_papel.exr'), tablaF=traer('color.bin');
  const luz=Object.keys(GR).map(async g=>{L[g]=await traer(`luz_${g}${movil?'_m':''}.exr`)}), ent=Object.keys(SALAS).map(async s=>{E[s]=await traer(`entorno_${s}.exr`)});
  mapa=JSON.parse(new TextDecoder().decode(await mp));
  const img=await createImageBitmap(new Blob([await ciudadF],{type:'image/jpeg'}),movil?{resizeWidth:4096,resizeHeight:2048,imageOrientation:'flipY'}:{imageOrientation:'flipY'});
  const ct=new THREE.Texture(img); ct.flipY=false; ct.colorSpace=THREE.NoColorSpace; ct.minFilter=THREE.LinearFilter; ct.generateMipmaps=false; ct.needsUpdate=true; ciudad(ct);
  const tb=new THREE.Data3DTexture(new Uint8Array(await tablaF),48,48,48); tb.minFilter=tb.magFilter=THREE.LinearFilter; tb.unpackAlignment=1; tb.needsUpdate=true; revelado.uniforms.tabla.value=tb;
  await Promise.all([...luz,...ent]); $('estado').textContent=T10.luz; await new Promise(r=>setTimeout(r,30));
  const pm=new THREE.PMREMGenerator(R);
  for(const s in E){const t=exr(E[s]); t.mapping=THREE.EquirectangularReflectionMapping; E[s]=pm.fromEquirectangular(t).texture; t.dispose()} pm.dispose();
  for(const g in L){L[g]=exr(L[g]); L[g].channel=1; L[g].repeat.y=-1; L[g].offset.y=1} // glTF mide la altura al reves que el EXR
  L.papel=exr(await papelF); L.papel.repeat.y=-1; L.papel.offset.y=1;
  await MeshoptDecoder.ready; const crudo=await glb, gl=await new Promise((ok,no)=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(crudo,'',ok,no));
  return {gl,E,L}}

function ciudad(t){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,toneMapped:false,uniforms:{t:{value:t}},
    vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    // la foto guarda (luz/6)^(1/2.4): asi el sol conserva su brillo real
    fragmentShader:'varying vec3 d;uniform sampler2D t;void main(){vec3 n=normalize(d);gl_FragColor=vec4(pow(texture2D(t,vec2(atan(n.z,n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.14159265+.5)).rgb,vec3(2.4))*6.,1.);}'});
  const o=new THREE.Mesh(new THREE.SphereGeometry(50,48,24),m); o.frustumCulled=false; o.renderOrder=-1; escena.add(o)}

// vidrio fino como en Blender: transparente de frente y con reflejo al mirarlo de costado
function vidrio(E,k){
  const m=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.02,transparent:true,depthWrite:false,side:THREE.DoubleSide,envMap:E[k],envMapIntensity:1}); conCaja(m,SALAS[k]); const b=m.onBeforeCompile;
  m.onBeforeCompile=s=>{b(s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float fz=abs(dot(normalize(vViewPosition),normal));float gg=sqrt(.8225+fz*fz);float ra=(gg-fz)/(gg+fz);float rb=(fz*(gg+fz)-1.)/(fz*(gg-fz)+1.);diffuseColor.a=.35*clamp(.5*ra*ra*(1.+rb*rb),0.,1.)+.015;\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'vidrio'; return m}
function partir(g,lado){const i=g.index,p=g.attributes.position,n=[];for(let k=0;k<i.count;k+=3){const a=i.getX(k),b=i.getX(k+1),c=i.getX(k+2);if(lado(p.getX(a)))n.push(a,b,c)}const o=g.clone();o.setIndex(n);return o}
const cristal={uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:Reflector.ReflectorShader.vertexShader,fragmentShader:'uniform sampler2D tDiffuse;varying vec4 vUv;void main(){gl_FragColor=vec4(texture2DProj(tDiffuse,vUv).rgb*.93,1.);}'};
function armar({gl,E,L}){
  gl.scene.updateMatrixWorld(true); const quitar=[], vidrios=[], hechos=new Map();
  gl.scene.traverse(o=>{
    if(!o.isMesh) return;
    let r=o; while(r.parent&&!/^(g_|libre_|espejo_)/.test(r.name)) r=r.parent; const n=r.name;
    if(n.startsWith('espejo_')){quitar.push([o,n]);return}
    if(n.startsWith('g_')){
      const g=n.match(/^g_([a-z]+)/)[1], k=g+'|'+o.material.uuid; let m=hechos.get(k);
      if(!m){m=o.material.clone(); m.lightMap=L[g]; m.lightMapIntensity=Math.PI; m.envMap=E[GR[g]]; m.envMapIntensity=1; for(const t of [m.map,m.normalMap]) if(t) t.anisotropy=movil?4:8;
        if(m.name.includes('Hoja')){m.envMapIntensity=.7;m.lightMapIntensity*=3.2;m.alphaTest=.5;m.transparent=false;m.side=THREE.DoubleSide}
        conCaja(m,SALAS[GR[g]]); hechos.set(k,m)}
      o.material=m; if(g==='cuarto'||g==='bano'||g==='closet') solidos.push(o);
    }else if(n.includes('Vidrio')) vidrios.push(o);
    else if(n.includes('Papel')) o.material=new THREE.MeshBasicMaterial({map:L.papel,side:THREE.DoubleSide});
  });
  for(const o of vidrios){const mx=o.matrixWorld,x0=(-.1-mx.elements[12])/mx.elements[0]; for(const [k,l] of [['cuarto',x=>x>=x0],['bano',x=>x<x0]]){const v=new THREE.Mesh(partir(o.geometry,l),vidrio(E,k));v.applyMatrix4(mx);v.renderOrder=5;escena.add(v)} o.removeFromParent()}
  for(const [o,n] of quitar){
    const c=new THREE.Box3().setFromObject(o), z=c.getSize(new THREE.Vector3()), q=c.getCenter(new THREE.Vector3()), closet=q.z<-2.5, w=closet?z.z:z.x;
    let e; const geo=new THREE.PlaneGeometry(w,z.y), px=Math.min(1024,Math.round(w*(movil?260:520)));
    if(movil){e=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xe8e8e8,metalness:1,roughness:.02,envMap:E[closet?'closet':'bano']})); conCaja(e.material,SALAS[closet?'closet':'bano'])}
    else{e=new Reflector(geo,{textureWidth:Math.round(px*1.6),textureHeight:Math.round(px*1.6*z.y/w),clipBias:.003,shader:cristal,multisample:4}); espejos.push(e)}
    // el espejo del closet mira hacia +x; el del bano hacia el ventanal
    if(closet){e.rotation.y=Math.PI/2; e.position.set(c.max.x+.002,q.y,q.z)} else e.position.set(q.x,q.y,c.max.z+.002);
    escena.add(e); o.removeFromParent()}
  escena.add(gl.scene)}

// ---------- caminar ----------
const yo={x:3.75,y:4.05,g:Math.atan2(1.75,-3.6),i:-.06,vx:0,vy:0}, teclas=new Set(), pal={x:0,y:0}; let ruta=null, sala='';
const cel=(x,y)=>[Math.floor((x-mapa.x0)/mapa.c),Math.floor((y-mapa.y0)/mapa.c)], centro=(i,j)=>[mapa.x0+(i+.5)*mapa.c,mapa.y0+(j+.5)*mapa.c];
const libre=(x,y)=>{const [i,j]=cel(x,y);return mapa.f[j]?.[i]==='1'};
function cerca(x,y,max=1.4){let b=null,d=max*max;for(let j=0;j<mapa.ny;j++)for(let i=0;i<mapa.nx;i++)if(mapa.f[j][i]==='1'){const [a,c]=centro(i,j),e=(a-x)**2+(c-y)**2;if(e<d){d=e;b=[a,c]}}return b}
const recto=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.004);for(let k=0;k<=n;k++)if(!libre(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true};
function camino(a,b){
  const N=mapa.nx, id=p=>{const [i,j]=cel(...p);return j*N+i}, s=id(a), t=id(b), de=new Int32Array(N*mapa.ny).fill(-1), q=[s]; de[s]=s;
  for(let k=0;k<q.length&&de[t]<0;k++){const c=q[k],i=c%N,j=(c-i)/N;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const e=(j+v)*N+i+u;if(mapa.f[j+v]?.[i+u]==='1'&&de[e]<0){de[e]=c;q.push(e)}}}
  if(de[t]<0) return null; const r=[b]; for(let c=t;c!==s;c=de[c]) r.push(centro(c%N,Math.floor(c/N))); r.push(a); r.reverse();
  const o=[a]; let k=0; while(k<r.length-1){let m=r.length-1;while(m>k+1&&!recto(r[k],r[m]))m--;o.push(r[m]);k=m} return o.slice(1)}
const rumbo=(dx,dy)=>Math.atan2(-dx,dy); // giro 0 = mirando hacia +y del plano
const corto=a=>Math.atan2(Math.sin(a),Math.cos(a));
function ir(x,y,mira){
  const d=cerca(x,y); if(!d) return; const fin=mira?rumbo(mira[0]-d[0],mira[1]-d[1]):null;
  if(quieto){yo.x=d[0];yo.y=d[1];if(fin!==null)yo.g=fin;return}
  const r=camino([yo.x,yo.y],d); if(r) ruta={r,fin}}
const irSala=k=>{const [x,y,a,b]=SALAS[k].ir; ir(x,y,[a,b])};
function mover(dt){
  let ax=pal.x, ay=pal.y; const T=(...k)=>k.some(c=>teclas.has(c)); if(T('KeyW','ArrowUp'))ay+=1; if(T('KeyS','ArrowDown'))ay-=1; if(T('KeyD'))ax+=1; if(T('KeyA'))ax-=1;
  if(T('ArrowLeft'))yo.g+=1.9*dt; if(T('ArrowRight'))yo.g-=1.9*dt;
  const l=Math.hypot(ax,ay); if(l>1){ax/=l;ay/=l} if(l>.05){ruta=null; ocultar()}
  if(ruta){
    const p=ruta.r[0], ult=ruta.r.length===1, dx=p[0]-yo.x, dy=p[1]-yo.y, d=Math.hypot(dx,dy), v=Math.min(1.7,ult?.35+d*2:1.7), k=Math.min(d,v*dt);
    if(ruta.fin!==null){const meta=ult&&d<1.1?ruta.fin:rumbo(dx,dy); yo.g+=corto(meta-yo.g)*(1-Math.exp(-3.2*dt)); yo.i+=(-.05-yo.i)*(1-Math.exp(-2*dt))}
    if(d>1e-4){yo.x+=dx/d*k;yo.y+=dy/d*k}
    if(d<.03){if(ult&&(ruta.fin===null||Math.abs(corto(ruta.fin-yo.g))<.01))ruta=null; else if(!ult){yo.x=p[0];yo.y=p[1];ruta.r.shift()}}
    yo.vx=yo.vy=0; return}
  const v=PASO*(T('ShiftLeft','ShiftRight')?1.8:1), s=Math.sin(yo.g), c=Math.cos(yo.g), f=1-Math.exp(-10*dt);
  yo.vx+=((ax*c-ay*s)*v-yo.vx)*f; yo.vy+=((ax*s+ay*c)*v-yo.vy)*f;
  const nx=yo.x+yo.vx*dt, ny=yo.y+yo.vy*dt; if(libre(nx,yo.y))yo.x=nx; else yo.vx=0; if(libre(yo.x,ny))yo.y=ny; else yo.vy=0}

// ---------- mirar, tocar el piso, palanca tactil ----------
let ar=null; const rayo=new THREE.Raycaster(), ayuda=$('ayuda'); let visto=false; function ocultar(){if(!visto){visto=true;ayuda.style.opacity=0}}
lienzo.addEventListener('pointerdown',e=>{if(ar)return; ar={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};lienzo.setPointerCapture(e.pointerId);lienzo.focus({preventScroll:true})});
lienzo.addEventListener('pointermove',e=>{if(!ar||e.pointerId!==ar.id)return;const dx=e.clientX-ar.x,dy=e.clientY-ar.y;ar.x=e.clientX;ar.y=e.clientY;ar.m+=Math.abs(dx)+Math.abs(dy);if(ar.m<6)return;const k=movil?.0052:.0036;yo.g+=dx*k;yo.i=Math.max(-1.25,Math.min(1.1,yo.i+dy*k));if(ruta)ruta.fin=null});
const soltar=e=>{if(!ar||e.pointerId!==ar.id)return;const t=e.type==='pointerup'&&ar.m<6;ar=null;if(t)tocar(e.clientX,e.clientY)};
lienzo.addEventListener('pointerup',soltar);lienzo.addEventListener('pointercancel',soltar);
function tocar(px,py){
  rayo.setFromCamera(new THREE.Vector2(px/innerWidth*2-1,1-py/innerHeight*2),cam); const h=rayo.intersectObjects(solidos,false)[0]; if(!h) return; const q=h.point.addScaledVector(rayo.ray.direction,-.05); ir(q.x,-q.z); ocultar()}
addEventListener('keydown',e=>{if(e.target.closest?.('button')&&!/^(Key|Arrow)/.test(e.code))return;if(/^Arrow/.test(e.code))e.preventDefault();if(!e.metaKey&&!e.ctrlKey)teclas.add(e.code)});addEventListener('keyup',e=>teclas.delete(e.code));addEventListener('blur',()=>teclas.clear());
{const p=$('palanca'),b=p.firstElementChild;let id=null;const mv=e=>{const r=p.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/40,y=(e.clientY-r.top-r.height/2)/40;const l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;pal.x=x;pal.y=-y;b.style.transform=`translate(${x*33}px,${y*33}px)`};
 p.addEventListener('pointerdown',e=>{id=e.pointerId;p.setPointerCapture(id);mv(e)});p.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});const f=e=>{if(e.pointerId===id){id=null;pal.x=pal.y=0;b.style.transform=''}};p.addEventListener('pointerup',f);p.addEventListener('pointercancel',f)}

// ---------- plano, ambientes y medidas ----------
const nav=document.querySelector('nav'); nav.innerHTML=Object.entries(SALAS).map(([k,s])=>`<button data-k="${k}">${s.n}<span>${num(s.area)} m²</span></button>`).join(''); nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b){irSala(b.dataset.k);ocultar()}});
$('plano').innerHTML=Object.entries(SALAS).map(([k,s])=>`<path class="s" data-k="${k}" d="M${s.p.map(([x,y])=>x+','+(6.05-y)).join('L')}Z"/>`).join('')+
  `<path class="p" d="M-.1,${6.05-.35}V${6.05-1.15}M-.1,${6.05-3.55}V${6.05-4.35}"/><path class="v" d="M.2,6.05H4.4M-4.8,6.05H-1.4"/><g id="yo"><path class="cono" d="M0,0L-.75,-1.3A1.5,1.5 0 0 1 .75,-1.3Z"/><circle class="yo" r=".19"/></g>`;
$('plano').addEventListener('click',e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('plano').getScreenCTM().inverse());ir(p.x,6.05-p.y);ocultar()});
let ver=false, lineas=null, letras=[];
function cotas(){
  if(lineas){escena.remove(lineas);lineas.children.forEach(m=>m.geometry.dispose())} lineas=null; letras=[]; $('cotas').textContent=''; if(!ver) return;
  const s=SALAS[sala]; lineas=new THREE.Group(); const mat=new THREE.MeshBasicMaterial({color:0xfff4e2,depthTest:false,transparent:true,toneMapped:false}), ancho=.014; mat.color.multiplyScalar(4);
  const barra=(a,b)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b.x-a.x)+ancho,Math.abs(b.y-a.y)+ancho,Math.abs(b.z-a.z)+ancho),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.renderOrder=20;lineas.add(m)};
  const cota=(a,b,x)=>{barra(a,b);const d=b.clone().sub(a).normalize(),u=(Math.abs(d.x)>.5?new THREE.Vector3(0,0,1):new THREE.Vector3(1,0,0)).multiplyScalar(.09);for(const e of [a,b])barra(e.clone().sub(u),e.clone().add(u));rotulo(a,b,x)};
  const rotulo=(a,b,x)=>{const e=document.createElement('b');e.textContent=x;$('cotas').append(e);letras.push([a,b,e])};
  for(const [a,b] of s.cotas) cota(V(...a,.02),V(...b,.02),num(Math.hypot(b[0]-a[0],b[1]-a[1]))+' m');
  cota(V(...s.alto,0),V(...s.alto,3.1),T10.alto); if(sala==='cuarto'){const q=V(2.3,0,2.72);rotulo(q,q,`${T10.ventana} ${num(VENTANAL.a)} × ${num(VENTANAL.h)} m`)}
  escena.add(lineas)}
$('medidas').addEventListener('click',()=>{ver=!ver;$('medidas').setAttribute('aria-pressed',ver);cotas()});
if(!document.documentElement.requestFullscreen) $('completa').hidden=true; $('completa').addEventListener('click',()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})});
function interfaz(){
  const k=yo.x>-.1?'cuarto':yo.y<2.5?'bano':'closet';
  if(k!==sala){sala=k;$('sala').textContent=SALAS[k].n;$('area').textContent=num(SALAS[k].area)+' m²';for(const b of nav.children)b.toggleAttribute('aria-current',b.dataset.k===k);for(const p of $('plano').querySelectorAll('.s'))p.classList.toggle('on',p.dataset.k===k);cotas()}
  $('yo').setAttribute('transform',`translate(${yo.x} ${6.05-yo.y}) rotate(${-yo.g*180/Math.PI})`);
  // cada rotulo se pone en el punto visible de su linea mas cercano al centro
  const q=new THREE.Vector3(); for(const [a,b,e] of letras){let on=false;for(const t of [.5,.42,.58,.33,.67,.24,.76,.15,.85,.07,.93]){q.lerpVectors(a,b,t).project(cam);if(q.z<1&&Math.abs(q.x)<.88&&q.y<.8&&q.y>-.72){on=true;break}}
    e.hidden=!on;if(on)e.style.transform=`translate(${Math.max(e.offsetWidth/2+8,Math.min(innerWidth-e.offsetWidth/2-8,(q.x+1)/2*innerWidth))}px,${(1-q.y)/2*innerHeight}px) translate(-50%,-50%)`}}

// ---------- ciclo; baja la resolucion sola si el equipo no alcanza ----------
let antes=0, lento=0, cuadros=0, hecho='';
function pose(){cam.position.copy(V(yo.x,yo.y,OJOS));cam.rotation.set(yo.i,yo.g,0);cam.updateMatrixWorld()}
function dibujar(){pose();interfaz();revelar()}
function ciclo(t){const real=(t-antes)/1000,dt=Math.min(.05,real);antes=t;mover(dt); // solo se dibuja si algo cambio
  const k=[yo.x,yo.y,yo.g,yo.i,sala,ver,escala,innerWidth,innerHeight].join();if(k===hecho)return;hecho=k;dibujar();
  if(++cuadros>30&&real<.5){lento=real>.030?lento+1:Math.max(0,lento-1);if(lento>45&&escala>.8){escala=Math.max(.8,escala*.8);lento=0;medir()}}}
cargar().then(async d=>{armar(d);
  {const s=SALAS[location.hash.slice(1)];if(s){const [x,y,a,b]=s.ir,p=cerca(x,y);if(p){yo.x=p[0];yo.y=p[1];yo.g=rumbo(a-p[0],b-p[1])}}} // recorrido/#bano empieza en el bano
  pose();dibujar();$('carga').classList.add('fuera');setTimeout(()=>$('carga').remove(),900);
  ayuda.textContent=movil?T10.dedo:T10.mouse;
  window.recorrido={yo,cam,R,escena,mover,dibujar,irSala,ir,libre,tocar,get ruta(){return ruta},teclas};new IntersectionObserver(v=>R.setAnimationLoop(v.at(-1).isIntersecting?ciclo:null)).observe(lienzo)
}).catch(e=>{console.error(e);$('estado').textContent=T10.fallo+' ('+e.message+'). '+T10.recarga;window.fallo=String(e.stack||e)});
