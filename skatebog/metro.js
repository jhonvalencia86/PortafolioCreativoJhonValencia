// Viaducto, estación elevada y tren de la Línea 1. El eje es z; el norte (calle 72) queda hacia -z.
import {T,Malla,C,K,azar} from './mundo.js'
const {PI,sin,cos,min,max,abs}=Math
export const COL=35,ALTO=13.1
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function metro(W,R,nivel,cl,alta){
 const G=new T.Group(),M=new Malla(9000),mu=new Malla(2000),led=new Malla(600),z0=-430,z1=430,h=ALTO,con=C('#dcd8d0'),cc=K.concreto
 // Sección de la viga cajón, de la baranda izquierda a la derecha por debajo.
 const s=[[-4.7,h+.22],[-4.9,h+.22],[-4.9,h-.3],[-2.5,h-.95],[-1.9,h-2.5],[1.9,h-2.5],[2.5,h-.95],[4.9,h-.3],[4.9,h+.22],[4.7,h+.22],[4.7,h],[-4.7,h],[-4.7,h+.22]]
 for(let z=z0;z<z1;z+=COL/3)for(let i=1;i<s.length;i++){const a=s[i-1],b=s[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l,0],Z=z+COL/3-.05;if(n[1]<-.5||i<9)n[0]*=1
  M.cuad([[a[0],a[1],z],[b[0],b[1],z],[b[0],b[1],Z],[a[0],a[1],Z]],n,[0,z/2.3,l/2.3,z/2.3,l/2.3,Z/2.3,0,Z/2.3],con,cc)}
 for(const x of [-4.65,4.65])for(const S of [1])for(let z=z0;z<z1;z+=COL)led.caja(x*.62,h-1.02,z+COL/2,.1,.06,COL-5,0,C(cl.led),K.liso)
 // Rieles.
 for(const x of [-3.82,-2.38,2.38,3.82]){M.caja(x,h+1.02,0,.09,.16,z1-z0,0,C('#8d8a86'),K.zinc);M.caja(x,h+.47,0,.5,.94,z1-z0,0,con,cc)}
 // Pasamanos liviano: deja ver el tren desde la calle.
 for(const s of [-1,1]){for(const y of [.6,.98])for(const e of [-1,1])M.caja(s*4.8,h+y,e*252,.05,.05,354,0,C('#c8cdd0'),K.zinc);for(let z=-428;z<=428;z+=3.5)if(abs(z)>75)M.caja(s*4.8,h+.6,z,.05,.8,.05,0,C('#c8cdd0'),K.zinc)}
 const pil=[];for(let z=-420;z<=420;z+=COL)pil.push(z)
 pil.forEach((z,k)=>{const n=20,r=1.05,H=h-4.4;for(let i=0;i<n;i++){const a=i*2*PI/n,b=(i+1)*2*PI/n,P=(t,y,q=r)=>[cos(t)*q,y,z+sin(t)*q],N=[cos((a+b)/2),0,sin((a+b)/2)],u=j=>(k%4+.004+.992*((1-j/n)*2%1.0001))/4
   const ua=u(i),ub=(k%4+.004+.992*Math.max(0,((1-i/n)*2%1.0001)-2/n))/4;mu.cuad([P(b,0),P(a,0),P(a,5.6),P(b,5.6)],N,[ub,0,ua,0,ua,1,ub,1],C('#fff'))
   M.cuad([P(b,5.6),P(a,5.6),P(a,H),P(b,H)],N,[i/6,0,(i+1)/6,0,(i+1)/6,2,i/6,2],con,cc)
   const q=t=>[cos(t)*3.2*Math.max(.62,abs(cos(t))),0,sin(t)*1.25];const A=q(a),B=q(b);M.cuad([P(b,H),P(a,H),[A[0],h-2.5,z+A[2]],[B[0],h-2.5,z+B[2]]],[N[0]*.7,-.7,N[2]*.7],[i/6,0,(i+1)/6,0,(i+1)/6,1,i/6,1],con,cc)}
  M.caja(0,.18,z,2.9,.36,2.9,0,C('#c9c4ba'),cc)})
 // ---------- Estación ----------
 {const L=150,w=9.4,f=h-3.4,gr=C('#e9e7e2'),os=C('#3a3f44'),ro=C('#c8202a');M.caja(0,f,0,w*2,.5,L,0,con,cc);for(const x of [-5.7,5.7])for(let z=-70;z<=70;z+=17.5)M.caja(x,f/2,z,.8,f,.8,0,con,cc)
  for(const s of [-1,1]){M.caja(s*7.05,h+1.1,0,4.6,1.4,L,0,gr,cc);M.caja(s*w,f+.6,0,.25,1.1,L,0,ro,K.liso);M.caja(s*w,h+1.1,0,.2,.35,L,0,os,K.liso)
   for(let z=-75;z<75;z+=5){M.caja(s*w,f+3.6,z,.16,5.2,.18,0,os,K.liso)}}
  // Cubierta curva con costillas.
  const n=14,Q=(i,y=0)=>{const t=-1+2*i/n;return [t*(w+1.4),h+6.4-2.4*t*t+y]};for(let z=-78;z<78;z+=6){for(let i=0;i<n;i++){const a=Q(i),b=Q(i+1),l=Math.hypot(b[0]-a[0],b[1]-a[1]),N=[(a[1]-b[1])/l,(b[0]-a[0])/l,0],Z=z+5.9,c=C('#f3f2ee');M.cuad([[a[0],a[1],Z],[b[0],b[1],Z],[b[0],b[1],z],[a[0],a[1],z]],N,[0,0,1,0,1,2.5,0,2.5],c,K.zinc);M.cuad([[b[0],b[1]-.18,Z],[a[0],a[1]-.18,Z],[a[0],a[1]-.18,z],[b[0],b[1]-.18,z]],[-N[0],-N[1],0],[0,0,1,0,1,2.5,0,2.5],C('#c79a62'),K.liso)}}
  for(const s of [-1,1])for(let z=-72;z<=72;z+=12)M.caja(s*5.6,h+3.2,z,.3,5.6,.3,0,C('#eceae5'),K.liso)
  // Escaleras a los andenes.
  for(const s of [-1,1])for(const e of [-1,1])for(let i=0;i<24;i++){const y=f*(i+1)/24;M.caja(s*15.2,y-.12,e*(66-i*.62),2.6,.5,.66,0,con,cc);if(i%6===0){M.caja(s*15.2,y/2,e*(66-i*.62),.4,y,.4,0,con,cc)}}
  for(const s of [-1,1])for(const e of [-1,1]){M.caja(s*12.6,f,e*50.6,8,.4,3.4,0,con,cc);for(const q of [-1,1])M.caja(s*12.6,f+.65,e*50.6+q*1.65,8,.9,.08,0,ro,K.liso)}
  const vid=new Malla();for(const s of [-1,1])for(let z=-75;z<75;z+=5)vid.caja(s*w,f+3.5,z+2.5,.05,4.4,4.7,0,C(cl.noche?'#ffe2ad':'#cfe3ea'),K.liso);const mv=new T.MeshPhysicalMaterial({color:'#ffffff',vertexColors:true,transparent:true,opacity:cl.noche?.42:.32,roughness:.04,depthWrite:false,emissive:cl.noche?'#ffbf70':'#000',emissiveIntensity:.5});G.add(new T.Mesh(vid.geo(true),mv))
  const t=lienzo(1024,128,g=>{g.fillStyle='#c8202a';g.fillRect(0,0,1024,128);g.fillStyle='#ffd000';g.fillRect(0,112,1024,16);g.fillStyle='#fff';g.beginPath();g.arc(70,58,40,0,7);g.fill();g.fillStyle='#c8202a';g.font='900 60px "Arial Black",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('M',70,61);g.fillStyle='#fff';g.textAlign='left';g.font='800 74px "Barlow Condensed","Arial Narrow",sans-serif';g.fillText('ESTACIÓN '+nivel.estacion.toUpperCase(),135,62)}),ml=new T.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:cl.noche?1.1:.18,roughness:.4});for(const e of [-1,1]){const q=new T.Mesh(new T.PlaneGeometry(13,1.62),ml);q.position.set(0,f+1.2,e*75.4);if(e<0)q.rotation.y=PI;G.add(q);M.caja(0,f+1.2,e*75.2,13.3,1.9,.3,0,os,K.liso)}
  for(const s of [-1,1])for(const z of [-36,36]){const q=new T.Mesh(new T.PlaneGeometry(10,1.25),ml);q.position.set(s*(w+.16),f+.62,z);q.rotation.y=s*PI/2;G.add(q)}}
 const o=new T.Mesh(M.geo(),W.mat.muro);o.castShadow=o.receiveShadow=true;G.add(o)
 const tm=R.afiches,p=new T.Mesh(mu.geo(true),new T.MeshStandardMaterial({map:tm,vertexColors:true,roughness:.7}));p.castShadow=p.receiveShadow=true;G.add(p)
 G.add(new T.Mesh(led.geo(true),new T.MeshBasicMaterial({color:new T.Color(cl.led).multiplyScalar(cl.noche?2.6:.8)})))
 // ---------- Tren: seis vagones, 134 m, 2,90 de ancho y 3,90 de alto ----------
 const rojo=C('#c4121c'),ama=C('#ffc800'),neg=C('#111316'),bl=C('#f1efe9'),gris=C('#33373b')
 const sec=[[-1.28,.35],[-1.42,.75],[-1.45,1.5],[-1.45,3.05],[-1.3,3.6],[-.8,3.88],[.8,3.88],[1.3,3.6],[1.45,3.05],[1.45,1.5],[1.42,.75],[1.28,.35]]
 const vagon=(punta)=>{const B=new Malla(1500),V=new Malla(300),Lg=22,an=[[-Lg/2,1,1],[Lg/2-(punta?2.6:0),1,1]];if(punta)an.push([Lg/2-1.1,.94,.95],[Lg/2-.2,.82,.76],[Lg/2+.35,.66,.5])
  const pt=(k,j)=>{const [z,a,b]=an[j];return [sec[k][0]*a,.35+(sec[k][1]-.35)*b,z]}
  for(let j=1;j<an.length;j++)for(let k=1;k<sec.length;k++){const lado=k===2||k===sec.length-2,ven=k===3||k===sec.length-3,te=k>=5&&k<=sec.length-5,c=j>1?(ven||te&&j>1&&k===6?neg:k<3||k>sec.length-3?ama:rojo):te?bl:lado?rojo:ven?rojo:k===1||k===sec.length-1?gris:rojo,a=pt(k-1,j-1),b=pt(k,j-1),d=pt(k,j),e=pt(k-1,j),u=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...u)||1;B.cuad([a,e,d,b],[-u[1]/l,u[0]/l,j>1?.35:0],[0,0,0,0,0,0,0,0],c)}
  const cierra=(j,s,c)=>{const q=sec.map((_,k)=>pt(k,j)),m=[0,2,q[0][2]];for(let k=0;k<q.length;k++){const a=q[k],b=q[(k+1)%q.length];B.cuad(s>0?[m,a,b,m]:[m,b,a,m],[0,0,s],[0,0,0,0,0,0,0,0],c)}};cierra(0,-1,gris);cierra(an.length-1,1,neg)
  const L2=punta?Lg-4:Lg-1;for(const s of [-1,1]){const zc=punta?-1.6:0;B.caja(s*1.452,1.28,zc,.02,.2,L2,0,ama);V.caja(s*1.46,2.35,zc,.03,1.05,L2,0,neg);for(let i=0;i<4;i++){const z=zc-L2/2+L2*(i+.5)/4;B.caja(s*1.468,1.75,z,.03,2.35,1.5,0,bl);V.caja(s*1.485,2.3,z,.02,1.2,1.2,0,neg)}}
  B.caja(0,4,0,1.7,.22,Lg*.55,0,gris);for(const z of [-7,7])B.caja(0,.3,z,2.1,.45,2.6,0,gris)
  if(punta)for(const s of [-1,1])V.caja(s*.62,.95,Lg/2+.32,.34,.12,.12,0,bl)
  const g=new T.Group(),x=new T.Mesh(B.geo(true),R.mt);x.castShadow=true;g.add(x);g.add(new T.Mesh(V.geo(true),R.mv));return g}
 R.mt=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.36,metalness:.25,clearcoat:.8,clearcoatRoughness:.1,side:T.DoubleSide});R.mv=new T.MeshStandardMaterial({color:'#20262b',roughness:.04,envMapIntensity:1.5,emissive:'#ffe0a8',emissiveIntensity:cl.noche?1.5:.18})
 const tren=new T.Group();for(let i=0;i<6;i++){const v=vagon(i===0||i===5);v.position.z=(2.5-i)*22.4;if(i===5)v.rotation.y=PI;tren.add(v)}
 tren.scale.set(1,1,1)
 tren.position.set(3.1,h+.98,900);G.add(tren);W.grupo.add(G)
 return {tren,pilas:pil,r:1.05}
}
