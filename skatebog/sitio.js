// Lo que rodea cada skatepark: pasto, senderos, malla, canchas, murales, letrero y luces.
import {T,Malla,C,K,ESC,azar,RUIDO} from './mundo.js'
import {contorno,dentro} from './bowl.js'
const {PI,sin,cos,min,max,abs,hypot,atan2}=Math
// [tipo, x, z, ancho, largo, giro, color]
const CAN={
 gilma:[['ovalo',12,-122,52,100,.32,'#2f8fd0'],['futbol',128,88,72,96,.38],['multi',-6,62,60,26,-.35,'#2f7fc0'],['multi',88,-52,16,28,.3,'#2f8fd0']],
 arena:[['futbol',-92,26,40,60,.5],['futbol',172,150,72,100,.2]],
 tunal:[['ovalo',88,-66,46,92,1.08,'#b9b6b0'],['multi',172,-12,24,42,-1.05,'#d9d4c6'],['multi',-104,-96,30,44,.5,'#8d8a86']],
 sancris:[['multi',-62,-24,34,40,.1,'#8d8a86'],['multi',-104,-26,30,34,.1,'#8d8a86']],
 granada:[['futbol',-14,-76,66,96,.1],['multi',64,-92,22,36,.4,'#2f8fd0']],
 francia:[['multi',42,42,17,30,-.45,'#2f5fc0']],
 milenio:[['futbol',122,128,60,92,-.32],['ovalo',192,-4,34,74,-.2,'#2f8fd0'],['multi',-30,320,24,44,.4,'#2f7fc0'],['multi',-30,140,20,50,0,'#2f8fd0'],['pumptrack',118,30,30,46,.6]],
 guavio:[['multi',-58,-4,18,30,.1,'#4a7fb0']],b72:[],
 fontanar:[['arena',14,-46,46,50,0],['futbol',-22,138,56,96,.22],['ovalo',-82,158,36,88,0,'#e39a24'],['multi',56,108,18,34,.2,'#2f8fd0'],['multi',104,96,30,40,.2,'#2f8fd0']]}
const SEN={tunal:[[[-60,-90],[-100,-20],[-104,40],[-70,100],[0,112],[70,96],[140,60],[230,44]],[[8,-78],[60,-20],[104,16],[140,60]]],
 milenio:[[[66,-60],[66,320]],[[-130,74],[230,74]],[[-90,-60],[-90,320]],[[-130,200],[230,200]]],
 fontanar:[[[-90,30],[52,20],[120,-60],[170,-80]],[[54,30],[70,100],[60,210]],[[-110,60],[-60,44]]],gilma:[[[-70,-34],[60,-40],[160,-10]],[[56,-36],[70,40],[150,60]]],granada:[[[48,30],[34,-40],[42,-150]],[[-52,20],[-60,-150]]],sancris:[[[-140,46],[-60,44],[-10,70],[16,110]]]}
const EDI={fontanar:[[-62,284,102,44,.22,11.5,'#e3e5e3'],[-140,284,42,42,.22,11.5,'#e3e5e3']],gilma:[[-60,-50,13,32,0,4.3,'#93a3ad']],milenio:[[-118,-30,14,40,0,9,'#cfc8bb']]}
// Ni árboles ni postes dentro de las canchas.
export const limpia=(NV,D)=>{D.arboles=D.arboles.filter(([x,z])=>!(CAN[NV.id]||[]).some(([,a,b,w,l,g])=>{const X=x-a,Z=z-b,s=sin(g),k=cos(g);return abs(X*k-Z*s)<w/2+1.5&&abs(X*s+Z*k)<l/2+1.5})&&!(NV.id==='arena'&&hypot(x+14,z-112)<62))}
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function sitio(W,NV,D,R,cl,alta){
 const con=contorno(NV),G=W.grupo,M=new Malla(4000),P=new Malla(3000),O=new Malla(600),raya=C('#f2efe6')
 const mal=(m,mat,s=true)=>{if(!m.k)return;const o=new T.Mesh(m.geo(mat!==W.mat.muro),mat);o.castShadow=s;o.receiveShadow=true;G.add(o);return o}
 const mp=new T.MeshStandardMaterial({map:R.pasto,vertexColors:true,roughness:1});mp.onBeforeCompile=s=>{s.vertexShader='varying vec3 vPm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPm=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=RUIDO+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float g1=fbm(vPm.xz*.045),g2=fbm(vPm.xz*.6+9.);float lu=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 ve=mix(vec3(.62,1.06,.3),vec3(.95,1.02,.42),smoothstep(.35,.75,g1));diffuseColor.rgb=mix(diffuseColor.rgb,lu*ve*1.25,.82)*(.72+.55*g2);`)};mp.customProgramCacheKey=()=>'pasto';const A=new Malla(2000),S=new Malla(2000),F=new Malla(2000)
 A.planoH(D.verde,[con],.004,C('#ffffff'),3.6);mal(A,mp,false)
 // Sendero de ladrillo alrededor de la placa.
 const n=con.length,N=con.map((p,i)=>{const a=con[(i+n-1)%n],b=con[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}),sg=dentro(con,con[0][0]+N[0][0]*.3,con[0][1]+N[0][1]*.3)?-1:1;for(const q of N){q[0]*=sg;q[1]*=sg}
 const of=(i,d)=>[con[i%n][0]+N[i%n][0]*d,con[i%n][1]+N[i%n][1]*d],la=C('#c98a72')
 for(let i=0;i<n;i++)S.plano([of(i,0),of(i+1,0),of(i+1,2.9),of(i,2.9)],.012,la,2.6)
 for(const l of SEN[NV.id]||[])for(let i=1;i<l.length;i++)W.franja(S,l[i-1],l[i],0,2.2,.01,la)
 // Canchas.
 for(const [t,x,z,w,l,g,c] of CAN[NV.id]||[]){const s=sin(g),k=cos(g),q=(u,v)=>[x+u*k+v*s,z-u*s+v*k],rec=(m,a,b,X,Y,y,co)=>m.plano([q(a,b),q(X,b),q(X,Y),q(a,Y)],y,co,3),lin=(a,b,X,Y,e=.12)=>rec(P,min(a,X)-e/2,min(b,Y)-e/2,max(a,X)+e/2,max(b,Y)+e/2,.034,raya),cir=(r,cx=0,cy=0,n=28)=>{for(let i=0;i<n;i++){const a=i*2*PI/n,b=(i+1)*2*PI/n;P.plano([q(cx+cos(a)*(r-.06),cy+sin(a)*(r-.06)),q(cx+cos(a)*(r+.06),cy+sin(a)*(r+.06)),q(cx+cos(b)*(r+.06),cy+sin(b)*(r+.06)),q(cx+cos(b)*(r-.06),cy+sin(b)*(r-.06))],.034,raya,3)}},caja=(m,u,y,v,W2,h,L,co)=>{const p=q(u,v);m.caja(p[0],y,p[1],W2,h,L,g,co,K.liso)}
  const a=w/2,b=l/2
  if(t==='futbol'){rec(F,-a,-b,a,b,.02,C('#3f7a3c'));for(let i=0;i<8;i+=2)rec(F,-a,-b+l*i/8,a,-b+l*(i+1)/8,.024,C('#4d8c46'));lin(-a+2,-b+2,a-2,-b+2);lin(-a+2,b-2,a-2,b-2);lin(-a+2,-b+2,-a+2,b-2);lin(a-2,-b+2,a-2,b-2);lin(-a+2,0,a-2,0);cir(w*.13);for(const e of [-1,1]){const y=e*(b-2);lin(-w*.28,y-e*l*.15,w*.28,y-e*l*.15);lin(-w*.28,y-e*l*.15,-w*.28,y);lin(w*.28,y-e*l*.15,w*.28,y);for(const u of [-3.6,3.6])caja(M,u,1.2,y,.12,2.4,.12,C('#fff'));caja(M,0,2.4,y,7.3,.12,.12,C('#fff'))}}
  if(t==='multi'){rec(F,-a,-b,a,b,.02,C(c));rec(F,-a+1.5,-b+1.5,a-1.5,b-1.5,.024,C(c).multiplyScalar(.82));lin(-a+1.5,-b+1.5,a-1.5,-b+1.5);lin(-a+1.5,b-1.5,a-1.5,b-1.5);lin(-a+1.5,-b+1.5,-a+1.5,b-1.5);lin(a-1.5,-b+1.5,a-1.5,b-1.5);lin(-a+1.5,0,a-1.5,0);cir(1.8);for(const e of [-1,1]){caja(M,0,1.6,e*(b-1),.14,3.2,.14,C('#e3262e'));caja(M,0,3.2,e*(b-1.6),1.8,1.1,.08,C('#f4f1ea'))}}
  if(t==='ovalo'){const ov=(d,y,co)=>{const r=a-d,L=b-a,p=[];for(let i=0;i<=16;i++)p.push(q(cos(i*PI/16)*r,L+sin(i*PI/16)*r));for(let i=0;i<=16;i++)p.push(q(-cos(i*PI/16)*r,-L-sin(i*PI/16)*r));F.plano(p,y,co,3)};ov(0,.018,C('#8f8d88'));ov(1.2,.021,C(c));ov(8,.024,NV.id==='tunal'?C('#cfccc4'):C('#6f9a55'))}
  if(t==='arena'){const p=[];for(let i=0;i<26;i++)p.push(q(cos(i*2*PI/26)*a,sin(i*2*PI/26)*b*.98));F.plano(p.filter(v=>!dentro(con,...v)),.008,C('#d8c19c'),3)}
  if(t==='pumptrack')for(const d of [0,3]){const p=[];for(let i=0;i<28;i++)p.push(q(cos(i*2*PI/28)*(a-d),sin(i*2*PI/28)*(b-d)));F.plano(p,.018+d*.002,C(d?'#7f9a55':'#c98a4a'),3)}}
 {const mf=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});mal(F,mf,false)}
 for(const [x,z,w,l,g,h,c] of EDI[NV.id]||[]){M.caja(x,h/2,z,w,h,l,g,C(c),K.liso);M.caja(x,h*.58,z,w+.1,h*.34,l+.1,g,C('#5d7f93'),K.granito);M.caja(x,h+.15,z,w+1.6,.3,l+1.6,g,C('#eceeec'),K.zinc)}
 // Coliseo redondo junto al parque de la Arena.
 if(NV.id==='arena'){const x=-14,z=112,r=56,n=72;for(let i=0;i<n;i++){const a=i*2*PI/n,b=(i+1)*2*PI/n,e=(a+b)/2,Pn=(t,R1,y)=>[x+cos(t)*R1,y,z+sin(t)*R1],an=(R0,y0,R1,y1,co,cap)=>{const l=hypot(R0-R1,y1-y0),k=(y1-y0)/l,y=(R0-R1)/l,L=2*PI*r/n/ESC;M.cuad([Pn(b,R0,y0),Pn(a,R0,y0),Pn(a,R1,y1),Pn(b,R1,y1)],[cos(e)*k,y,sin(e)*k],[i*L,y0/ESC,(i+1)*L,y0/ESC,(i+1)*L,y1/ESC,i*L,y1/ESC],co,cap)};an(r-7,0,r-7,5.2,C('#4b565e'),K.granito);an(r,5,r+3,14,C(i%2?'#dfe2e4':'#d2d6d9'),K.concreto);an(r+3,14,r+3,16.4,C(cl.noche?'#38d6ff':'#2a4a66'),K.liso);an(r+3,16.4,r-10,19.5,C('#eef0f1'),K.zinc);an(r-10,19.5,0,25,C('#f6f7f8'),K.zinc);if(i%3===0){const p=Pn(a,r-1.5,2.5);M.caja(p[0],2.5,p[2],.9,5,.9,-a,C('#cfcbc2'),K.concreto)}
   an(r,5,r-7,5.2,C('#8b9298'),K.concreto)}}
 // ---------- Malla con puerta ----------
 const po=[],Ml=new Malla(1200),pt=NV.salida;let u=0,pu=0,bd=1e9;for(let i=0;i<n;i++){const d=hypot(con[i][0]-pt[0],con[i][1]-pt[1]);if(d<bd){bd=d;pu=i}}
 for(let i=0;i<n;i++){const a=of(i,.12),b=of(i+1,.12),L=hypot(b[0]-a[0],b[1]-a[1]);if(L<.01)continue;W.muro(con[i],con[(i+1)%n]);M.caja((a[0]+b[0])/2,.13,(a[1]+b[1])/2,.2,.26,L+.08,atan2(b[0]-a[0],b[1]-a[1]),C('#cfcbc2'),K.concreto)
  const nn=[N[i][0],0,N[i][1]],u1=u+L,m=(i-pu+n)%n;if(m>1&&m<n-1||n<20&&m>0)for(const y of [.56,.8,1.04])Ml.caja((a[0]+b[0])/2,y,(a[1]+b[1])/2,y>1?.07:.035,y>1?.07:.035,L+.04,atan2(b[0]-a[0],b[1]-a[1]),C('#fff'),K.liso)
  const k0=Math.ceil(u/2.6);for(let k=k0;k*2.6<u1;k++){const t=(k*2.6-u)/L;po.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}u=u1}
 {const o=new T.Mesh(Ml.geo(true),new T.MeshStandardMaterial({color:'#23282c',roughness:.35,metalness:.7}));o.castShadow=true;G.add(o)
  const pm=new T.MeshStandardMaterial({color:'#23282c',roughness:.35,metalness:.7}),q=new T.InstancedMesh(new T.CylinderGeometry(.032,.032,1.06,7).translate(0,.53,0),pm,po.length),d=new T.Object3D();po.forEach((p,i)=>{d.position.set(p[0],0,p[1]);d.updateMatrix();q.setMatrixAt(i,d.matrix)});q.castShadow=true;G.add(q)}
 // ---------- Murales y afiches por fuera de la malla ----------
 const cada=Math.floor(n/5)||1;for(let k=0;k<5;k++){const i=(pu+Math.floor((k+.5)*n/5))%n,p=of(i,4.3),nx=-N[i][0],nz=-N[i][1],g=atan2(nx,nz),tx=cos(g),tz=-sin(g),w=3.6,h=2.7;if(n<20&&k===4)continue;M.caja(p[0],h/2,p[1],w*2,h,.24,g,C('#d9d3c6'),K.concreto);const f=(s0,s1,e)=>[[p[0]+tx*s0+nx*e,.12,p[1]+tz*s0+nz*e],[p[0]+tx*s1+nx*e,.12,p[1]+tz*s1+nz*e],[p[0]+tx*s1+nx*e,h-.12,p[1]+tz*s1+nz*e],[p[0]+tx*s0+nx*e,h-.12,p[1]+tz*s0+nz*e]];O.cuad(f(-w+.15,w-.15,.14),[nx,0,nz],W.uvL('bq'+k%3),C('#fff'));W.muro([p[0]-tx*w,p[1]-tz*w],[p[0]+tx*w,p[1]+tz*w])}
 verde(W,NV,R,n,pu,of,N,M,alta)
 // ---------- Letrero de entrada ----------
 {const i=pu,p=of(i,3.6),nx=-N[i][0],nz=-N[i][1],g=atan2(nx,nz);const t=lienzo(1024,256,(x,w,h)=>{x.fillStyle='#d3202b';x.fillRect(0,0,w,h);x.fillStyle='#0002';for(let a=0;a<w;a+=14)for(let b=0;b<h;b+=14){x.beginPath();x.arc(a+(b/14%2)*7,b,2+4*a/w,0,7);x.fill()}x.fillStyle='#fff8ea';x.textAlign='center';x.textBaseline='middle';let s=150;do x.font=`${s--}px "Pirata One",serif`;while(x.measureText(NV.corto).width>930);x.fillText(NV.corto,w/2,h/2-18);x.font='700 38px "Barlow Condensed",sans-serif';x.fillText(NV.barrio.toUpperCase()+' · BOGOTÁ',w/2,h-36)});const m=new T.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:cl.noche?.7:.12,roughness:.5}),pm=new T.MeshStandardMaterial({color:'#1b1d20',roughness:.4,metalness:.5}),o=new T.Mesh(new T.BoxGeometry(8,2,.2),[pm,pm,pm,pm,m,m]);o.position.set(p[0],4.4,p[1]);o.rotation.y=g;o.castShadow=true;G.add(o);for(const s of [-3.7,3.7]){const q=new T.Mesh(new T.CylinderGeometry(.11,.11,5.4,10),pm);q.position.set(p[0]+cos(g)*s,2.7,p[1]-sin(g)*s);q.castShadow=true;G.add(q)}}
 mal(S,W.mat.and,false);{const o=mal(P,W.mat.pinta,false);if(o)o.renderOrder=3}mal(M,W.mat.muro);mal(O,W.mat.opaco,false)
 // ---------- Luminarias ----------
 const lu=NV.luces.map(([x,z])=>{if(dentro(con,x,z)){let b=null,d=1e9;for(let i=0;i<n;i++){const k=hypot(con[i][0]-x,con[i][1]-z);if(k<d){d=k;b=of(i,1.7)}}return b}return [x,z]}),pm=new T.MeshStandardMaterial({color:'#4a5056',roughness:.4,metalness:.6}),lm=new T.MeshBasicMaterial({color:new T.Color(cl.noche?'#fff1d6':'#e8e6df').multiplyScalar(cl.noche?3.2:1)})
 for(const [x,z] of lu){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=atan2(-x,-z);const p=new T.Mesh(new T.CylinderGeometry(.09,.17,11,10).translate(0,5.5,0),pm),b=new T.Mesh(new T.BoxGeometry(2.6,.12,.14).translate(0,10.9,0),pm);p.castShadow=true;g.add(p,b);for(const s of [-1,-.35,.35,1]){const c=new T.Mesh(new T.BoxGeometry(.5,.36,.16),pm),l=new T.Mesh(new T.PlaneGeometry(.44,.3),lm);c.position.set(s,11.1,.1);c.rotation.x=.6;l.position.set(0,0,.085);c.add(l);g.add(c)}G.add(g)
  if(cl.noche){const t=lienzo(128,128,(q)=>{const d=q.createRadialGradient(64,64,0,64,64,64);d.addColorStop(0,'#fff');d.addColorStop(.3,'#ffffff55');d.addColorStop(1,'#0000');q.fillStyle=d;q.fillRect(0,0,128,128)}),s=new T.Sprite(new T.SpriteMaterial({map:t,color:'#ffe2b0',transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false}));s.scale.setScalar(7);s.position.set(x*.985,11.1,z*.985);G.add(s)}}
 // Gente mirando desde afuera.
 const pub=[];for(let k=0;k<26;k++){const i=(pu+3+Math.floor((k+azar(k)*.7)*n/26))%n,d=1.1+azar(k+3)*1.1,p=of(i,d);pub.push([p[0],p[1],atan2(-N[i][0],-N[i][1])])}
 return {con,luces:lu,pub}
}
// Pérgolas de madera, bancas y jardineras frondosas alrededor de la placa.
function verde(W,NV,R,n,pu,of,N,M,alta){const mad=C('#b77f4c'),mo=C('#8f5f36'),con=C('#dcd7cc'),G=W.grupo,fr=[.2,.46,.8]
 fr.forEach((f,k)=>{const i=(pu+Math.floor(f*n))%n,p=of(i,8.2),g=atan2(-N[i][0],-N[i][1]),t=[cos(g),-sin(g)],e=[sin(g),cos(g)],q=(u,v)=>[p[0]+t[0]*u+e[0]*v,p[1]+t[1]*u+e[1]*v],w=5.2,d=2;for(const u of [-w+.3,0,w-.3])for(const v of [-d+.3,d-.3]){const a=q(u,v);M.caja(a[0],1.5,a[1],.2,3,.2,g,mo,K.liso)}for(const v of [-d+.3,d-.3]){const a=q(0,v);M.caja(a[0],3.08,a[1],w*2+.6,.24,.16,g,mo,K.liso)}for(let u=-w;u<=w+.01;u+=.42){const a=q(u,0);M.caja(a[0],3.26,a[1],.11,.16,d*2+.9,g,mad,K.liso)}const a=q(0,-.4);M.caja(a[0],.44,a[1],w*1.5,.09,.62,g,mad,K.liso);for(const u of [-3,0,3]){const b=q(u,-.4);M.caja(b[0],.2,b[1],.4,.4,.5,g,con,K.concreto)}})
 const l=[];const paso=alta?.55:1.05;let u=0;for(let i=0;i<n;i++){const a=of(i,0),b=of(i+1,0),L=hypot(b[0]-a[0],b[1]-a[1]);while(u<L){const k=u/L,s=l.length,c=azar(Math.floor((i+k)/n*34)+NV.id.length*7);if(c>.42){const d=3.5+azar(s)*1.9,p=of(i,d),q=of(i+1,d);l.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,s,c])}u+=paso}u-=L}
 const g=new T.BufferGeometry();{const P=[],U=[],Q=[],X=[];for(let k=0;k<4;k++){const a=k*PI/4+.2,x=cos(a)*.62,z=sin(a)*.62,b=P.length/3,li=.12*(k%2?1:-1);for(const [s,y] of [[-1,0],[1,0],[1,1],[-1,1]]){P.push(x*s+y*li*z*2,y*1.05-.06,z*s-y*li*x*2);U.push((s+1)/2,y);Q.push(x*s*.5,.85,z*s*.5)}X.push(b,b+1,b+2,b,b+2,b+3)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(X)}
 for(const [j,tx] of [[0,R.hojas],[1,R.hojas2]]){const h=l.filter((_,i)=>i%2===j);if(!h.length)continue;const m=new T.MeshStandardMaterial({map:tx,alphaTest:.4,side:T.DoubleSide,roughness:.8});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);')};const o=new T.InstancedMesh(g,m,h.length),d=new T.Object3D(),c=new T.Color();h.forEach((v,i)=>{d.position.set(v[0],0,v[1]);d.rotation.y=v[2]*2.4;const e=.62+.75*azar(v[2]+3)*v[3];d.scale.set(e*1.15,e,e*1.15);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,c.set(['#b7d17a','#8fb35a','#d3dc8c','#79a35c','#e3b06a'][Math.floor(azar(v[2]+8)*4.4)]))});o.castShadow=alta;o.receiveShadow=true;G.add(o)}
}
// Puestos de la ciclovía: jugos, arepas y taller de bicis, sobre el andén.
export function puestos(W){const M=new Malla(3000),col=['#e3262e','#ffd000','#0fa3a3','#ff6b35'];const tx=['JUGO DE NARANJA','SALPICÓN','AREPAS','TALLER DE BICIS','AGUA Y BOCADILLO','MANGO BICHE'],G=W.grupo
 for(let k=0;k<12;k++){const s=k%2?1:-1,z=212-k*37,x=s*17.4,c=C(col[k%4]),b=C('#f4f1ea');M.caja(x,.72,z,1.1,1.1,2.4,0,c,K.liso);M.caja(x,1.3,z,1.25,.07,2.6,0,b,K.liso);for(let i=0;i<14;i++)M.caja(x+(azar(i+k)-.5)*.8,1.42,z+(azar(i+k+30)-.5)*2,.16,.16,.16,i,C(['#ff9a1f','#ffcf3a','#d8452a','#7fb23a'][i%4]),K.liso)
  M.caja(x,1.7,z-1.4,.06,2.9,.06,0,b,K.liso);const n=8,y=3.1;for(let i=0;i<n;i++){const a=i*2*PI/n,d=(i+1)*2*PI/n,e=(a+d)/2,cc=i%2?c:b,A=[x+cos(a)*1.9,y-.55,z+sin(a)*1.9],B=[x+cos(d)*1.9,y-.55,z+sin(d)*1.9],T0=[x,y,z];M.cuad([B,A,T0,T0],[cos(e)*.3,.95,sin(e)*.3],[0,0,.1,0,.1,.1,0,.1],cc,K.liso);M.cuad([A,B,T0,T0],[0,-1,0],[0,0,.1,0,.1,.1,0,.1],cc,K.liso,.55)}
  const t=lienzo(512,96,(g,w,h)=>{g.fillStyle='#1d1f22';g.fillRect(0,0,w,h);g.fillStyle='#ffd000';g.textAlign='center';g.textBaseline='middle';let q=70;do g.font=`800 ${q--}px "Barlow Condensed",sans-serif`;while(g.measureText(tx[k%6]).width>480);g.fillText(tx[k%6],w/2,h/2+4)}),o=new T.Mesh(new T.PlaneGeometry(2.3,.44),new T.MeshStandardMaterial({map:t,roughness:.6}));o.position.set(x-s*.57,.8,z);o.rotation.y=-s*PI/2;G.add(o);W.muro([x-s*.6,z-1.3],[x-s*.6,z+1.3]);W.muro([x-s*.6,z-1.3],[x+s*.6,z-1.3]);W.muro([x-s*.6,z+1.3],[x+s*.6,z+1.3])}
 const o=new T.Mesh(M.geo(),W.mat.muro);o.castShadow=o.receiveShadow=true;G.add(o)}
