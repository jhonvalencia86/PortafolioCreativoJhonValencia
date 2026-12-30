// Grafiti de Chrome Lovers en todos los escenarios: mural de frente a la salida y logo pintado en el piso.
import {T} from './mundo.js'
import {dentro} from './bowl.js'
const {sin,cos,hypot}=Math
export function graf(W0,NV,R,Pq,Si,cl,parque,pilas=[]){const G=W0.grupo,luz=cl.noche?.32:.05,mat=(t,k)=>new T.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:luz*k,transparent:true,roughness:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})
 const muro=(x,y,z,g,w)=>{const o=new T.Mesh(new T.PlaneGeometry(w,w*704/1536),mat(R.grafm,1));o.position.set(x,y,z);o.rotation.y=g;o.renderOrder=3;o.receiveShadow=true;o.name='graf';G.add(o)}
 const piso=(x,z,g,w,y)=>{const o=new T.Mesh(new T.PlaneGeometry(w,w*900/1024).rotateX(-Math.PI/2),mat(R.grafp,.6));o.position.set(x,y+.008,z);o.rotation.y=g;o.renderOrder=4;o.receiveShadow=true;o.name='graf';G.add(o)}
 if(!parque){const pm=new T.MeshStandardMaterial({color:'#8d8a86',roughness:.95});G.updateMatrixWorld(true);const ry=new T.Raycaster();
  // Que se vea desde la calle: ni edificios ni pórticos de por medio.
  const ve=(x,z,s)=>[-2.3,0,2.3].every(k=>[1,2.5].every(y=>{const o=new T.Vector3(s*8.5,1.6,z+13),d=new T.Vector3(x+cos(-s*.62)*k,y,z-sin(-s*.62)*k).sub(o),L=d.length();ry.set(o,d.normalize());ry.far=L+.4;return !ry.intersectObject(G,true).some(h=>h.object.name!=='graf'&&!h.object.material?.transparent)}))
  const libre=(s,za,zb)=>{for(let z=za;z>zb;z-=3)for(const x of [16.6,15.6])if(!W0.choque(s*x,z,2.7)[2]&&ve(s*x,z,s))return [s*x,z];return null};for(const [s,za,zb] of [[1,238,60],[-1,-10,-200]]){const q=libre(s,za,zb);if(!q)continue;const [x,z]=q,a=-s*.62,b=new T.Mesh(new T.BoxGeometry(5,2.7,.16),pm),y=Pq.alto(x,z);b.position.set(x,y+1.42,z);b.rotation.y=a;b.castShadow=b.receiveShadow=true;G.add(b);muro(x+sin(a)*.09,y+1.42,z+cos(a)*.09,a,4.9);W0.muro([x-cos(a)*2.5,z+sin(a)*2.5],[x+cos(a)*2.5,z-sin(a)*2.5])}piso(10,247,0,4.8,Pq.alto(10,247)+.012);return}
 // Mural propio del Tercer Milenio; se carga solo ahí.
 if(Si.mi){const [x,y,z,g,w]=Si.mi,t=new T.TextureLoader().load('mural.webp',()=>{o.visible=true});t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const o=new T.Mesh(new T.PlaneGeometry(w,w*704/2048),new T.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.1,roughness:.85}));o.position.set(x,y,z);o.rotation.y=g;o.receiveShadow=true;o.name='graf';o.visible=false;G.add(o)}
 const c=Si.cl;if(c)muro(c[0],c[1],c[2],c[3],c[4])
 // Piso: el sitio plano y despejado que quede más a la vista delante de la salida.
 const [x0,z0,yw]=NV.salida,f=[-sin(yw),-cos(yw)],l=[cos(yw),-sin(yw)];let b=null,m=1e9
 for(const W of [5,3.8,2.8]){for(let d=4;d<46;d+=1)for(let u=-16;u<=16;u+=1){const x=x0+f[0]*d+l[0]*u,z=z0+f[1]*d+l[1]*u,r=W*.62;let ok=true;for(let i=-3;i<=3&&ok;i++)for(let j=-3;j<=3&&ok;j++){const X=x+i*r/3,Z=z+j*r/3;if(!dentro(Pq.con0,X,Z)||Math.abs(Pq.alto(X,Z)-.015)>.004)ok=false}if(!ok||(NV.pinta||NV.evita||[]).some(p=>hypot(p[0]-x,p[1]-z)<r+p[2]))continue;const k=Math.abs(d-9)+Math.abs(u)*1.3;if(k<m){m=k;b=[x,z,W]}}if(b)break}
 if(b)piso(b[0],b[1],yw,b[2],.015);NV.graf=b}
