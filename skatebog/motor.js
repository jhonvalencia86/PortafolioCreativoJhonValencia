// Motor de imagen: sombras con penumbra real, sombreado ambiental, atmósfera con rayos de sol, desenfoque de movimiento por cámara y revelado fotográfico.
import * as T from 'three'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const RU='float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n'
// Penumbra que crece con la distancia entre el objeto y su sombra.
export function sombras(ancho,fondo,n){const c=T.ShaderChunk.shadowmap_pars_fragment,a='float getShadow( sampler2D shadowMap, vec2 shadowMapSize,',k=c.indexOf(a),b='if ( frustumTest ) {',j=c.indexOf(b,k)
 const f=`vec2 vog(int i,float n,float a){float r=sqrt((float(i)+.5)/n),t=float(i)*2.39996+a;return vec2(cos(t),sin(t))*r;}
 float suave(sampler2D m,vec2 tam,vec3 c){float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 dx=dFdx(c),dy=dFdy(c);float de=dx.x*dy.y-dx.y*dy.x;vec2 g=abs(de)<1e-12?vec2(0.):vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/de;g=clamp(g,vec2(-${(2*ancho/fondo).toFixed(4)}),vec2(${(2*ancho/fondo).toFixed(4)}));
  float s=0.,q=0.;for(int i=0;i<${n>10?10:6};i++){vec2 o=i==0?vec2(0.):vog(i,${n>10?10:6}.,a)*${(.42/ancho).toFixed(5)};float d=unpackRGBAToDepth(texture2D(m,c.xy+o));if(d<c.z+dot(o,g)-.0002){s+=d;q++;}}if(q<.5){float r=0.;for(int i=0;i<4;i++){vec2 o=vog(i,4.,a)*1.2/tam.x;r+=step(c.z+dot(o,g)-.0001,unpackRGBAToDepth(texture2D(m,c.xy+o)));}return r*.25;}
  float pe=clamp((c.z-s/q)*${fondo.toFixed(1)}*.018,.006,.3)/${ancho.toFixed(1)};pe=max(pe,1.35/tam.x);float r=0.;for(int i=0;i<${n};i++){vec2 o=vog(i,${n}.,a)*pe;r+=step(c.z+dot(o,g)-pe*${(.12*ancho/fondo).toFixed(4)},unpackRGBAToDepth(texture2D(m,c.xy+o)));}
  vec2 e=abs(c.xy-.5);return mix(1.,r/${n}.,smoothstep(.5,.45,max(e.x,e.y)));}
 `;T.ShaderChunk.shadowmap_pars_fragment=c.slice(0,k)+f+c.slice(k,j)+b+' return mix(1.,suave(shadowMap,shadowMapSize,shadowCoord.xyz),shadowIntensity);'+c.slice(j+b.length)}
// Charcos: óvalos con borde irregular. Devuelve >.24 donde hay agua y una franja húmeda alrededor.
export const CHARCO=`uniform vec4 ch[12];
 float hz(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float rz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}
 float charco(vec2 p){float m=-9.;for(int i=0;i<12;i++){vec4 c=ch[i];if(c.z<=0.)break;m=max(m,1.-length((p-c.xy)/c.zw));}if(m<-.6)return -1.;return m+(rz(p*.8+3.)*.6+rz(p*2.1+5.)*.3+rz(p*6.3)*.1-.5)*1.15;}
`
export const charcos=l=>Array.from({length:12},(_,i)=>new T.Vector4(...(l?.[i]||[0,0,0,0])))
const POS='uniform sampler2D tZ;uniform mat4 iP;vec3 vp(vec2 u){float z=texture2D(tZ,u).x;vec4 p=iP*vec4(vec3(u,z)*2.-1.,1.);return p.xyz/p.w;}\n'
export class Motor{
 constructor(R3,E,cam,alta){this.R=R3;this.E=E;this.cam=cam;this.alta=alta;this.pr=1;this.ao={enabled:true};this.q=new FullScreenQuad(null);const h=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o})
  this.a=h({samples:4,depthBuffer:true,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)});this.b=h();this.o1=new T.WebGLRenderTarget(4,4,{depthBuffer:false});this.o2=this.o1.clone();this.pv=new T.Matrix4();this.vpm=new T.Matrix4();this.dt=1/60;this.pj=new T.Vector3();this.sol=new T.Vector3(0,1,0);this.primero=2
  const m=(f,un)=>new T.ShaderMaterial({uniforms:un,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,blending:T.NoBlending}),V=v=>({value:v}),z=this.a.depthTexture,iP=V(cam.projectionMatrixInverse)
  // Oclusión: cuánto cielo tapa lo que hay alrededor de cada punto.
  this.mA=m(RU+POS+`varying vec2 u;uniform vec2 px;uniform mat4 P;vec3 vq(vec2 a){return vp((floor(a/px+.25)+.5)*px);}
   void main(){vec3 p=vq(u);float d=-p.z;if(d>150.){gl_FragColor=vec4(1.);return;}vec3 r=vq(u+vec2(px.x,0.)),l=vq(u-vec2(px.x,0.)),t=vq(u+vec2(0.,px.y)),b=vq(u-vec2(0.,px.y));vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));
   vec2 c4=mod(floor(gl_FragCoord.xy),4.);float a=(mod(c4.x*5.+c4.y*7.+floor(c4.y*.5)*3.,16.)+.5)/16.*6.2832,s=0.,R=1.15,k=min(R*P[1][1]*.5/d,.22);const int N=${alta?14:8};for(int i=0;i<N;i++){float f=(float(i)+.6)/float(N),g=a+float(i)*2.39996;vec2 o=vec2(cos(g)*P[0][0]/P[1][1],sin(g))*k*f;vec2 uo=u+o;if(uo.x<0.||uo.y<0.||uo.x>1.||uo.y>1.)uo=u-o;vec3 v=vq(uo)-p;float w=dot(v,v);s+=max(0.,dot(v,n)-.03-.002*d)/(w+.02)*max(0.,1.-w/(R*R))*f;}
   float o=clamp(1.-s*2.9/float(N)*R,0.,1.);gl_FragColor=vec4(mix(o,1.,smoothstep(45.,140.,d)));}`,{tZ:V(z),iP,P:V(cam.projectionMatrix),px:V(new T.Vector2())})
  this.mB=m(POS+`varying vec2 u;uniform sampler2D tO;uniform vec2 px;void main(){float z=-vp(u).z,s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=u+vec2(float(i),float(j))*px;float d=-vp(q).z,k=exp(-abs(d-z)*(9./(1.+z*.25)))+.001;s+=texture2D(tO,q).r*k;w+=k;}gl_FragColor=vec4(s/w);}`,{tZ:V(z),iP,tO:V(this.o1.texture),px:V(new T.Vector2())})
  // Aire: neblina con la distancia, resplandor hacia el sol y rayos entre lo que lo tapa. El alfa marca a quien patina.
  this.mC=m(RU+POS+CHARCO+`varying vec2 u;uniform mat4 P;uniform sampler2D tD,tO;uniform mat4 C;uniform vec3 sol,cs,cn,pj,ss;uniform float oc,no,de;
   void main(){vec3 k=texture2D(tD,u).rgb,p=vp(u);float z=texture2D(tZ,u).x,d=length(p);vec3 w=(C*vec4(p,1.)).xyz,v=normalize(mat3(C)*p);float cielo=step(.99999,z);
   if(oc>.5&&cielo<.5){float a=texture2D(tO,u).r;vec3 al=clamp(k*1.1,0.,.85);vec3 q=max(vec3(a),((al*2.0404-.3324)*a+(-al*4.7951+.6417))*a+(al*2.7552+.6903))*a;k*=mix(vec3(1.),q/max(a,.001)*a,.95);}
   // Reflejo de los charcos: sigue el rayo sobre la imagen ya dibujada.
   if(ch[0].z>0.&&abs(w.y-.015)<.05&&d<70.){float ag=smoothstep(.22,.27,charco(w.xz));if(ag>0.){vec3 dir=normalize(p),n=normalize(vec3(0.,1.,0.)*mat3(C)),on=vec3(rz(w.xz*5.)-.5,0.,rz(w.xz*5.+9.)-.5)*.022;n=normalize(n+on*mat3(C));vec3 r=reflect(dir,n);float c=max(dot(n,-dir),0.),F=mix(.13,1.,pow(1.-c,3.2)),t=.10,ok=0.;vec2 q=u;
     if(r.z<.2){float ta=0.;for(int i=0;i<${alta?36:28};i++){vec3 s=p+r*t;if(s.z>-.1)break;vec4 g=P*vec4(s,1.);q=g.xy/g.w*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;float e=-s.z+vp(q).z;if(e>.015&&e<.25+t*.3){float a=ta,b=t;for(int l=0;l<5;l++){float o=(a+b)*.5;s=p+r*o;g=P*vec4(s,1.);vec2 x=g.xy/g.w*.5+.5;if(-s.z+vp(x).z>.01){b=o;q=x;}else a=o;}ok=1.;break;}ta=t;t*=${alta?'1.26':'1.34'};}
      if(r.z<-.02){vec4 g=P*vec4(r*3000.,1.);vec3 lej=texture2D(tD,clamp(g.xy/g.w*.5+.5,.004,.996)).rgb;vec2 b=smoothstep(vec2(0.),vec2(.06),q)*smoothstep(vec2(0.),vec2(.06),1.-q);lej=mix(lej,texture2D(tD,clamp(q,0.,1.)).rgb,ok*b.x*b.y);k=mix(k,min(lej,vec3(3.)),F*ag);}}}}
   float m=max(dot(v,sol),0.),h=exp(-max(w.y-2.,0.)*.018),f=(1.-exp(-d*de*h))*(1.-cielo);vec3 ai=mix(cn,cs,pow(m,5.)*.75);k=mix(k,ai,f*.8);k+=cs*(pow(m,9.)*.07*(1.-exp(-d*.012))*(1.-cielo)+cielo*(pow(m,420.)*6.*no+pow(m,40.)*.32+pow(m,7.)*.10));
   ${alta?`if(ss.z>.02){vec2 e=(ss.xy-u)/18.;float j=ign(gl_FragCoord.xy),s=0.;for(int i=0;i<18;i++){vec2 q=u+e*(float(i)+j);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)s+=step(.99999,texture2D(tZ,q).x);}k+=cs*s/18.*ss.z*pow(m,3.)*.17;}`:''}
   vec2 r=w.xz-pj.xz;float pl=(1.-smoothstep(.75,1.15,length(r)))*step(pj.y-.4,w.y)*step(w.y,pj.y+2.3)*smoothstep(.0,.05,w.y-pj.y);gl_FragColor=vec4(k,1.-pl);}`,{ch:V(charcos()),P:V(cam.projectionMatrix),tZ:V(z),iP,tD:V(this.a.texture),tO:V(this.o2.texture),C:V(cam.matrixWorld),sol:V(this.sol),cs:V(new T.Color()),cn:V(new T.Color()),pj:V(this.pj),ss:V(new T.Vector3()),oc:V(1),no:V(1),de:V(.0012)})
  // Obturador y revelado.
  this.mF=m(RU+POS+`varying vec2 u;uniform sampler2D tD;uniform mat4 C,PV;uniform vec2 px;uniform float t,vel,ex,ob,noc;
   vec3 agx(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;v=clamp((log2(max(v,1e-6))+12.47393)/16.5,0.,1.);vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
    float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.44));l=dot(v,vec3(.2126,.7152,.0722));v=l+1.32*(v-l);v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;return clamp(v,0.,1.);}
   void main(){vec4 c=texture2D(tD,u);vec3 k=c.rgb;float z=texture2D(tZ,u).x;vec4 w=C*iP*vec4(vec3(u,z)*2.-1.,1.);w/=w.w;vec4 q=PV*w;vec2 v=(u-(q.xy/q.w*.5+.5))*ob*c.a;float l=length(v);v*=min(1.,.045/max(l,1e-5));
    if(l>px.x*.8){float j=ign(gl_FragCoord.xy+fract(t)*60.)-.5;vec3 s=k;float n=1.;const int N=${alta?9:5};for(int i=0;i<N;i++){float f=(float(i)+.5+j)/float(N)-.5;vec4 b=texture2D(tD,u+v*f);float g=b.a*.999+.001;s+=b.rgb*g;n+=g;}k=s/n;}
    else{vec3 b=texture2D(tD,u+vec2(px.x,0.)).rgb+texture2D(tD,u-vec2(px.x,0.)).rgb+texture2D(tD,u+vec2(0.,px.y)).rgb+texture2D(tD,u-vec2(0.,px.y)).rgb;vec3 h=k-b*.25;k=max(k+clamp(h,-k*.35,k*.35)*.5,0.);}
    vec2 e=u-.5;float r=dot(e,e);k*=ex*(1.-.5*r);k=agx(k);float y=dot(k,vec3(.2126,.7152,.0722));k*=mix(vec3(.97,.995,1.035),vec3(1.025,1.004,.965),smoothstep(.15,.8,y));k+=(ign(gl_FragCoord.xy+fract(t)*97.)-.5)*.014;gl_FragColor=vec4(k,1.);}`,{tZ:V(z),iP,tD:V(this.b.texture),C:V(cam.matrixWorld),PV:V(this.pv),px:V(new T.Vector2()),t:V(0),vel:V(0),ex:V(1),ob:V(0),noc:V(0)})
  this.uniforms=this.mF.uniforms;this.bloom=alta?new UnrealBloomPass(new T.Vector2(4,4),.2,.6,1):null}
 setPixelRatio(p){this.pr=p}
 setSize(w,h){const W=Math.max(2,Math.round(w*this.pr)),H=Math.max(2,Math.round(h*this.pr)),k=this.alta?.7:.5,w2=Math.ceil(W*k),h2=Math.ceil(H*k);this.a.setSize(W,H);this.b.setSize(W,H);this.o1.setSize(w2,h2);this.o2.setSize(w2,h2);this.bloom?.setSize(W,H);this.mA.uniforms.px.value.set(1/W,1/H);this.mB.uniforms.px.value.set(1/w2,1/h2);this.mF.uniforms.px.value.set(1/W,1/H);this.primero=2}
 // Ajustes de cada escenario.
 clima(cl,dir,agua){const f=this.mC.uniforms;f.ch.value=charcos(agua);this.sol.copy(dir).normalize();f.cs.value.set(cl.sc).multiplyScalar(cl.noche?.0:cl.si*.20);f.cn.value.set(cl.niebla).multiplyScalar(cl.noche?.35:.92);f.no.value=cl.noche?0:1;f.de.value=cl.aire??(cl.noche?.0013:.0006);this.ex=(cl.exp||1)*(cl.rev??(cl.noche?1.7:2.05));if(this.bloom){this.bloom.strength=cl.noche?.42:.13;this.bloom.threshold=cl.noche?.9:1.6;this.bloom.radius=.7}this.primero=2}
 pasa(m,rt){this.q.material=m;this.R.setRenderTarget(rt);this.q.render(this.R)}
 render(){const R=this.R,c=this.cam,ac=R.autoClear;c.updateMatrixWorld();R.autoClear=true;R.setRenderTarget(this.a);R.render(this.E,c);R.autoClear=false;const f=this.mC.uniforms;f.oc.value=this.ao.enabled?1:0;if(this.ao.enabled){this.pasa(this.mA,this.o1);this.pasa(this.mB,this.o2)}
  const s=this.sol.clone().multiplyScalar(1e4).add(c.position).project(c),de=this.sol.clone().transformDirection(c.matrixWorldInverse).z<0;f.ss.value.set(s.x*.5+.5,s.y*.5+.5,de?Math.max(0,1-Math.max(0,Math.max(Math.abs(s.x),Math.abs(s.y))-1)*1.2):0);this.pasa(this.mC,this.b);if(this.bloom)this.bloom.render(R,null,this.b,0,false)
  this.vpm.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);if(this.primero>0){this.primero--;this.pv.copy(this.vpm)}const u=this.mF.uniforms;u.ex.value=this.ex||1;u.ob.value=Math.min(1.6,.85/60/Math.max(this.dt,.004))*Math.min(1,.35+u.vel.value);this.pasa(this.mF,null);this.pv.copy(this.vpm);R.autoClear=ac}
 // Luz rebotada: fotografía el escenario en todas direcciones y la usa como iluminación ambiental y reflejos.
 refleja(x,y,z,oculta=[]){const E=this.E,R=this.R,rt=new T.WebGLCubeRenderTarget(this.alta?256:128,{type:T.HalfFloatType,generateMipmaps:false}),cc=new T.CubeCamera(.25,5200,rt);cc.position.set(x,y,z);const ti=[];E.traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial&&o.material.side===T.BackSide){ti.push([o.material,o.material.color.clone()]);const c=o.material.color;c.setRGB(c.r*1.22,c.g*1.02,c.b*.74)}});const v=oculta.map(o=>o.visible);oculta.forEach(o=>o.visible=false);const tm=R.toneMapping;cc.update(R,E);R.toneMapping=tm;for(const [m,c] of ti)m.color.copy(c);oculta.forEach((o,i)=>o.visible=v[i]);const p=new T.PMREMGenerator(R),e=p.fromCubemap(rt.texture);p.dispose();rt.dispose();this.env?.dispose();this.env=e;E.environment=e.texture;R.setRenderTarget(null)}
}
