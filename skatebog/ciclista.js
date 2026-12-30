// Ciclistas de la ciclovía: bicicleta modelada a mano y pedaleo por cinemática inversa.
import {T,C} from './mundo.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Skater} from './skater.js'
const {PI,sin,cos}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),EX=V(1,0,0)
const RR=.335,EJ=.53
let g0=null
function geos(){if(g0)return g0;const tu=(a,b,r=.018)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),7);g.applyQuaternion(Q().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g}
 const pe=[0,.28,-.04],si=[0,.86,-.2],ca=[0,.84,.33],cb=[0,.7,.37],ru=[0,RR,EJ+.02],at=[0,RR,-EJ+.06]
 const cua=mergeGeometries([tu(pe,si),tu(pe,cb,.021),tu(si,ca),tu(ca,cb,.024),...[-.05,.05].flatMap(x=>[tu([x,...cb.slice(1)],[x,ru[1],ru[2]],.014),tu([x,...pe.slice(1)],[x,at[1],at[2]],.011),tu([x,.8,-.19],[x,at[1],at[2]],.01)])])
 const neg=mergeGeometries([new T.BoxGeometry(.15,.05,.27).translate(0,.93,-.22),tu(ca,[0,1.0,.31],.014),tu([-.27,1.02,.33],[.27,1.02,.33],.013),tu([0,.86,-.2],[0,.92,-.21],.014),new T.CylinderGeometry(.09,.09,.012,20).rotateZ(PI/2).translate(.045,.28,-.04)])
 const ll=new T.TorusGeometry(RR-.018,.018,7,28).rotateY(PI/2),ra=mergeGeometries([...Array.from({length:9},(_,i)=>{const a=i*PI/9;return new T.CylinderGeometry(.0025,.0025,RR*1.9,3).rotateX(a)}),new T.CylinderGeometry(.025,.025,.09,8).rotateZ(PI/2)])
 return g0={cua,neg,ll,ra}}
export class Ciclista{
 constructor(gl,color,tinte){const G=geos();this.G=new T.Group();const m=new T.MeshStandardMaterial({color,roughness:.3,metalness:.35}),n=new T.MeshStandardMaterial({color:'#17181a',roughness:.6}),r=new T.MeshStandardMaterial({color:'#b9bec2',roughness:.35,metalness:.7}),a=new T.Mesh(G.cua,m),b=new T.Mesh(G.neg,n);a.castShadow=b.castShadow=true;this.G.add(a,b);this.ru=[EJ+.02,-EJ+.06].map(z=>{const g=new T.Group();g.position.set(0,RR,z);const l=new T.Mesh(G.ll,n);l.castShadow=true;g.add(l,new T.Mesh(G.ra,r));this.G.add(g);return g})
  this.bi=new T.Group();const br=new T.BoxGeometry(.02,.17,.025).translate(0,-.085,0),pd=new T.BoxGeometry(.09,.02,.07).translate(0,-.17,0);for(const s of [-1,1]){const g=new T.Group(),q=new T.Mesh(br,r),p=new T.Mesh(pd,n);g.position.x=s*.07;p.position.x=s*.05;g.rotation.x=s>0?0:PI;g.add(q,p);this.bi.add(g)}this.bi.position.set(0,.28,-.04);this.G.add(this.bi)
  const o=this.o=clone(gl.scene);o.traverse(k=>{if(k.isMesh){k.castShadow=k.receiveShadow=true;k.frustumCulled=false;k.material=k.material.clone();k.material.roughness=.76;k.material.envMapIntensity=1.2;if(tinte)k.material.color.set(tinte)}});const H=this.H={};o.traverse(k=>{if(k.isBone)H[k.name]=k});o.position.set(0,0,0);o.rotation.set(0,0,0);o.updateMatrixWorld(true);this.rep={};this.wq={};for(const n in H){this.rep[n]=[H[n].position.clone(),H[n].quaternion.clone()];this.wq[n]=H[n].getWorldQuaternion(Q())}
  const y=H.Head.getWorldPosition(V()).y;const c=new T.Mesh(new T.SphereGeometry(.128,16,10,0,PI*2,0,PI*.55),new T.MeshStandardMaterial({color:C(color).offsetHSL(.5,0,.1),roughness:.35}));c.scale.set(.92,.95,1.2);this.cas=c;H.Head.attach(c);c.position.copy(H.Head.worldToLocal(V(0,y+.115,.02)));this.G.add(o);this.f=Math.random()*6}
 anda(v,dt){this.f+=v*dt/RR*.42;for(const g of this.ru)g.rotation.x+=v*dt/RR;this.bi.rotation.x=this.f;const o=this.o,H=this.H,pa=o.parent;o.parent=null;for(const n in this.rep){H[n].position.copy(this.rep[n][0]);H[n].quaternion.copy(this.rep[n][1])}o.position.set(0,0,0);o.rotation.set(0,0,0);o.updateMatrixWorld(true)
  H.Hips.position.copy(H.Hips.parent.worldToLocal(V(sin(this.f)*.012,1.0,-.24)));H.Hips.updateMatrixWorld(true);this.gira(H.Hips,Q().setFromAxisAngle(EX,.42));this.gira(H.Spine,Q().setFromAxisAngle(EX,.2));this.gira(H.Chest,Q().setFromAxisAngle(EX,.12))
  for(const [s,x,k] of [['L',.12,0],['R',-.12,PI]]){const a=this.f+k,t=V(x,.28-cos(a)*.17+.09,-.04-sin(a)*.17-.06);this.dos(H['UpperLeg_'+s],H['LowerLeg_'+s],H['Foot_'+s],t,V(x*.5,.35,1));this.pon(H['Foot_'+s],Q().setFromAxisAngle(EX,.18+sin(a)*.15).multiply(this.wq['Foot_'+s]))}
  for(const [s,x] of [['L',.22],['R',-.22]])this.dos(H['UpperArm_'+s],H['LowerArm_'+s],H['Hand_'+s],V(x,1.07,.29),V(x*1.6,-.9,-.3))
  this.pon(H.Head,Q().setFromAxisAngle(EX,.12).multiply(this.wq.Head));o.parent=pa}
}
for(const k of ['gira','pon','dos'])Ciclista.prototype[k]=Skater.prototype[k]
