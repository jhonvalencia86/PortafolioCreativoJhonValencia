// Vehículos en instancias con dos niveles de detalle, personas animadas y la pose de manejar moto.
import {malla} from './chopin.js'
import {cuerpoPeluche,calidad} from './fabricio.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
const {PI,sin,cos,hypot,min,max}=Math
const lin=Float32Array.from({length:256},(_,i)=>{const c=i/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4})
const tex=(im,srgb,rep)=>{const t=new T.Texture(im);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t}

export async function cargar(alta,avance){
 let listo=0;const personas=alta?['jhxn','ferru','leo','boo','fury','hombre04','hombre12','mujer08','mujer11','mujer07','mujer05','hombre05','hombre20']:['jhxn','ferru','leo','boo','fury','hombre04','hombre12','mujer08','mujer11','mujer07','hombre20'],total=30+personas.length,ya=x=>{avance(++listo/total);return x}
 const pide=async(u,k)=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r[k]()}
 // Las mallas viajan comprimidas y en base64 dentro de un JSON.
 const bytes=async u=>{const [t]=await pide(u,'json'),s=atob(t),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
 const lector=new GLTFLoader();lector.register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return {name:'imagen'}})
 const img=async u=>{const b=await pide(u,'blob'),o=URL.createObjectURL(b),i=new Image();i.src=o;await i.decode();return ya(i)}
 const extra=Promise.all([...['jhxn','ferru','leo'].map(n=>img('m_'+n+'.webp')),img('estampados.webp'),img('tablas.webp'),img('afiches.webp'),pide('medias.json','json').then(ya),img('losa.webp'),null,img('merch.webp'),img('grafmuro.webp'),img('grafpiso.webp'),img('m_boo.webp'),pide('chopin.json','json').then(malla).then(ya),img('elenco.webp'),img('fondo.webp'),img('m_fury.webp')])
 const [asf,asfN,and,andN,pasto,hojas,hojas2,lam,lamT,cielo,mur,rel,vj,vb,...gl]=await Promise.all([...['asfalto.webp','asfaltoN.webp','anden.webp','andenN.webp','pasto.webp','hojas.webp','hojas2.webp','lamina.webp'].map(img),pide('lamina.json','json').then(ya),...['cielo.jpg','muros.webp','relieve.webp'].map(img),pide('vehiculos.json','json').then(ya),
  bytes('vehiculosMalla.json').then(ya),
  ...personas.map(async n=>{return ya(await lector.parseAsync(await bytes(n+'.json'),''))})])
 // Muros: arreglo de texturas, color en RGB y altura en A.
 const S=alta?512:256,NC=17,dat=new Uint8Array(S*S*4*NC),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});for(let k=0;k<NC;k++){g.drawImage(mur,0,k*512,512,512,0,0,S,S);const a=g.getImageData(0,0,S,S).data;g.drawImage(rel,0,k*512,512,512,0,0,S,S);const b=g.getImageData(0,0,S,S).data,o=k*S*S*4;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=((S-1-y)*S+x)*4,j=o+(y*S+x)*4;dat[j]=a[i];dat[j+1]=a[i+1];dat[j+2]=a[i+2];dat[j+3]=b[i]}}
 const muros=new T.DataArrayTexture(dat,S,S,NC);muros.format=T.RGBAFormat;muros.colorSpace=T.SRGBColorSpace;muros.wrapS=muros.wrapT=T.RepeatWrapping;muros.minFilter=T.LinearMipmapLinearFilter;muros.magFilter=T.LinearFilter;muros.generateMipmaps=true;muros.anisotropy=alta?8:4;muros.needsUpdate=true
 const ex=await extra;calidad(alta);ex[6].fabricio=ex[6].jhxn;const mk=i=>{const t=tex(ex[i],0);t.flipY=false;return t}
 return {peluche:cuerpoPeluche(gl[0]),mas:[0,1,2,12,16,0].map(mk),chopin:ex[13],elenco:tex(ex[14],0),fondo:tex(ex[15],0),est:tex(ex[3],1),tablas:tex(ex[4],1),afiches:tex(ex[5],1),medias:ex[6],losa:tex(ex[7],0,1),merch:tex(ex[9],1),grafm:tex(ex[10],1),grafp:tex(ex[11],1),muros,asfalto:tex(asf,1,1),asfaltoN:tex(asfN,0,1),anden:tex(and,1,1),andenN:tex(andN,0,1),pasto:tex(pasto,1,1),hojas:tex(hojas,1),hojas2:tex(hojas2,1),cielo:tex(cielo,1),lamina:{tex:tex(lam,1),tabla:lamT},veh:vj,bin:vb,gente:gl}
}

export class Flota{
 constructor(E,ind,bin,alta){this.ind=ind;this.m={};this.E=E;this.alta=alta
  const chapa=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,metalness:.35,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.25}),mold=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15}),luna=new T.MeshStandardMaterial({color:'#0c1114',roughness:.03,metalness:.1,envMapIntensity:1.6}),faro=new T.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.1,emissive:'#ffffff',emissiveIntensity:.05,envMapIntensity:1.5}),rin=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.35})
  rin.onBeforeCompile=s=>{s.vertexShader='attribute vec3 giro;\nvec3 rueda(vec3 p){float c=cos(giro.x),s=sin(giro.x);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=rueda(objectNormal);').replace('#include <begin_vertex>','vec3 cen=vec3(0.,giro.y,sign(position.z)*giro.z);vec3 transformed=rueda(position-cen)+cen;')}
  this.mat={chapa,moldura:mold,luna,faro,rin}}
 // Sombra de contacto: una mancha suave bajo cada vehículo.
 piso(n){const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),d=g.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const a=max(0,min(1,(1-Math.abs(x/31.5-1))/.38)),b=max(0,min(1,(1-Math.abs(y/63.5-1))/.2));d.data[(y*64+x)*4+3]=255*(a*a*(3-2*a))*(b*b*(3-2*b))}g.putImageData(d,0,0);const o=this.som=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color:'#000',transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),n);o.frustumCulled=false;o.renderOrder=1;o.count=0;this.E.add(o);this.M=new T.Matrix4()}
 prepara(bin,cuantos){this.piso(max(1,Object.values(cuantos).reduce((a,b)=>a+b,0)));for(const k in cuantos){const I=this.ind[k];if(!I)continue;const n=cuantos[k],r={I,n,c:[],l:[]}
   const G=([d,nv,ni],gira=true)=>{const v=new DataView(bin,d,nv*16),p=new Float32Array(nv*3),o=new Float32Array(nv*3),c=new Float32Array(nv*3),s=gira?-1:1;for(let i=0,q=0;i<nv;i++,q+=16){const j=i*3;p[j]=s*v.getInt16(q,true)/I.e;p[j+1]=v.getInt16(q+2,true)/I.e;p[j+2]=s*v.getInt16(q+4,true)/I.e;o[j]=s*v.getInt8(q+6)/127;o[j+1]=v.getInt8(q+7)/127;o[j+2]=s*v.getInt8(q+8)/127;c[j]=lin[v.getUint8(q+10)];c[j+1]=lin[v.getUint8(q+11)];c[j+2]=lin[v.getUint8(q+12)]}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(o,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(new T.BufferAttribute(new Uint16Array(bin,d+nv*16,ni),1));return g}
   const mk=(q,t,N,som)=>{const o=new T.InstancedMesh(G(t),this.mat[q],N);o.frustumCulled=false;o.castShadow=som;o.receiveShadow=true;o.count=0;o.q=q;if(q==='chapa')o.setColorAt(0,new T.Color('#fff'));if(q==='rin')o.geometry.setAttribute('giro',o.gi=new T.InstancedBufferAttribute(new Float32Array(N*3),3));this.E.add(o);return o}
   const nc=min(n,this.alta?10:5);r.nc=nc;for(const q in I.c)r.c.push(mk(q,I.c[q],nc,q!=='faro'&&q!=='luna'));for(const q in I.l)r.l.push(mk(q,I.l[q],n,q==='chapa'));this.m[k]=r}
  this.O=new T.Object3D();this.O.rotation.order='YXZ'}
 // v: {k,x,z,a,y,rol,giro,color}
 pinta(lista,cx,cz,fx,fz){for(const k in this.m){this.m[k].i=0;this.m[k].j=0}
  let ns=0;const cer=this.alta?60:34,lej=this.alta?260:170;for(const v of lista){const r=this.m[v.k];if(!r||v.oculto)continue;const dx=v.x-cx,dz=v.z-cz,d=hypot(dx,dz);if(d>lej||(d>14&&dx*fx+dz*fz<-6))continue
   const O=this.O;O.position.set(v.x,v.y||0,v.z);O.rotation.set(v.rol||0,v.a,v.lad||0);O.updateMatrix();if(d<90&&ns<this.som.instanceMatrix.count){const c=r.I.caja;this.som.setMatrixAt(ns++,this.M.makeScale((c[1][0]-c[0][0])*(v.k==='nmax'?1.1:1.12),1,(c[1][2]-c[0][2])*1.06).setPosition(0,v.so??.012,-(c[1][2]+c[0][2])/2).premultiply(O.matrix))}
   if((d<cer||v.yo)&&r.i<r.nc){const i=r.i++;for(const o of r.c){o.setMatrixAt(i,O.matrix);if(o.q==='chapa')o.setColorAt(i,v.color);if(o.gi)o.gi.setXYZ(i,(v.giro||0)%6.2832,r.I.ejes[1],r.I.ejes[3])}}
   else if(r.j<r.n){const j=r.j++;for(const o of r.l){o.setMatrixAt(j,O.matrix);if(o.q==='chapa')o.setColorAt(j,v.color)}}}
  this.som.count=ns;this.som.instanceMatrix.needsUpdate=true;for(const k in this.m){const r=this.m[k];for(const o of r.c){o.count=r.i;if(o.gi)o.gi.needsUpdate=true;o.visible=o.count>0;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}for(const o of r.l){o.count=r.j;o.visible=r.j>0;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}}
}

export function figura(gl,color){const o=clone(gl.scene),mx=new T.AnimationMixer(o),a=n=>{const c=gl.animations.find(q=>q.name===n);const x=mx.clipAction(c);x.play();return x};o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;if(!m.material.listo){m.material.listo=1;m.material.roughness=.78;m.material.envMapIntensity=.9}if(color){m.material=m.material.clone();m.material.color.set(color)}}})
 const q=a('Idle'),w=a('Walk');w.setEffectiveWeight(0);const H={};o.traverse(b=>{if(b.isBone)H[b.name]=b});return {o,mx,q,w,H,k:0,anda(v,dt){this.k+=((v>.15?1:0)-this.k)*min(1,dt*8);w.setEffectiveWeight(this.k);q.setEffectiveWeight(1-this.k);w.timeScale=max(.5,v/1.35);mx.update(dt)}}}

