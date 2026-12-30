// El skater: esqueleto animado por poses y cinemática inversa, siempre con los pies pegados a la tabla.
import {T,C} from './mundo.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {viste,pinta,medidas,accesorios,patines,GENTE,OPC,ponCorona} from './traje.js'
const {PI,sin,cos,min,max,abs,hypot,sqrt}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),EX=V(1,0,0),EY=V(0,1,0),EZ=V(0,0,1)
export const CUBIERTA=.128

export function tabla(R,L){
 const g=new T.Group(),n=26,LG=.41,W=.107,pt=[],arr=t=>{const z=t*LG,a=abs(t);const y=.108+(a>.62?(a-.62)**1.35*.36:0);const w=a>.68?W*sqrt(max(0,1-((a-.68)/.32)**2.3)):W;return [z,y,w]}
 const tx=R.tablas.clone();tx.repeat.set(1/16,1);tx.offset.set(L.tabla/16,0);tx.needsUpdate=true
 const cara=(s,dy,inv)=>{const p=[],u=[],ix=[];for(let i=0;i<=n;i++){const [z,y,w]=arr(-1+2*i/n);for(let j=0;j<=4;j++){const v=-1+j/2;p.push(v*w*s,y+dy+v*v*.008,z);u.push((v+1)/2,i/n)}}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*5+j;ix.push(...(inv?[a,a+1,a+5,a+1,a+6,a+5]:[a,a+5,a+1,a+1,a+5,a+6]))}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));G.setIndex(ix);G.computeVertexNormals();return G}
 const lija=new T.Mesh(cara(1,.014,false),new T.MeshStandardMaterial({color:OPC.col[L.lija],roughness:.96})),aba=new T.Mesh(cara(1,0,true),new T.MeshStandardMaterial({map:tx,roughness:.35}))
 const cp=[],ci=[];for(let i=0;i<=n;i++){const [z,y,w]=arr(-1+2*i/n);cp.push(-w,y+.008,z,-w,y+.022,z,w,y+.008,z,w,y+.022,z)}for(let i=0;i<n;i++){const a=i*4;ci.push(a,a+4,a+1,a+1,a+4,a+5,a+2,a+3,a+6,a+3,a+7,a+6)}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cp,3));cg.setIndex(ci);cg.computeVertexNormals();const can=new T.Mesh(cg,new T.MeshStandardMaterial({color:'#c98f55',roughness:.6,side:T.DoubleSide}))
 g.add(lija,aba,can);const met=new T.MeshStandardMaterial({color:'#c9ced2',metalness:.85,roughness:.28}),rm=new T.MeshStandardMaterial({color:OPC.col[L.ruedas],roughness:.4}),rr=new T.MeshStandardMaterial({color:'#8d9398',metalness:.7,roughness:.3});g.ruedas=[]
 for(const z of [-.215,.215]){const e=new T.Mesh(new T.CylinderGeometry(.009,.009,.21,8).rotateZ(PI/2),met);e.position.set(0,.034,z);const b=new T.Mesh(new T.BoxGeometry(.055,.05,.07),met);b.position.set(0,.07,z);const h=new T.Mesh(new T.BoxGeometry(.13,.026,.03),met);h.position.set(0,.042,z);g.add(e,b,h);for(const x of [-.092,.092]){const r=new T.Mesh(new T.CylinderGeometry(.034,.034,.038,18).rotateZ(PI/2),rm),d=new T.Mesh(new T.CylinderGeometry(.016,.016,.041,6).rotateZ(PI/2),rr);r.position.set(x,.034,z);r.add(d);g.add(r);g.ruedas.push(r)}}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});const f=new T.Group();f.add(g);g.position.y=-.09;f.position.y=.09;f.t=g;return f}

const POSE={c:.2,yaw:-1.35,lx:0,lz:0,adel:.18,gira:.25,sube:0,hx:.03,hz:0,fx0:0,fy0:0,fz0:.21,fa0:-1.05,fx1:0,fy1:0,fz1:-.2,fa1:-1.45,fp1:0,fp0:0,ax0:-.22,ay0:-.32,az0:.4,ax1:-.05,ay1:-.3,az1:-.42,mira:0}
export class Skater{
 constructor(R,L){const gl=R.gente[L.quien];ponCorona(R.corona,R.merch);this.R=R;const o=this.o=clone(gl.scene);this.G=new T.Group();this.cuerpo=new T.Group();this.tabla=tabla(R,L);this.G.add(this.cuerpo,this.tabla);this.cuerpo.add(o);o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.material=m.material.clone();m.material.roughness=.74;viste(m.material,L,R.mas[L.quien],R.medias[GENTE[L.quien].f],R.est);this.mt=m.material;m.material.envMapIntensity=1.7}});const H=this.H={};o.traverse(b=>{if(b.isBone)H[b.name]=b});o.position.set(0,0,0);o.rotation.set(0,0,0);const p=o.parent;o.parent=null;o.updateMatrixWorld(true);this.rep={};this.wq={};this.wp={};for(const n in H){this.rep[n]=[H[n].position.clone(),H[n].quaternion.clone()];this.wq[n]=H[n].getWorldQuaternion(Q());this.wp[n]=H[n].getWorldPosition(V())}this.md=medidas(o,H);this.acc=[];o.parent=p;this.rol=!!GENTE[L.quien].rol;this.tabla.visible=!this.rol;this.ropa(L)
  this.alt=this.wp.Hips.y;this.tob=(this.wp.Foot_L.y+this.wp.Foot_R.y)/2;this.P={...POSE};this.v={};this.res=0;this.rv=0;this.t=0;this.lado=1}
 // Cambia la ropa sin volver a cargar al personaje.
 ropa(L){const o=this.o,H=this.H,p=o.parent;o.parent=null;o.rotation.set(0,0,0);o.position.set(0,0,0);for(const n in H){H[n].position.copy(this.rep[n][0]);H[n].quaternion.copy(this.rep[n][1])}for(const g of this.acc)g.removeFromParent();o.updateMatrixWorld(true);const a=accesorios(L,this.md,H);this.acc=a.out;if(this.rol){const q=patines(L,H);this.rp=q.ruedas;this.acc.push(...q.out)}pinta(this.mt,L,this.md.cu.y-.035);this.mt.userData.u.uG.value.copy(a.gorro);o.parent=p;const v=this.G.children.includes(this.tabla);if(v&&this.lt!==L.tabla+'_'+L.ruedas+'_'+L.lija){const n=tabla(this.R,L);n.position.copy(this.tabla.position);n.rotation.copy(this.tabla.rotation);this.G.remove(this.tabla);n.visible=!this.rol;this.tabla=n;this.G.add(n)}this.lt=L.tabla+'_'+L.ruedas+'_'+L.lija}
 gira(b,q){const w=b.getWorldQuaternion(Q()).premultiply(q),p=b.parent.getWorldQuaternion(Q()).invert();b.quaternion.copy(p.multiply(w));b.updateMatrixWorld(true)}
 pon(b,w){b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(w));b.updateMatrixWorld(true)}
 dos(a,b,c,t,polo){const w=x=>x.getWorldPosition(V()),A=w(a),B=w(b),D0=w(c),l1=A.distanceTo(B),l2=B.distanceTo(D0),D=t.clone().sub(A),d=min(max(D.length(),abs(l1-l2)+.02),(l1+l2)*.998),x=(l1*l1-l2*l2+d*d)/(2*d),h=sqrt(max(0,l1*l1-x*x)),n=D.normalize(),p=polo.clone().addScaledVector(n,-polo.dot(n)).normalize(),R=V().addScaledVector(n,x).addScaledVector(p,h);this.gira(a,Q().setFromUnitVectors(w(b).sub(A).normalize(),R.normalize()));const B2=w(b);this.gira(b,Q().setFromUnitVectors(w(c).sub(B2).normalize(),A.addScaledVector(n,d).sub(B2).normalize()))}
 golpe(k){this.rv+=k}
 // e: estado que manda el juego. Devuelve la pose objetivo.
 // En patines va de frente, con un pie por lado: remada alterna, giros con el cuerpo y rieles atravesado.
 rodando(e){const P={...POSE},t=this.t,s=sin(t*2.1),s2=sin(t*3.3+1);Object.assign(P,{c:.26+min(.16,e.v*.016),yaw:0,gira:0,adel:.30+min(.16,e.v*.016),hx:0,hz:-.02,fx0:.115,fz0:.07,fa0:.05,fx1:-.115,fz1:-.05,fa1:-.05,ax0:.33,ay0:-.44+s*.02,az0:.14,ax1:-.33,ay1:-.44+s2*.02,az1:.10})
  if(e.modo==='menu')return Object.assign(P,{c:.10,adel:.04,fx0:.15,fx1:-.15,fz0:.05,fz1:-.03,fa0:.22,fa1:-.22,ax0:.27,ay0:-.60,az0:.05,ax1:-.27,ay1:-.60,az1:.05})
  P.lx=e.curva*.34;P.hx=-e.curva*.09;P.fz0+=e.curva*.10;P.fz1-=e.curva*.10;P.ax0+=.05*e.curva;P.gira-=e.curva*.2
  if(e.modo==='suelo'){
   if(e.empuja>0){const p=1-e.empuja,der=p<.5,q=der?p*2:p*2-1,k=sin(PI*q),al=q>.55?.13*sin(PI*(q-.55)/.45):0,m=der?-1:1;P.c=.36+.10*k;P.adel=.55;P.hx-=m*.07*k;P.lx+=m*.10*k*-1;const x=m*(.115+.30*k),z=-.05-.27*k;if(der){P.fx1=x;P.fz1=z;P.fa1=-.05-.75*k;P.fy1=al;P.fp1=.25*k}else{P.fx0=x;P.fz0=z;P.fa0=.05+.75*k;P.fy0=al;P.fp0=.25*k}P.gira=m*.35*k;P.az0=.10-m*.42*k;P.az1=.10+m*.42*k;P.ay0+=.10*k;P.ay1+=.10*k;P.ax0-=m<0?.12*k:0;P.ax1+=m>0?.12*k:0}
   if(e.carga>0){P.c=.36+e.carga*.55;P.adel=.55;P.az0=-.28;P.az1=-.28;P.ay0=P.ay1=-.40;P.ax0=.30;P.ax1=-.30}
   if(e.manual){P.c=.44;P.adel=.22;P.hz=-.10;P.fx0=.05;P.fx1=-.05;P.fz0=.27;P.fz1=-.25;P.ax0=.56;P.ay0=-.04+s2*.08;P.ax1=-.56;P.ay1=-.04-s*.08}
   if(e.freno){P.c=.42;P.hz=-.08;P.adel=.18;P.fz0=.16;P.fx0=.06;P.fz1=-.24;P.fx1=-.05;P.fa1=-1.35;P.ax0=.45;P.ay0=-.2;P.ax1=-.45;P.ay1=-.2}}
  if(e.modo==='aire'){const cae=max(0,min(1,(-e.vy-1)/4));P.c=.82-.40*cae;P.adel=.50;P.fx0=.10;P.fx1=-.10;P.fz0=.05;P.fz1=-.02;P.ax0=.50;P.ay0=.02;P.ax1=-.50;P.ay1=.10+s*.03;P.az0=.16;P.az1=.02
   if(e.flip>0&&e.flip<1){const h=sin(PI*e.flip);P.c=.80+.22*h;P.adel=.5+.35*h;P.sube=.05*h;P.ax0=.50-.26*h;P.ax1=-.50+.26*h;P.ay0=.02-.42*h;P.ay1=.05-.45*h;P.az0=P.az1=.10+.22*h}
   if(e.grab){P.c=1;P.adel=.72;P.mano=e.grab;P.sube=.03;P.fx0=.08;P.fx1=-.08;if(e.grab===2){P.ax1=-.55;P.ay1=.5}else{P.ax0=.55;P.ay0=.5}if(e.grab===1){P.lx=-.12;P.fx1=-.12}if(e.grab===3){P.fz0=.36;P.fz1=.36;P.fy0=P.fy1=.16;P.hz=-.12;P.ax1=-.55;P.ay1=.45}if(e.grab===4){P.fz1=-.30;P.fy1=.12;P.fz0=.18;P.lz=-.1}}}
  if(e.modo==='grind'){Object.assign(P,{c:.60,adel:.36,yaw:-1.45,gira:.45,fx0:0,fz0:.21,fa0:-1.57,fx1:0,fz1:-.21,fa1:-1.57,ax0:-.05,ay0:.04+s2*.12,az0:.60,ax1:-.02,ay1:.08-s*.12,az1:-.60,lx:s*.05,hx:.02});if(e.gt===1){P.fa1=-.12;P.fz1=-.23;P.c=.68}if(e.gt===2){P.c=.74;P.fy1=.26;P.fx1=.05;P.fz1=.02;P.hz=.09;P.fz0=.10}if(e.gt===3){P.c=.74;P.fy0=.24;P.fx0=-.06;P.fz0=.05;P.hz=-.09;P.fz1=-.08}}
  if(e.modo==='caida'){const q=t*13;P.c=.55;P.sube=.35;P.fz0=.3*sin(q);P.fz1=-.3*sin(q);P.fy0=.15*sin(q);P.fy1=.15*cos(q*1.1);P.ax0=.5;P.ax1=-.5;P.ay0=.35*sin(q*1.2);P.ay1=.35*cos(q);P.adel=.4*sin(q*.6)}
  return P}
 objetivo(e){const P={...POSE},t=this.t,s=sin(t*2.1),s2=sin(t*3.3+1)
  if(e.modo==='foto'){Object.assign(P,e.pose);return P}
  if(e.modo==='menu'){Object.assign(P,{c:.12,ay0:-.5,az0:.2,ay1:-.5,az1:-.24});return P}
  P.az0+=s*.03;P.ay1+=s2*.03;P.lx=e.curva*.3;P.hx-=e.curva*.07;P.ay0+=e.curva*.12;P.ay1-=e.curva*.12;P.c+=min(.24,e.v*.021);P.adel+=min(.12,e.v*.01)
  if(e.modo==='suelo'){
   if(e.empuja>0){const p=1-e.empuja,k=sin(PI*min(1,p*1.02));P.yaw=-.55;P.fa0=-.25;P.fz0=.16;P.adel=.42;P.c=.32+.12*k;P.hz=.12;P.hx=-.03;P.gira=.1
    // El pie de atrás baja, barre el piso y vuelve.
    const q=p<.25?p/.25:p<.7?1:1-(p-.7)/.3,b=p<.25?.4:p<.7?.4-(p-.25)/.45*1.2:-.8+(p-.7)/.3*.6;P.fx1=-.31*q;P.fz1=p<.25?-.2+.6*q:b;P.fy1=-CUBIERTA*(p>.2&&p<.7?1:0)+(p>=.7?.14*sin(PI*(p-.7)/.3):0);P.fa1=-.15;P.fp1=p>.55&&p<.9?.6:0;const u=sin(p*2*PI);P.az0=.18-u*.42;P.ay0=-.42;P.ax0=.18;P.az1=-.05+u*.42;P.ay1=-.42;P.ax1=-.24}
   if(e.carga>0){P.c=.35+e.carga*.52;P.fz1=-.33;P.fz0=.12;P.adel=.45;P.ay0=-.5;P.ay1=-.44;P.az1=-.3}
   if(e.manual){P.c=.42;P.hz=-.16;P.adel=.05;P.az0=.62;P.ay0=-.02+s2*.1;P.az1=-.6;P.ay1=-.04-s*.1;P.lz=-.12;P.fz1=-.31;P.fz0=.23}
   if(e.freno){P.hz=-.12;P.c=.4;P.adel=.05;P.fz1=-.33}}
  if(e.modo==='aire'){const k=min(1,e.aire*5),cae=max(0,min(1,(-e.vy-1)/4));P.c=.86-.42*cae;P.adel=.46;P.gira=.5*k;P.fz1=-.3;P.fz0=.25;P.az0=.6;P.ay0=.08+.3*k;P.az1=-.62;P.ay1=.26*k+s*.03;P.ax0=-.2;P.ax1=.16;P.lx=.06*k
   if(e.flip>0&&e.flip<1){const h=sin(PI*min(1,e.flip*1.05));P.sube=.2*h;P.c=.84;P.fx0=.14*h;P.fz0=.3;P.fx1=-.09*h;P.fz1=-.32;P.fp1=.35*h;P.ay0=.34;P.ay1=.36;P.gira=.55}
   if(e.grab){P.c=.98;P.adel=.62;P.mano=e.grab;P.sube=.02;if(e.grab===1||e.grab===4){P.ay0=.5;P.az0=.45;P.ax0=.1}else{P.ay1=.5;P.az1=-.5;P.ax1=.1}if(e.grab===3)P.lz=.18;if(e.grab===4)P.lz=-.18}
   if(e.mortal>0){P.c=.95;P.adel=.5;P.sube=0}}
  if(e.modo==='grind'){P.c=.58;P.adel=.4;P.gira=.42;P.az0=.62;P.ay0=.14+s2*.13;P.az1=-.64;P.ay1=.12-s*.13;P.lx=s*.05;P.ax0=-.1;if(e.riff){P.lx=.08*sin(t*9);P.c=.52+.05*sin(t*18)}if(e.gt===1){P.yaw=-1.15;P.gira=0;P.c=.55}if(e.gt===2){P.hz=.12;P.lz=.1}if(e.gt===3){P.hz=-.14;P.lz=-.1}}
  if(e.modo==='caida'){const q=t*13;P.c=.55;P.sube=.35;P.fz0=.35+.15*sin(q);P.fz1=-.35+.15*cos(q);P.fy0=.15*sin(q);P.fy1=.15*cos(q*1.1);P.ay0=.35*sin(q*1.2);P.ay1=.35*cos(q);P.az0=.6;P.az1=-.6;P.adel=.4*sin(q*.6)}
  return P}
 anima(dt,e){this.t+=dt;const P=this.P,O=this.rol&&e.modo!=='foto'?this.rodando(e):this.objetivo(e),r=e.modo==='suelo'&&e.empuja>0?26:e.modo==='aire'?17:12;for(const k in POSE)P[k]+=(O[k]-P[k])*min(1,dt*r)
  this.rv+=(-this.res*210-this.rv*17)*dt;this.res+=this.rv*dt;this.res=max(-.25,min(.55,this.res));const c=max(0,min(1.05,P.c+this.res)),H=this.H,o=this.o,pa=o.parent;o.parent=null;const m=e.espejo?-1:1
  for(const n in H){H[n].position.copy(this.rep[n][0]);H[n].quaternion.copy(this.rep[n][1])}
  const yaw=P.yaw;o.rotation.set(0,yaw,0);o.position.set(0,0,0);o.updateMatrixWorld(true)
  const lat=V(cos(yaw),0,-sin(yaw)),pecho=V(sin(yaw),0,cos(yaw)),hy=CUBIERTA+P.sube*.55+this.alt-this.tob*0-c*.43-.02
  const cad=V(P.hx-pecho.x*c*.13,hy,P.hz-pecho.z*c*.13);H.Hips.position.copy(H.Hips.parent.worldToLocal(cad));H.Hips.updateMatrixWorld(true)
  const inc=Q().setFromAxisAngle(EZ,-P.lx).multiply(Q().setFromAxisAngle(EX,P.lz));this.gira(H.Hips,inc.clone().multiply(Q().setFromAxisAngle(lat,c*.42+P.adel*.35)));this.gira(H.Spine,Q().setFromAxisAngle(lat,P.adel*.5+c*.16).multiply(Q().setFromAxisAngle(EY,P.gira*.5)));this.gira(H.Chest,Q().setFromAxisAngle(lat,P.adel*.3).multiply(Q().setFromAxisAngle(EY,P.gira*.6)))
  const base=CUBIERTA+this.tob+P.sube;for(const [s,x,y,z,a,p] of [['L',P.fx0,P.fy0,P.fz0,P.fa0,P.fp0],['R',P.fx1,P.fy1,P.fz1,P.fa1,P.fp1]]){const f=V(sin(a),0,cos(a)),nar=e.nariz*(e.modo==='caida'||this.rol&&e.modo==='grind'?0:1),alza=z*sin(nar)*(s==='R'&&e.empuja>0?0:1),t=V(x-f.x*.05,base+y+alza,z*cos(nar)-f.z*.05);this.dos(H['UpperLeg_'+s],H['LowerLeg_'+s],H['Foot_'+s],t,f.clone().multiplyScalar(1).add(this.rol?V(s==='L'?.22:-.22,.12,.35):V(0,.12,s==='L'?.28:-.22)));const q=Q().setFromAxisAngle(EX,-nar*(s==='R'&&e.empuja>0?0:1)).multiply(Q().setFromAxisAngle(EY,a)).multiply(Q().setFromAxisAngle(EX,p)).multiply(this.wq['Foot_'+s]);this.pon(H['Foot_'+s],q)}
  const hom=H.Chest.getWorldPosition(V());hom.y+=.16;const M=e.modo==='aire'&&e.grab;this.rk=(this.rk||0)+((e.riff?1:0)-(this.rk||0))*min(1,dt*14);if(!!e.riff!==!!this.gf){this.gf=!!e.riff;for(const g of this.acc)for(const q of g.children){if(q.name==='atras')q.visible=!this.gf;if(q.name==='frente')q.visible=this.gf}}for(const [s,x,y,z,k] of [['L',P.ax0,P.ay0,P.az0,1],['R',P.ax1,P.ay1,P.az1,-1]]){let t=V(hom.x+x,hom.y+y,hom.z+z);if(this.rk>.01){const w=this.wp.Chest,b=s==='L'?V(.23+.035*sin(this.t*5),1.175+.02*sin(this.t*5),.205):V(-.075,1.03+.055*sin(this.t*26),.225);t.lerp(H.Chest.localToWorld(b.sub(w).applyQuaternion(this.wq.Chest.clone().invert())),this.rk)}const mia=M&&((s==='L')===(M===2||M===3&&!this.rol));if(M&&mia){this.mk=min(1,(this.mk||0)+dt*9);const b=this.rol?(M===1?V(-.17,CUBIERTA+.05,0):M===2?V(.17,CUBIERTA+.05,.04):M===3?V(-.10,CUBIERTA+.26,.44):V(-.10,CUBIERTA+.22,-.30)):M===1?V(-.13,CUBIERTA+.0,-.02):M===2?V(.13,CUBIERTA,.02):M===3?V(-.02,CUBIERTA+.03,.4):V(0,CUBIERTA+.03,-.4);t.lerp(b,this.mk)}this.dos(H['UpperArm_'+s],H['LowerArm_'+s],H['Hand_'+s],t,this.rol&&e.modo!=='grind'?V(s==='L'?.45:-.45,-.45,-.7):V(.35*(s==='L'?.4:1),-.75,-.25*k))}if(!M)this.mk=0
  // La cabeza mira a donde va.
  const cw=H.Chest.getWorldQuaternion(Q()).multiply(this.rep.Head[1]),fr=Q().setFromAxisAngle(EY,(e.fakie?-PI*.62:0)+yaw*.12-e.curva*.35).multiply(Q().setFromAxisAngle(EX,.06)).multiply(this.wq.Head);this.pon(H.Head,cw.slerp(fr,.86));o.parent=pa
  const t=this.tabla;t.rotation.order='YXZ';t.rotation.set(-e.nariz+(e.fx||0),e.ty||0,(e.tz||0)+(e.modo==='suelo'?-P.lx*.35:0));t.position.y=.09+(e.sube||0);for(const w of t.t.ruedas)w.rotation.x+=e.v*dt/.034*.4;if(this.rp)for(const w of this.rp)w.rotation.x+=e.modo==='grind'?0:e.v*dt/.04*.4}
}
