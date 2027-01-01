// Levanta el barrio a partir de restrepo.json. Metros; x hacia los cerros (oriente), z hacia el sur.
import {CHARCO,AGUA} from './motor.js'
import * as T from 'three'
export {T}
const {PI,sin,cos,hypot,floor,ceil,abs,min,max,atan2,round}=Math
export const azar=s=>{const v=sin(s*127.1+11.7)*43758.5453;return v-floor(v)}
const elige=(l,s)=>l[floor(azar(s)*l.length)]
export const alias=n=>n==='Avenida Carrera 14'?'Avenida Caracas':n==='Avenida Calle 22 Sur'?'Avenida Primero de Mayo':n
// Hojas y pasto sin brillo de plástico: a contraluz ya no se ven blancos.
export const MATE='#include <lights_physical_fragment>\n material.specularColor*=.2;material.specularF90=.06;'
export const C=h=>new T.Color(h)
const pares=l=>{const r=[];for(let i=0;i<l.length;i+=2)r.push([l[i],l[i+1]]);return r}
const area=q=>{let s=0;q.forEach((a,i)=>{const b=q[(i+1)%q.length];s+=a[0]*b[1]-b[0]*a[1]});return s/2}
// Capas de muros.webp, en orden.
export const K={rosado:0,tolete:1,tableta:2,rojo:3,viejo:4,cascado:5,liso:6,grani:7,pintado:8,laja:9,granito:10,baldosa:11,concreto:12,eternit:13,zinc:14,teja:15,losa:16},NC=17;export const ESC=2.3

// ---------- Geometría con memoria tipada: 28 bytes por vértice ----------
export class Malla{
 constructor(n=2048){this.p=new Float32Array(n*3);this.n=new Int8Array(n*4);this.u=new Float32Array(n*2);this.c=new Uint8Array(n*4);this.i=[];this.k=0}
 crece(){const g=(A,C)=>{const b=new C(A.length*2);b.set(A);return b};this.p=g(this.p,Float32Array);this.n=g(this.n,Int8Array);this.u=g(this.u,Float32Array);this.c=g(this.c,Uint8Array)}
 v(x,y,z,nx,ny,nz,u,v,c,a,m=1){const k=this.k++;if(k*3+3>this.p.length)this.crece();this.p[k*3]=x;this.p[k*3+1]=y;this.p[k*3+2]=z;this.n[k*4]=nx*127;this.n[k*4+1]=ny*127;this.n[k*4+2]=nz*127;this.u[k*2]=u;this.u[k*2+1]=v;this.c[k*4]=min(255,c.r*m*255);this.c[k*4+1]=min(255,c.g*m*255);this.c[k*4+2]=min(255,c.b*m*255);this.c[k*4+3]=a;return k}
 cuad(q,n,uv,c,a=255,m0=1,m1=m0){const b=this.k;for(let j=0;j<4;j++)this.v(q[j][0],q[j][1],q[j][2],n[0],n[1],n[2],uv[j*2],uv[j*2+1],c,a,j<2?m0:m1);this.i.push(b,b+1,b+2,b,b+2,b+3)}
 caja(x,y,z,w,h,l,g,c,a=K.liso){const s=sin(g),k=cos(g),P=(u,v,t)=>[x+u*k+t*s,y+v,z-u*s+t*k],W=w/2,H=h/2,L=l/2,E=ESC
  const f=(p,n,U,V)=>this.cuad(p.map(v=>P(...v)),[n[0]*k+n[2]*s,n[1],-n[0]*s+n[2]*k],[0,0,U/E,0,U/E,V/E,0,V/E],c,a)
  f([[-W,-H,L],[W,-H,L],[W,H,L],[-W,H,L]],[0,0,1],w,h);f([[W,-H,-L],[-W,-H,-L],[-W,H,-L],[W,H,-L]],[0,0,-1],w,h);f([[W,-H,L],[W,-H,-L],[W,H,-L],[W,H,L]],[1,0,0],l,h);f([[-W,-H,-L],[-W,-H,L],[-W,H,L],[-W,H,-L]],[-1,0,0],l,h);f([[-W,H,L],[W,H,L],[W,H,-L],[-W,H,-L]],[0,1,0],w,l);f([[-W,-H,-L],[W,-H,-L],[W,-H,L],[-W,-H,L]],[0,-1,0],w,l)}
 plano(q,y,c,e,a=255){let r=q;if(area(r)<0)r=q.slice().reverse();const b=this.k,V=r.map(p=>new T.Vector2(p[0],p[1]));for(const p of r)this.v(p[0],y,p[1],0,1,0,p[0]/e,p[1]/e,c,a);for(const t of T.ShapeUtils.triangulateShape(V,[]))this.i.push(b+t[2],b+t[1],b+t[0])}
 // Plano con huecos: la placa del parque se abre donde van los bowls.
 planoH(q,hu,y,c,e,a=255){const g=p=>p.map(v=>new T.Vector2(v[0],v[1])),r=area(q)<0?q.slice().reverse():q,H=hu.map(h=>area(h)>0?h.slice().reverse():h),b=this.k;for(const p of [r,...H])for(const v of p)this.v(v[0],y,v[1],0,1,0,v[0]/e,v[1]/e,c,a);for(const t of T.ShapeUtils.triangulateShape(g(r),H.map(g)))this.i.push(b+t[2],b+t[1],b+t[0])}
 geo(tres){const g=new T.BufferGeometry(),k=this.k;g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,k*3),3));g.setAttribute('normal',new T.BufferAttribute(this.n.slice(0,k*4),4,true));g.setAttribute('uv',new T.BufferAttribute(this.u.slice(0,k*2),2));if(tres){const c=new Uint8Array(k*3);for(let i=0;i<k;i++)c.set(this.c.subarray(i*4,i*4+3),i*3);g.setAttribute('color',new T.BufferAttribute(c,3,true))}else g.setAttribute('color',new T.BufferAttribute(this.c.slice(0,k*4),4,true));g.setIndex(this.i);this.p=this.n=this.u=this.c=this.i=null;return g}
}

// ---------- Materiales ----------
export const RUIDO=`
varying vec3 vPm;
float az(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return rui(p)*.55+rui(p*2.1+7.)*.28+rui(p*4.3+3.)*.17;}
`,VERT=s=>{s.vertexShader='varying vec3 vPm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPm=(modelMatrix*vec4(position,1.)).xyz;')}
export function matMuro(tex){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0});m.onBeforeCompile=s=>{s.uniforms.muros={value:tex};VERT(s);s.vertexShader='varying vec2 vUm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vUm=uv;')
 s.fragmentShader='precision highp sampler2DArray;uniform sampler2DArray muros;varying vec2 vUm;\n'+RUIDO+s.fragmentShader.replace('#include <color_fragment>',`
 float capa=floor(vColor.a*255.+.5);vec4 tm=texture(muros,vec3(vUm,capa));
 diffuseColor.rgb*=tm.rgb*vColor.rgb;
 float vert=1.-abs(normalize(cross(dFdx(vPm),dFdy(vPm))).y);
 float eje=vPm.x+vPm.z;
 float chorro=smoothstep(.45,.85,rui(vec2(eje*2.3,vPm.y*.22)))*vert;
 float mugre=smoothstep(1.3,.0,vPm.y)*(.35+.5*fbm(vec2(eje*.9,vPm.y*2.)))*vert;
 diffuseColor.rgb*=1.-.2*chorro-.42*mugre;
 diffuseColor.rgb*=.9+.2*fbm(vec2(eje*.35,vPm.y*.3+vPm.x*.1));`)
 .replace('#include <normal_fragment_maps>',`
 {vec2 dx=dFdx(vUm),dy=dFdy(vUm);float h0=tm.a,hx=texture(muros,vec3(vUm+dx,capa)).a-h0,hy=texture(muros,vec3(vUm+dy,capa)).a-h0;
 float ce=1.-smoothstep(12.,45.,length(vViewPosition));vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
 vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;
 vec3 gr=sign(dt)*(hx*r1+hy*r2)*.017*ce;normal=normalize(abs(dt)*normal-gr);}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness-(capa==2.||capa==11.||capa==10.?.42:0.)-.12*tm.a;')}
 m.customProgramCacheKey=()=>'muro';return m}
// Asfalto con parches, grietas, juntas oscuras y charcos que reflejan el cielo.
export function matAsfalto(map,normalMap,anden){const m=new T.MeshStandardMaterial({map,normalMap,vertexColors:true,roughness:.93,normalScale:new T.Vector2(1,1)});m.onBeforeCompile=s=>{VERT(s);s.uniforms.ch=AGUA;s.fragmentShader=RUIDO+CHARCO+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float g1=fbm(vPm.xz*.13),g2=fbm(vPm.xz*.9+40.);
 diffuseColor.rgb*=${anden?'.98+.42*g1':'1.25+.8*g1'};diffuseColor.rgb*=.86+.28*g2;
 ${anden?'float agua=smoothstep(.7,.72,fbm(vPm.xz*.33+90.))*.8;':`float parche=step(.62,rui(floor(vPm.xz*vec2(.16,.21))+3.))*step(.12,fract(vPm.x*.16))*step(.2,fract(vPm.z*.21));diffuseColor.rgb*=1.-.22*parche;
 float gr=abs(fbm(vPm.xz*.55+11.)-.5);diffuseColor.rgb*=1.-.5*(1.-smoothstep(.0,.008,gr))*step(.45,g1);
 float agua=smoothstep(.66,.68,fbm(vPm.xz*.2+90.));`}
 float cha=charco(vPm.xz);agua=max(agua,smoothstep(.22,.27,cha)*step(vPm.y,.06)*step(-.03,vPm.y));float borde=max(smoothstep(.0,.5,agua),smoothstep(-.12,.2,cha)*.8);diffuseColor.rgb*=1.-.48*borde;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness-.12*smoothstep(.0,.4,agua),.045,step(.55,agua));')
 .replace('#include <normal_fragment_maps>','vec3 nLisa=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nLisa,agua));')};m.customProgramCacheKey=()=>'asf'+anden;return m}
export const matPinta=()=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});m.onBeforeCompile=s=>{VERT(s);s.fragmentShader=RUIDO+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a=.88*smoothstep(.24,.5,fbm(vPm.xz*2.6)+.25*rui(vPm.xz*23.)-.05);')};return m}

const AVISOS=[['SKATE SHOP','#b8321f','#fff',0],['TODO A 5.000','#1d1f22','#ffd23c',2],['MORRALES','#5a351c','#ffe2b0',4],['CHAQUETAS','#174f6d','#fff',5],['HILOS Y BOTONES','#e5b920','#1d1a17',10],['TENIS','#7a2455','#fff',0],['ZAPATILLAS PRO','#24603a','#fff',1],['LA HUECA TENIS','#efece2','#b9322f',0],['TATUAJES','#cc5a1e','#fff',3],['VARIEDADES','#1d458a','#ffd23c',2],['DISFRACES','#9ab82f','#1d1a17',6],['TENIS Y DEPORTIVOS','#1d1f22','#fff',1],['CORRIENTAZO','#c9281f','#ffe14a',21],['PANADERÍA','#efae24','#7a2417',12],['DROGUERÍA','#1b744c','#fff',13],['FRUTERÍA','#2f8a3b','#fff',17],['CELULARES','#24429a','#fff',16],['MISCELÁNEA','#efece2','#27508c',20],['LIBRERÍA','#80301a','#fff',2],['BOLSOS Y CORREAS','#33231c','#f0c890',4],['PELUQUERÍA','#bd3a6e','#fff',14],['FERRETERÍA','#ee9f14','#1d1a17',3],['CIGARRERÍA','#1d1f22','#7fe07a',20],['PAPELERÍA','#16719a','#fff',15],['MERCADO','#266f41','#fff',17],['METRO','#a5161c','#fff',0],['ASADERO DE POLLO','#dc5514','#fff3c0',21],['LAVASECO','#d6eef2','#1f5d7d',8],['ÓPTICA','#e9f0f2','#22505f',22],['TINTO Y EMPANADAS','#6d221d','#ffd23c',12],['EL PALACIO DEL JEAN','#402414','#fff',5],['MOTOS Y CASCOS','#dfe3dc','#b3231c',18]]
const avisosTex=()=>{const c=document.createElement('canvas');c.width=1024;c.height=2048;const g=c.getContext('2d');AVISOS.forEach(([t,f,l],i)=>{const x=i%2*512,y=(i>>1)*128;g.fillStyle=f;g.fillRect(x,y,512,128);const d=g.createLinearGradient(0,y,0,y+128);d.addColorStop(0,'#ffffff2e');d.addColorStop(.5,'#fff0');d.addColorStop(1,'#00000038');g.fillStyle=d;g.fillRect(x,y,512,128);g.strokeStyle='#0005';g.lineWidth=8;g.strokeRect(x+4,y+4,504,120);g.strokeStyle=l;g.globalAlpha=.7;g.lineWidth=3;g.strokeRect(x+14,y+14,484,100);g.globalAlpha=1;g.textAlign='center';g.textBaseline='middle';let s=80;do g.font=`800 ${s--}px "Barlow Condensed","Arial Narrow",sans-serif`;while(g.measureText(t).width>460);g.fillStyle='#0006';g.fillText(t,x+259,y+70);g.fillStyle=l;g.fillText(t,x+256,y+67)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}


export function construir(D,E0,R,alta,cl){
 const escena=new T.Group();E0.add(escena)
 const celda=new Map(),TAM=8,lam=R.lamina.tabla,blanco=C('#fff'),nombres=D.nombres.map(alias)
 const muro=(a,b)=>{const s=[a[0],a[1],b[0],b[1]],n=ceil(hypot(b[0]-a[0],b[1]-a[1])/4)+1,ks=new Set();for(let i=0;i<=n;i++)ks.add(floor((a[0]+(b[0]-a[0])*i/n)/TAM)+','+floor((a[1]+(b[1]-a[1])*i/n)/TAM));for(const k of ks){if(!celda.has(k))celda.set(k,[]);celda.get(k).push(s)}}
 // ---------- Calles vecinas ----------
 const ma=matAsfalto(R.asfalto,R.asfaltoN,false),mp=matAsfalto(R.anden,R.andenN,true),mpi=matPinta()
 const base=new Malla(),calle=new Malla(9000),marca=new Malla(6000),and=new Malla(6000)
 {const q=D.playa?[[-700,-900],[700,-900],[700,-62],[-700,-62]]:[[-700,-900],[700,-900],[700,900],[-700,900]];if(D.playa)D.hueco=0;D.hueco?base.planoH(q,[D.hueco,...(D.mas||[])],-.03,C('#b9b3a8'),2.6):base.plano(q,-.03,C('#b9b3a8'),2.6)}
 const asf=C('#b9b8b6'),raya=C('#e9e5d8'),am=C('#e3a92a')
 const franja=(M,a,b,o,w,y,c)=>{const L=hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,p=(q,s)=>[q[0]-v*s,q[1]+u*s];M.plano([p(a,o-w),p(b,o-w),p(b,o+w),p(a,o+w)],y,c,3.4)}
 for(const [x,z,X,Z,w,,uno] of D.vias){const a=[x,z],b=[X,Z],L=hypot(X-x,Z-z);if(L<.2)continue;franja(calle,a,b,0,w+2.2,.004,asf);for(const q of [a,b])calle.plano(Array.from({length:10},(_,i)=>[q[0]+(w+2)*cos(i*PI/5),q[1]+(w+2)*sin(i*PI/5)]),.004,asf,3.4);if(w>3)for(let s=2;s<L-3;s+=7)franja(marca,[x+(X-x)*s/L,z+(Z-z)*s/L],[x+(X-x)*(s+2.6)/L,z+(Z-z)*(s+2.6)/L],0,.07,.014,uno?raya:am)}
 const g0=C('#e2ddd4'),bord=C('#cfcbc2')
 for(const r of D.manzanas){const q=pares(r);and.plano(q,.13,g0,2.6);const h=area(q)>0?q:q.slice().reverse();h.forEach((a,i)=>{const b=h[(i+1)%h.length],L=hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)return;and.cuad([[b[0],0,b[1]],[a[0],0,a[1]],[a[0],.13,a[1]],[b[0],.13,b[1]]],[(b[1]-a[1])/L,0,-(b[0]-a[0])/L],[0,0,L/2.6,0,L/2.6,.06,0,.06],bord,255,.55,1)})}
 const suelo=(M,m,o=1)=>{if(!M.k)return;const x=new T.Mesh(M.geo(true),m);x.receiveShadow=true;x.renderOrder=o;escena.add(x);return x}
 suelo(base,mp);suelo(calle,ma);suelo(marca,mpi,2);suelo(and,mp)
 // ---------- Edificios ----------
 const cel=new Map(),cq=(x,z)=>{const k=floor(x/170)+','+floor(z/170);if(!cel.has(k))cel.set(k,{m:new Malla(9000),v:new Malla(3000),i:new Malla(2000),o:new Malla(2000),s:new Malla(800)});return cel.get(k)}
 const ladr=[[K.rosado,'#fff2ea'],[K.tolete,'#ffeede'],[K.rojo,'#ffe9e2'],[K.viejo,'#ffece2'],[K.tolete,'#f1d9c4'],[K.rosado,'#e8cfc2'],[K.tableta,'#fff0e8']]
 const pan=['#eee6d2','#d9c79c','#e0a95c','#8fb0a6','#d58f72','#c3ccc6','#e6cf83','#7f9dba','#c78f8a','#f1efe6','#a3b78a','#c98d35','#b9543c','#6f8f9b','#d8d3c8','#f1efe6']
 const PSO=['#efe9dc','#e6dfd0','#d9cdb8','#f3f0e8','#e2d8c4','#cbc3b4','#efe9dc','#c9a187']
 const comercial=/^(Carrera (17|18|19|22|24[A-I]?|25)|Calle (15|16|17|18|19) Sur|Avenida)/,fuerte=/^(Carrera (18|19|24[A-I]?)|Calle (17|18) Sur|Avenida C)/
 const VAN=['u0','u1','u2','u3','u4'],VEN=['s0','s1','s2','s3'],VRE=['v0','v1','v2','v3'],PUE=['p0','p1','p2','p3','p4','p5','p6'],GAR=['g0','g1','g2','g3','g4','g5','g6','g7'],COR=['c0','c1','c2','c3']
 const uvL=(k,rep=1)=>{const [a,b,c,d]=lam[k];return [a,b,a+(c-a)*rep,b,a+(c-a)*rep,d,a,d]}
 const tanques=[],puertas=[],lugares=[],antenas=[]
 function letrero(M,x,z,tx,tz,y,h,A,n,f=.16){const u=A%2/2,w=1-((A>>1)+1)/16,e=[n[0]*f,n[2]*f],P=(s,t,d)=>[x+tx*s+e[0]*d,y+h/2*t,z+tz*s+e[1]*d],dk=C('#3a3835'),z0=[u+.004,w+.001,u+.006,w+.001,u+.006,w+.002,u+.004,w+.002]
  M.cuad([P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)],n,[u+.002,w+.001,u+.498,w+.001,u+.498,w+1/16-.001,u+.002,w+1/16-.001],blanco);const l=hypot(tx,tz)||1,t=[tx/l,0,tz/l]
  M.cuad([P(1,-1,1),P(1,-1,0),P(1,1,0),P(1,1,1)],t,z0,dk);M.cuad([P(-1,-1,0),P(-1,-1,1),P(-1,1,1),P(-1,1,0)],t.map(v=>-v),z0,dk);M.cuad([P(-1,1,1),P(1,1,1),P(1,1,0),P(-1,1,0)],[0,1,0],z0,dk);M.cuad([P(-1,-1,0),P(1,-1,0),P(1,-1,1),P(-1,-1,1)],[0,-1,0],z0,dk)}
 function edificio([pisos,nm,fr,r],id){
  const q=pares(r),n=q.length;let cx=0,cz=0;for(const p of q){cx+=p[0]/n;cz+=p[1]/n}
  const G=cq(cx,cz),nom=nm<0?'':nombres[nm];q.forEach((a,i)=>muro(a,q[(i+1)%n]));
  const A=k=>azar(id*1.37+k*17.3),lad=A(1)<(D.sobrio?.6:.44),[cp,tinta]=lad?elige(ladr,id+.5):[elige([K.liso,K.liso,K.grani,K.liso,K.grani,K.liso,K.cascado],id+.6),elige(D.sobrio?PSO:pan,id+.5)],tono=C(tinta).multiplyScalar(.9+.16*A(2))
  const claro=C(lad?'#e6dfd0':'#f0ece2'),lat=elige([[K.tolete,'#e9d6c8'],[K.concreto,'#efe9df'],[K.viejo,'#e2cbbf'],[K.cascado,'#ddd6c8'],[K.concreto,'#d8d2c8']],id+.9),latC=C(lat[1])
  const alto=2.7+A(3)*.35,p1=3.25,H=p1+(pisos-1)*alto,com=comercial.test(nom)&&A(4)<(fuerte.test(nom)?.93:.55),vol=pisos>1&&pisos<7&&A(5)<.55?.35+.35*A(6):0,frente=new Set(pisos>6?q.map((_,i)=>i):nm<0?[]:fr),torre=pisos>6,estilo=torre?0:floor(A(7)*4),pz=elige(estilo===0?VAN:estilo===1?VEN:VRE,id+.13),PZ=torre&&A(80)<.6,zoc=elige([K.baldosa,K.granito,K.laja,K.baldosa],id+.21),par=.45+A(8)*.6
  for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n],L=hypot(b[0]-a[0],b[1]-a[1]);if(L<.08)continue
   const nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L,N3=[nx,0,nz],tx=(a[0]-b[0])/L,tz=(a[1]-b[1])/L,P=(s,y,e)=>[b[0]+tx*s+nx*e,y,b[1]+tz*s+nz*e],g=atan2(nx,nz),I=[tx,0,tz],J=[-tx,0,-tz]
   const pared=(s0,s1,y0,y1,e,cap=cp,col=tono,m0=1,m1=1)=>{if(s1-s0>.01&&y1-y0>.01)G.m.cuad([P(s0,y0,e),P(s1,y0,e),P(s1,y1,e),P(s0,y1,e)],N3,[s0/ESC,y0/ESC,s1/ESC,y0/ESC,s1/ESC,y1/ESC,s0/ESC,y1/ESC],col,cap,m0,m1)}
   const caja=(s,y,e,w,h,l,c,cap)=>{const p=P(s,y,e);G.m.caja(p[0],p[1],p[2],w,h,l,g,c,cap)}
   const pone=(M,k,s0,s1,y0,y1,e,c=blanco)=>M.cuad([P(s0,y0,e),P(s1,y0,e),P(s1,y1,e),P(s0,y1,e)],N3,uvL(k),c)
   // Un paño con vanos hundidos: el muro se corta de verdad y se ven las jambas.
   const pano=(y0,y1,e,vanos)=>{let s=0;const d=.16;for(const v of vanos){pared(s,v.a,y0,y1,e);pared(v.a,v.b,y0,v.c,e);pared(v.a,v.b,v.d,y1,e);s=v.b
     const lz=[0,0,.05,0,.05,.5,0,.5];G.m.cuad([P(v.a,v.c,e),P(v.a,v.c,e-d),P(v.a,v.d,e-d),P(v.a,v.d,e)],I,lz,claro,K.liso,.8);G.m.cuad([P(v.b,v.c,e-d),P(v.b,v.c,e),P(v.b,v.d,e),P(v.b,v.d,e-d)],J,lz,claro,K.liso,.8);G.m.cuad([P(v.a,v.c,e),P(v.b,v.c,e),P(v.b,v.c,e-d),P(v.a,v.c,e-d)],[0,1,0],lz,claro,K.liso);G.m.cuad([P(v.a,v.d,e-d),P(v.b,v.d,e-d),P(v.b,v.d,e),P(v.a,v.d,e)],[0,-1,0],lz,claro,K.liso,.45)
     pone(v.o?G.o:G.v,v.k,v.a,v.b,v.c,v.d,e-d);if(v.al)caja((v.a+v.b)/2,v.c-.04,e+.05,v.b-v.a+.2,.08,.2,claro,K.concreto)}
    pared(s,L,y0,y1,e)}
   if(!frente.has(i)||L<1.9){pared(0,L,0,H+par*.7,0,lat[0],latC,.8,1);continue}
   // Pisos altos.
   for(let f=1;f<pisos;f++){const y=p1+(f-1)*alto,vv=[],bal=estilo===3&&f<3,paso=estilo===0?3.9:estilo===3?3.6:2.45,k=max(1,floor(L/paso)),w0=L/k
    for(let j=0;j<k;j++){const c=w0*(j+.5);if(bal){const w=min(.95,w0*.4);vv.push({a:c-w/2-.35,b:c+w/2-.35,c:y+.08,d:y+2.2,k:PUE[(id+j)%7],o:1});if(w0>2.9)vv.push({a:c+w/2+.05,b:c+w/2+.95,c:y+.95,d:y+2.15,k:'s'+id%4})}
     else{const w=min(estilo===0?3.2:1.45,w0-.5),h=estilo===0?1.45:1.35;vv.push({a:c-w/2,b:c+w/2,c:y+.88,d:y+.88+h,k:pz,al:1})}}
    pano(y,y+alto,vol,vv.filter(v=>v.a>.05&&v.b<L-.05))
    if(bal&&L>2.6){const w=min(L-.3,L*.92),e=vol+.42;caja(L/2,y+.02,e,w,.14,.95,claro,K.concreto);const m=max(1,round(w/2.6)),c=C(elige(['#ffffff','#2b2d30','#ffffff','#5a3a2a'],id+.4)),e1=vol+.87,s0=L/2-w/2;for(let j=0;j<m;j++)pone(G.o,'b'+id%2,s0+w*j/m,s0+w*(j+1)/m,y+.08,y+1.02,e1,c);const u=uvL('b'+id%2,.33);G.o.cuad([P(s0,y+.08,vol),P(s0,y+.08,e1),P(s0,y+1.02,e1),P(s0,y+1.02,vol)],J,u,c);G.o.cuad([P(s0+w,y+.08,e1),P(s0+w,y+.08,vol),P(s0+w,y+1.02,vol),P(s0+w,y+1.02,e1)],I,u,c)}
    else if(f>1&&A(9)<.6)caja(L/2,y,vol+.02,L,.16,.12,claro,K.concreto)}
   pared(0,L,H,H+par,vol);caja(L/2,H+par+.04,vol-.06,L+.04,.09,.34,claro,K.concreto)
   if(vol){const lz=[0,0,.2,0,.2,2,0,2];G.m.cuad([P(0,p1,0),P(0,p1,vol),P(0,H+par,vol),P(0,H+par,0)],J,lz,tono,cp,.95);G.m.cuad([P(L,p1,vol),P(L,p1,0),P(L,H+par,0),P(L,H+par,vol)],I,lz,tono,cp,.95);G.m.cuad([P(0,p1,0),P(L,p1,0),P(L,p1,vol),P(0,p1,vol)],[0,-1,0],[0,0,L/ESC,0,L/ESC,.2,0,.2],claro,K.concreto,.6);caja(L/2,p1+.09,vol+.015,L,.22,.06,claro,K.concreto)}
   else if(pisos>1)caja(L/2,p1,.06,L,.2,.16,claro,K.concreto)
   // Primer piso.
   if(L>3.4)puertas.push({x:(a[0]+b[0])/2+nx*1.5,z:(a[1]+b[1])/2+nz*1.5,nx,nz,nom,com,id})
   if(com){const k=max(1,round(L/3.3)),w0=L/k,sep=.2,yt=2.42;let av=A(20+i)<.62?floor(A(21+i)*12):12+floor(A(22+i)*20);if(av===24||av===25)av=0
    pared(0,L,yt,p1,0,cp,tono)
    for(let j=0;j<k;j++){const s0=w0*j+sep,s1=w0*(j+1)-sep,cer=A(30+j+i)<.2;pared(w0*j,s0,0,yt,0,zoc,blanco,.75,1);pared(s1,w0*(j+1),0,yt,0,zoc,blanco,.75,1)
     if(cer){pone(G.o,COR[(id+j)%4],s0,s1,.12,yt,-.1);continue}
     const d=alta?.95:.6,lz=[0,0,.4,0,.4,1,0,1],os=C('#8b8378');pone(G.i,'l'+AVISOS[av][3],s0,s1,.13,yt,-d)
     G.m.cuad([P(s0,.1,0),P(s0,.1,-d),P(s0,yt,-d),P(s0,yt,0)],I,lz,os,K.liso,.8);G.m.cuad([P(s1,.1,-d),P(s1,.1,0),P(s1,yt,0),P(s1,yt,-d)],J,lz,os,K.liso,.8);G.m.cuad([P(s0,.14,0),P(s1,.14,0),P(s1,.14,-d),P(s0,.14,-d)],[0,1,0],lz,os,K.baldosa);G.m.cuad([P(s0,yt,-d),P(s1,yt,-d),P(s1,yt,0),P(s0,yt,0)],[0,-1,0],lz,os,K.liso,.6)
     caja((s0+s1)/2,yt-.1,.02,s1-s0,.22,.2,C('#9a9d9e'),K.zinc)}
    if(L>2.6){const w=min(L-.3,6.4),e=.05+(vol?.02:.1),y=p1-.42,tw=w/2,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;letrero(G.s,x+nx*e,z+nz*e,tx*tw,tz*tw,y,min(.78,w/6),av,N3)
     if(A(40+i)<.34){const c=C(elige(['#a8321f','#1f5a80','#47704c','#d39a22','#6d2a22'],id+i)),y0=2.02,y1=2.42,m=max(2,round(w/.6));for(let j=0;j<m;j++){const s0=L/2-tw+w*j/m,s1=L/2-tw+w*(j+1)/m,cc=j%2?c:C('#ece6d8');G.m.cuad([P(s0,y0,1.25),P(s1,y0,1.25),P(s1,y1,.06),P(s0,y1,.06)],[nx*.3,.95,nz*.3],[0,0,.1,0,.1,.1,0,.1],cc,K.liso);G.m.cuad([P(s1,y0,1.24),P(s0,y0,1.24),P(s0,y1,.05),P(s1,y1,.05)],[0,-1,0],[0,0,.1,0,.1,.1,0,.1],cc,K.liso,.5);G.m.cuad([P(s0,y0-.18,1.25),P(s1,y0-.18,1.25),P(s1,y0,1.25),P(s0,y0,1.25)],N3,[0,0,.1,0,.1,.1,0,.1],cc,K.liso)}}
     if(A(50+i)<.22&&pisos>1){const s=.6+A(51)*(L-1.2),kk='n'+floor(A(52)*4),y=p1+.5;for(const d of [1,-1]){const o=d*.05,Q=(e,y)=>{const p=P(s+o,y,e);return p};G.o.cuad(d>0?[Q(vol+.95,y),Q(vol+.3,y),Q(vol+.3,y+1.9),Q(vol+.95,y+1.9)]:[Q(vol+.3,y),Q(vol+.95,y),Q(vol+.95,y+1.9),Q(vol+.3,y+1.9)],d>0?I:J,uvL(kk),blanco)}caja(s,y+1.5,vol+.15,.05,.05,.3,C('#444'),K.liso)}}
   }else{const vv=[];let s=.35;const j0=floor(A(60+i)*3);for(let j=0;s<L-1.1;j++){const t=(j+j0)%3,w=t===0?.98:t===1?2.65:1.5;if(s+w>L-.3){if(t===1){continue}break}vv.push(t===0?{a:s,b:s+w,c:.14,d:2.3,k:PUE[(id+j)%7],o:1}:t===1?{a:s,b:s+w,c:.14,d:2.36,k:GAR[(id+j)%8],o:1}:{a:s,b:s+w,c:1.05,d:2.4,k:VRE[(id+j)%4],al:1});s+=w+.55}
    pano(0,p1,0,vv);let c=0;for(const v of [...vv,{a:L,b:L}]){if(v.c>.5)continue;if(v.a-c>.05)caja((c+v.a)/2,.45,.02,v.a-c,.9,.06,blanco,zoc);c=v.b}
    if(A(61+i)<.16&&L>5){const kk=elige(COR,id);void kk}}
  }
  const tc=pisos>2||A(70)<.45?[K.losa,'#d5d0c6']:elige([[K.eternit,'#e6e2d8'],[K.zinc,'#e8e8e8'],[K.teja,'#f3dfd2'],[K.eternit,'#cfcabf']],id+.33);G.m.plano(q,H+.02,C(tc[1]),3,tc[0])
  const ar=abs(area(q));if(A(71)<.26&&ar>45)tanques.push([cx,H,cz,id]);if(alta&&A(72)<.3)antenas.push([cx+1.2,H,cz-1,id])
  if(alta&&pisos>1&&A(73)<.3&&ar>70)G.m.caja(cx+2,H+1.2,cz+2,3.2,2.4,3.2,A(74)*3,C('#dcd5c8'),K.tolete)
 }
 D.edificios.forEach(edificio)
 const mm=matMuro(R.muros),at=R.lamina.tex,mv=new T.MeshStandardMaterial({map:at,vertexColors:true,roughness:.16,metalness:.05,envMapIntensity:1.5}),mo=new T.MeshStandardMaterial({map:at,vertexColors:true,roughness:.6,alphaTest:.45,side:T.DoubleSide}),mi=new T.MeshStandardMaterial({map:at,vertexColors:true,roughness:.7,emissive:'#ffffff',emissiveMap:at,emissiveIntensity:cl.noche?1.15:.62}),ta=avisosTex(),ms=new T.MeshStandardMaterial({map:ta,vertexColors:true,roughness:.38,emissive:'#ffffff',emissiveMap:ta,emissiveIntensity:cl.noche?1.25:.16})
 for(const c of cel.values())for(const [M,m,s,t] of [[c.m,mm,1,0],[c.v,mv,0,1],[c.i,mi,0,1],[c.o,mo,1,1],[c.s,ms,0,1]]){if(!M.k)continue;const o=new T.Mesh(M.geo(t),m);o.castShadow=!!s;o.receiveShadow=true;escena.add(o)}

 if(cl.noche)noche(mv,.42)
 const rep=(geo,mat,l,f,som=true)=>{if(!l.length)return;const g=new Map();for(const v of l){const k=floor(v[0]/220)+','+floor((v.zz??v[2])/220);if(!g.has(k))g.set(k,[]);g.get(k).push(v)}for(const L of g.values()){const o=new T.InstancedMesh(geo,mat,L.length),d=new T.Object3D(),c=new T.Color();L.forEach((v,i)=>{d.rotation.set(0,0,0);d.scale.set(1,1,1);f(d,v,i,c.set('#fff'));d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,c)});o.castShadow=som;o.receiveShadow=true;o.computeBoundingSphere();escena.add(o)}}
 const std=(o={})=>new T.MeshStandardMaterial({roughness:.8,...o})
 const tq=new T.LatheGeometry([[0,0],[.52,0],[.56,.1],[.6,.12],[.6,.5],[.57,.54],[.6,.58],[.6,1],[.5,1.16],[.22,1.24],[.22,1.32],[0,1.32]].map(p=>new T.Vector2(...p)),14)
 rep(tq,std({roughness:.55}),tanques,(d,v,i,c)=>{d.position.set(v[0],v[1]+.5,v[2]);c.set(azar(v[3])<.55?'#1f3f5f':'#1b1c1e')},false)
 rep(new T.CylinderGeometry(.02,.02,2.6,4),std({color:'#777'}),antenas,(d,v)=>{d.position.set(v[0],v[1]+1.3,v[2]);d.rotation.z=.06},false)
 // Árboles: tronco y ramas de hojas repartidas en la copa, con normales hacia afuera.
 const ar=D.arboles.map(t=>{const v=[t[0],0,t[1],max(3.8,t[2]*.68)];v.zz=v[2];return v}).filter(v=>abs(v[0])<640)
 rep(new T.CylinderGeometry(.09,.19,1,7).translate(0,.5,0),std({color:'#6b5a49',roughness:1}),ar,(d,v,i)=>{d.position.set(v[0],0,v[2]);d.scale.set(v[3]*.16+.3,v[3]*.62,v[3]*.16+.3);d.rotation.set((azar(i)-.5)*.1,i,(azar(i+9)-.5)*.1)})
 const copa=(n,s)=>{const p=[],no=[],u=[],ix=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996+s,R=cl.redondo?.66+.26*azar(i+s*7):.35+.5*azar(i+s*7),c=[cos(a)*r*R,y*R*.85,sin(a)*r*R],t=azar(i*3+s)*6.28,e=azar(i*5+s)*2-1,w=.62+.25*azar(i*11+s),U=[cos(t),0,sin(t)],W=[-sin(t)*e*.6,Math.sqrt(1-.36*e*e),cos(t)*e*.6],b=p.length/3;for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[0,1,2].map(k=>c[k]+U[k]*x*w*.62+W[k]*z*w*.62);p.push(...q);const l=hypot(...q)||1;no.push(q[0]/l*.8,q[1]/l*.8+.35,q[2]/l*.8);u.push((x+1)/2,(z+1)/2)}ix.push(b,b+1,b+2,b,b+2,b+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g}
 const mh=t=>{const m=new T.MeshStandardMaterial({map:t,alphaTest:.42,side:T.DoubleSide,roughness:.75});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);').replace('#include <lights_physical_fragment>',MATE)};return m}
 ;[R.hojas,R.hojas2].forEach((t,k)=>rep(copa((alta?64:34)*(cl.redondo?2:1),k*3),mh(t),ar.filter((_,i)=>i%2===k),(d,v,i,c)=>{const r=1.15+v[3]*.2;d.position.set(v[0],v[3]*.74,v[2]);d.rotation.y=i*1.7;d.scale.set(r,v[3]*(cl.redondo?.33:.36),r);c.set(elige(cl.redondo?['#b7b57c','#9a9c62','#c6bd82','#a3a468']:['#b9c79a','#93a877','#cdd6a4','#a5b885'],i))}))
 // ---------- Cerros con relieve ----------
 const cielo=new T.Group();escena.add(cielo)
 {const nr=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>azar(a*13.7+b*71.3);return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v},cr=(x,y)=>{let s=0,a=1,t=0;for(let k=0;k<5;k++){s+=a*(1-abs(2*nr(x,y)-1));t+=a;a*=.5;x*=2.07;y*=2.07}return s/t}
  const na=150,nr2=26,hacer=(A0,A1,R0,R1,H,c0,c1,brum)=>{const p=[],c=[],ix=[],a=C(c0),b=C(c1),h=C(cl.bruma);for(let j=0;j<=nr2;j++)for(let i=0;i<=na;i++){const t=A0+(A1-A0)*i/na,r=R0+(R1-R0)*j/nr2,e=sin(PI*i/na)**.4,k=j/nr2,y=H*e*(k**.75)*(.35+.85*cr(i*.05+3,j*.07))-25;p.push(r*cos(t),y,r*sin(t));const q=a.clone().lerp(b,cr(i*.3,j*.4)).multiplyScalar(.75+.5*cr(i*.5+9,j*.7)).lerp(h,min(.86,brum+.26+k*.2));c.push(q.r,q.g,q.b)}for(let j=0;j<nr2;j++)for(let i=0;i<na;i++){const k=j*(na+1)+i;ix.push(k,k+na+1,k+1,k+1,k+na+1,k+na+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();cielo.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,fog:false,roughness:1,side:T.DoubleSide,envMapIntensity:.6,color:cl.cerro})))}
  const ce=D.cerros||1;if(D.playa)hacer(-2.9,-.25,1500,2600,150,'#4b6136','#7d8450',.45);else hacer(-1.55,1.35,950*ce,2300*ce,560,'#1f3a22','#48613a',.2);if(!D.playa)hacer(1.25,3.1,1300,2400,260,'#6f6547','#55643f',.32)
  const t=cl.grad?domo(R.cielo.image,cl):R.cielo,g=new T.SphereGeometry(4200,48,24,0,PI*2,0,PI*.56),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++){const v=max(0,Math.asin(max(-1,min(1,p.getY(i)/4200)))/(PI/2));u.setY(i,.505+.495*v)}cielo.add(new T.Mesh(g,new T.MeshBasicMaterial({map:t,color:cl.cielo,side:T.BackSide,fog:false,depthWrite:false})))}

 const choque=(x,z,r)=>{let X=x,Z=z,h=false;for(let v=0;v<2;v++){const cx=floor(X/TAM),cz=floor(Z/TAM);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=celda.get((cx+i)+','+(cz+j));if(l)for(const s of l){const dx=s[2]-s[0],dz=s[3]-s[1],t=max(0,min(1,((X-s[0])*dx+(Z-s[1])*dz)/(dx*dx+dz*dz||1))),ex=X-s[0]-t*dx,ez=Z-s[1]-t*dz,d=hypot(ex,ez);if(d<r&&d>1e-4){X+=ex/d*(r-d);Z+=ez/d*(r-d);h=true}}}}return [X,Z,h]}
 const cruza=(ax,az,bx,bz)=>{let m=1;const L=hypot(bx-ax,bz-az),v=new Set();for(let s=0;s<=L+4;s+=4){const t=min(1,s/L),l=celda.get(floor((ax+(bx-ax)*t)/TAM)+','+floor((az+(bz-az)*t)/TAM));if(l)for(const s of l){if(v.has(s))continue;v.add(s);const rx=bx-ax,rz=bz-az,qx=s[2]-s[0],qz=s[3]-s[1],d=rx*qz-rz*qx;if(abs(d)<1e-6)continue;const t=((s[0]-ax)*qz-(s[1]-az)*qx)/d,u=((s[0]-ax)*rz-(s[1]-az)*rx)/d;if(t>0&&t<m&&u>=0&&u<=1)m=t}}return m}

 return {puertas,muro,choque,cruza,cielo,grupo:escena,rep,suelo,franja,mat:{muro:mm,asf:ma,and:mp,pinta:mpi,opaco:mo,interior:mi,vidrio:mv,aviso:ms},letrero,uvL}
}
// Cielo de atardecer o de noche: degradado propio con las nubes de la foto encima.
export function domo(im,cl){const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d'),d=g.createLinearGradient(0,0,0,512);cl.grad.forEach(([p,q])=>d.addColorStop(p,q));g.fillStyle=d;g.fillRect(0,0,2048,1024);if(cl.noche)for(let i=0;i<900;i++){const a=azar(i+.5);g.fillStyle=`rgba(255,250,235,${.25+.7*a*a})`;g.fillRect(azar(i)*2048,azar(i+.3)**1.4*430,a>.96?1.7:1,a>.96?1.7:1)}g.globalAlpha=cl.nubes;g.globalCompositeOperation=cl.noche?'soft-light':'overlay';g.filter=cl.noche?'grayscale(1) contrast(1.35) brightness(1.12)':'grayscale(1) contrast(1.6) brightness(1.55)';g.drawImage(im,0,0,2048,1024);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
// Ventanas encendidas al azar, para la noche.
function noche(m,k){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vPm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPm=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=RUIDO+s.fragmentShader.replace('#include <emissivemap_fragment>',`float cu=az(floor(vec2((vPm.x+vPm.z)*.36,vPm.y*.36))+7.);totalEmissiveRadiance+=diffuseColor.rgb*step(${(1-k).toFixed(2)},cu)*mix(vec3(1.5,.95,.5),vec3(.8,1.05,1.3),step(.88,cu));`)};m.customProgramCacheKey=()=>'noche'}
