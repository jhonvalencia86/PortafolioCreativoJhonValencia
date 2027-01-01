// Modo en línea: gente de verdad patinando en el mismo parque. Se manda la postura 10 veces por segundo y cada aparato la anima.
import * as T from 'three'
import {Skater} from './skater.js'
import {BASE,LOOKS,GENTE} from './traje.js'
const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
// Dirección del servidor en Cloudflare. Vacía: el botón En línea no aparece.
export let SERVIDOR=local?(new URLSearchParams(location.search).get('srv')||''):/github\.io$/.test(location.hostname)?'https://skatebog.jhxnvale86.workers.dev':''
// El servidor con chat escrito se usa apenas esté desplegado; mientras tanto sigue el anterior, solo con frases.
const CHAT='https://skatebog-chat.jhxnvale86.workers.dev'
export const elige=()=>local||!SERVIDOR?Promise.resolve():fetch(CHAT+'/gente',{signal:AbortSignal.timeout?.(4000)}).then(r=>{if(r.ok)SERVIDOR=CHAT}).catch(()=>{})
export const FRASES=['¡Hola, parce!','¡Qué truco!','¡Uy, casi!','Sígueme','Espérame','¡Otra vez!','¿Competimos?','Vamos a la rampa','¡Qué parque tan bacano!','🤘','🔥','😂']
const MODOS=['menu','suelo','aire','grind','caida','foto'],{min,max,abs,hypot,floor,exp}=Math,$=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,y,z)
const NUM=['v','curva','empuja','carga','aire','vy','flip','grab','gt','ao','nariz','tz','ty','sl','wy','tuck','sube','fx','mortal','oll'],SI=['manual','freno','fakie']
// Empaca: hora, posición, giro, giro del cuerpo, modo, banderas y números de la animación.
export function empaca(k,e,t){const p=k.G.position,q=k.G.quaternion,c=k.cuerpo.quaternion,y=k.cuerpo.position,b=SI.reduce((s,n,i)=>s|(e[n]?1<<i:0),0)|(e.eje==='x'?8:e.eje==='z'?16:0);return [t,p.x,p.y,p.z,q.x,q.y,q.z,q.w,c.x,c.y,c.z,c.w,y.x,y.y,y.z,max(0,MODOS.indexOf(e.modo)),b,...NUM.map(n=>+e[n]||0)].map(v=>Number.isFinite(v)?Math.round(v*1000)/1000:0)}
const abre=m=>{const e={modo:MODOS[m[15]]||'suelo',eje:m[16]&8?'x':m[16]&16?'z':'y',piso:0,riff:false};SI.forEach((n,i)=>e[n]=!!(m[16]&1<<i));NUM.forEach((n,i)=>e[n]=m[17+i]||0);return e}
const ropa=l=>{const q=l?.quien>=0&&l.quien<GENTE.length?l.quien:0,o={...BASE,...LOOKS[q],quien:q};for(const k in BASE)if(k!=='quien'&&l&&typeof l[k]===typeof BASE[k])o[k]=l[k];if(!(o.tabla>=0&&o.tabla<18))o.tabla=0;return o}
export class Linea{
 // o: {R, alta, escena, cam, mundo():{alto,choca}, yo():Skater, nivel(), avisa, cambia(n)}
 constructor(o){Object.assign(this,o);this.g=new Map();this.ws=null;this.on=false;this.est='fuera';this.ult=null;this.ts=0;this.cola=[];this.mudo=new Set();this.capa=$('lin');this.tope=this.alta?7:4;this.yoB=this.letrero('',true);this.va=V()
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.corta();else if(this.on)this.conecta()})}
 letrero(n,yo){const d=document.createElement('div');d.className='ltr'+(yo?' yo':'');const f=document.createElement('q'),b=document.createElement('b');b.textContent=n;f.hidden=true;d.append(f,b);d.hidden=true;this.capa.append(d);return d}
 entra(apodo,id,L){this.apodo=apodo;this.id=id;this.L=L;this.on=true;this.sala=0;this.int=0;this.conecta()}
 sal(){this.on=false;this.corta();this.est='fuera';this.cambia?.()}
 corta(){clearTimeout(this.re);clearInterval(this.la);const w=this.ws;this.ws=null;if(w){w.onclose=w.onmessage=null;try{w.close(1000)}catch{}}for(const i of [...this.g.keys()])this.quita(i);this.yoB.hidden=true}
 conecta(){if(!this.on||document.hidden)return;this.corta();this.est='conectando';this.cambia?.();let w;try{w=new WebSocket(SERVIDOR.replace(/^http/,'ws')+`/sala/${this.nivel()}/${this.sala}`)}catch{return this.otra()}this.ws=w
  w.onopen=()=>{w.send(JSON.stringify({t:'hola',n:this.apodo,id:this.id,l:this.L()}));this.la=setInterval(()=>{if(w.readyState===1)w.send('ping')},20000)}
  w.onmessage=e=>{if(e.data!=='pong')try{this.llega(JSON.parse(e.data))}catch(x){console.warn(x)}}
  w.onclose=e=>{if(this.ws!==w)return;if(e.code===4003)return;if(e.code===4002){this.on=false;this.est='apodo';this.corta();this.cambia?.();this.mal?.();return}this.otra()}}
 otra(){for(const i of [...this.g.keys()])this.quita(i);this.est='sin';this.cambia?.();clearTimeout(this.re);this.re=setTimeout(()=>this.conecta(),min(30000,1500*2**this.int++))}
 llega(m){if(Array.isArray(m)){const q=this.g.get(m[0]);if(!q)return;const s=m.slice(1);if(s.length<17)return;const a=performance.now()/1000,d=a-s[0];q.d=q.d===undefined||abs(d-q.d)>2?d:min(d,q.d+.0006);if(q.b.length&&s[0]<=q.b.at(-1)[0]){if(q.b.at(-1)[0]-s[0]<2)return;q.b.length=0}q.b.push(s);if(q.b.length>14)q.b.shift();q.a=a;return}
  if(m.t==='tu'){this.texto=!!m.c;this.i=m.i;this.n=m.n;this.est='dentro';this.int=0;this.yoB.children[1].textContent=m.n;for(const x of m.g)this.pon(x);if(this.mando)this.avisa(m.g.length?`Hay ${m.g.length} ${m.g.length>1?'personas':'persona'} patinando aquí`:'Estás en línea. Invita a tu parche',3.6);this.cambia?.()}
  else if(m.t==='llena'){if(++this.sala<6)this.conecta();else{this.sala=0;this.otra()}}
  else if(m.t==='entra'){this.pon(m);if(this.mando)this.avisa(m.n+' entró al parque',2.6);this.cambia?.()}
  else if(m.t==='sale'){const q=this.g.get(m.i);if(q){this.quita(m.i);if(this.mando)this.avisa(q.n+' se fue',2);this.cambia?.()}}
  else if(m.t==='f'){const q=this.g.get(m.i);if(q&&!this.mudo.has(q.n))this.globo(q.e,m.f)}
  else if(m.t==='c'){const yo=m.i===this.i,q=this.g.get(m.i);if(typeof m.x==='string'&&(yo||q&&!this.mudo.has(q.n))){const x=m.x.slice(0,80);if(!yo)this.globo(q.e,x);this.dice?.(yo?this.n:q.n,x,yo)}}
  else if(m.t==='no')this.avisa({feo:'Ese mensaje no se puede enviar',dato:'No se envió: sin teléfonos, enlaces ni usuarios',rapido:'Espera un segundo para escribir otra vez',repetido:'Ya enviaste ese mensaje',castigo:'Tu chat está en pausa por 10 minutos'}[m.r]||'No se envió',2.6)
  else if(m.t==='ropa'){const q=this.g.get(m.i);if(q){q.l=m.l;this.suelta(q)}}}
 pon(x){this.quita(x.i);this.g.set(x.i,{i:x.i,n:String(x.n).slice(0,16),l:x.l,b:[],a:0,k:null,e:this.letrero(String(x.n).slice(0,16))})}
 suelta(q){if(q.k){q.k.G.removeFromParent();this.libera?.(q.k.G);q.k=null}}
 quita(i){const q=this.g.get(i);if(!q)return;this.suelta(q);q.e.remove();clearTimeout(q.e.t);this.g.delete(i)}
 globo(d,f){const q=d.children[0],x=typeof f==='string'?f:FRASES[f]||'';q.textContent=x;q.hidden=!x;q.className=f>8?'emo':typeof f==='string'?'lar':'';clearTimeout(d.t);d.t=setTimeout(()=>q.hidden=true,typeof f==='string'?3800+x.length*45:3800)}
 escribe(x){if(this.est!=='dentro'||!this.texto||this.ws?.readyState!==1)return false;this.ws.send(JSON.stringify({t:'c',x}));return true}
 reporta(n){for(const q of this.g.values())if(q.n===n&&this.ws?.readyState===1)this.ws.send(JSON.stringify({t:'rep',i:q.i}));this.mudo.add(n)}
 frase(f){const a=performance.now();if(this.est!=='dentro'||a-(this.uf||-9e9)<1300)return false;this.uf=a;this.ws?.readyState===1&&this.ws.send(JSON.stringify({t:'f',f}));this.globo(this.yoB,f);return true}
 viste(){if(this.est==='dentro'&&this.ws?.readyState===1)this.ws.send(JSON.stringify({t:'ropa',l:this.L()}))}
 // Manda mi postura: 10 por segundo si me muevo, una cada segundo y medio si estoy quieto.
 manda(k,e){if(this.est!=='dentro'||!k||!e)return;const t=(performance.now()/1000)%90000;const m=empaca(k,e,t),u=this.ult,mu=!u||u.length!==m.length||u.some((v,i)=>i&&abs(v-m[i])>(i<4?.01:.03));if(t-this.ts>=(mu?.1:1.5)||t<this.ts){if(this.ws?.readyState===1&&this.ws.bufferedAmount<4000)this.ws.send(JSON.stringify(m));this.ts=t;this.ult=m}}
 get cuantos(){return this.est==='dentro'?this.g.size+1:0}
 cuadro(dt,mando){this.mando=mando;const a=performance.now()/1000,c=this.cam.position,W=innerWidth,H=innerHeight,lista=[...this.g.values()];for(const q of lista){const s=q.b.at(-1);q.ds=s?hypot(s[1]-c.x,s[3]-c.z):1e4}lista.sort((x,y)=>x.ds-y.ds);let vis=0,hizo=false
  lista.forEach((q,o)=>{const vivo=q.b.length&&a-q.a<6&&mando;if(!vivo){if(q.k)q.k.G.visible=false;q.e.hidden=true;return}
   if(o<this.tope){if(!q.k&&!hizo){hizo=true;try{q.k=new Skater(this.R,ropa(q.l))}catch(x){console.warn(x);q.k=new Skater(this.R,ropa({quien:q.l?.quien}))}q.k.tabla.position.x=0;if(!this.alta)for(const g of [q.k.tabla,...q.k.acc])g.traverse(m=>{m.castShadow=false});this.escena.add(q.k.G)}}else if(q.k&&o>=this.tope+1)this.suelta(q)
   // Se dibuja con un pequeño atraso para unir las posturas sin saltos.
   const t=a-q.d-.17,b=q.b;let i=b.length-1;while(i>0&&b[i][0]>t)i--;const A=b[i],B=b[min(i+1,b.length-1)],f=B===A?0:max(0,min(1,(t-A[0])/(B[0]-A[0]))),m=f<.5?A:B,lejos=hypot(A[1]-B[1],A[2]-B[2],A[3]-B[3])>6,g=lejos?(f<.5?0:1):f,x=A[1]+(B[1]-A[1])*g,y=A[2]+(B[2]-A[2])*g,z=A[3]+(B[3]-A[3])*g
   vis++;if(q.k){const k=q.k,e=abre(m);NUM.forEach((n,j)=>{if(A[15]===B[15]&&n!=='grab'&&n!=='gt'&&n!=='ao'&&n!=='oll')e[n]=A[17+j]+(B[17+j]-A[17+j])*(n==='flip'&&B[17+j]<A[17+j]?0:n==='empuja'&&B[17+j]>A[17+j]?0:g)})
    k.G.visible=q.ds<(this.alta?140:75);k.G.position.set(x,y,z);k.G.quaternion.set(A[4],A[5],A[6],A[7]).slerp(this.q??=new T.Quaternion(),0);this.q.set(B[4],B[5],B[6],B[7]);if(this.q.lengthSq()>.5&&k.G.quaternion.lengthSq()>.5)k.G.quaternion.normalize().slerp(this.q.normalize(),g);else k.G.quaternion.identity()
    k.cuerpo.position.set(m[12],m[13],m[14]);k.cuerpo.quaternion.set(m[8],m[9],m[10],m[11]);if(k.cuerpo.quaternion.lengthSq()<.5)k.cuerpo.quaternion.identity();if(k.G.visible){if(e.modo!=='caida')k.tabla.position.x=0;k.anima(dt,{...e,fis:this.alta?1:0,...this.mundo()})}}
   this.ubica(q.e,x,y+(m[15]===4?.9:1.98),z,q.ds,W,H,this.mudo.has(q.n))})
  const k=this.yo();if(this.est==='dentro'&&mando&&k){const p=k.G.position;this.ubica(this.yoB,p.x,p.y+1.98,p.z,3,W,H,this.yoB.children[0].hidden)}else this.yoB.hidden=true
  this.vis=vis;return vis}
 ubica(d,x,y,z,ds,W,H,no){const v=this.va.set(x,y,z).project(this.cam);if(no||v.z>1||abs(v.x)>1.1||abs(v.y)>1.1||ds>90){d.hidden=true;return}d.hidden=false;d.style.transform=`translate(${((v.x+1)/2*W).toFixed(1)}px,${((1-v.y)/2*H).toFixed(1)}px) translate(-50%,-100%) scale(${max(.72,min(1,1.25-ds*.02)).toFixed(3)})`}
}
// ---------- Datos públicos ----------
export const gente=()=>fetch(SERVIDOR+'/gente').then(r=>r.ok?r.json():null).catch(()=>null)
export const olvida=id=>fetch(SERVIDOR+'/olvida?id='+id,{method:'POST'}).then(r=>r.ok).catch(()=>false)
export const nuevoId=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(v=>v.toString(16).padStart(2,'0')).join('')
