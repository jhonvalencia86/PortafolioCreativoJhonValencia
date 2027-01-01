// Elige tu skater: el elegido en 3D sobre un cartel de papel claro, con borde de calcomanía, y el resto del parche recortado en trama.
import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
const {PI,sin,cos,min,max,abs,tan,exp}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
// Trama de puntos a 45 grados en píxeles de pantalla: k es cuánta tinta lleva.
const TR='float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float trama(vec2 p,float t,float k){p=mat2(.7071,-.7071,.7071,.7071)*p/t;vec2 f=fract(p)-.5;return smoothstep(.10,-.10,length(f)-sqrt(clamp(k,0.,1.))*.72);}'
const AN=470,AL=1000
export class Elige{
 constructor(R,tex,env,alta){this.R=R;this.S=new T.Scene();this.S.environment=env;this.S.environmentIntensity=.55;this.C=new T.PerspectiveCamera(24,1,.1,60);this.q=new FullScreenQuad(null);this.yaw=0;this.vel=0;this.gr=0;this.pos=0;this.t=0;this.sal=0;this.lib=0
  const d=(c,i,x,y,z)=>{const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);this.S.add(l)};this.S.add(new T.HemisphereLight('#dfe6ff','#8a5a4a',1.15));d('#fff0dc',3.3,-2.6,3.6,4.2);d('#ffe2c0',2.2,3.4,2.2,-3.2);d('#cfe0ff',1.5,-3.6,2.6,-2.6)
  this.rt=new T.WebGLRenderTarget(4,4,{samples:alta?8:4,type:T.HalfFloatType});const U=v=>({value:v}),m=(f,u,tr)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,transparent:!!tr,blending:tr?T.CustomBlending:T.NoBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:!!tr})
  this.rot=document.createElement('canvas');this.rot.width=1024;this.rot.height=460;this.nt=new T.CanvasTexture(this.rot)
  tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;this.tex=tex
  // Cartel: papel claro con bordes rasgados, trama que se cierra hacia abajo y el nombre en grande detrás.
  this.mF=m(`varying vec2 u;uniform vec2 W;uniform vec4 Z;uniform float d,yaw,pie,lz,sa;uniform vec3 co;uniform sampler2D n,el;uniform vec4 L[5];${TR}
   void main(){vec2 p=vec2(u.x,1.-u.y)*W;vec3 ne=vec3(.059,.055,.067),ro=vec3(.972,.953,.910),pa=vec3(1.,.995,.98);float y=(p.y-Z.y)/Z.w,x=(p.x-Z.x)/Z.z;
    float bo=(nn(vec2(p.x/d*.021,3.))-.5)*16.*d+(nn(vec2(p.x/d*.13,9.))-.5)*5.*d;float a=Z.y+max(Z.w*.115,58.*d)+bo+(x-.5)*-16.*d,b=Z.y+Z.w*.985+(nn(vec2(p.x/d*.024,7.))-.5)*14.*d+(x-.5)*10.*d;
    vec3 c=mix(co,vec3(1.),.12);c=mix(c,mix(co,vec3(1.),.45),trama(p,7.*d,.30));float ce=smoothstep(a-.7*d,a+.7*d,p.y)*smoothstep(b+.7*d,b-.7*d,p.y);float pap=smoothstep(a-4.*d,a-2.6*d,p.y)*smoothstep(b+4.*d,b+2.6*d,p.y);c=mix(c,mix(c,ne,.22),smoothstep(a-9.*d,a-3.*d,p.y)*smoothstep(b+9.*d,b+3.*d,p.y));c=mix(c,pa,pap);
    vec3 r=ro;float som=smoothstep(.46,1.,y)*.55+smoothstep(.30,.95,abs(x-.5)*1.25)*.34;r=mix(r,mix(co,vec3(.93,.90,.84),.55),trama(p,6.5*d,som*.9));
    vec2 h=(p-vec2(Z.x+Z.z*.5,Z.y+Z.w*.335))/vec2(Z.z*lz)+.5;h.y=(p.y-(Z.y+Z.w*.335))/(Z.z*lz*.449)+.5;if(h.x>0.&&h.x<1.&&h.y>0.&&h.y<1.)r=mix(r,co,texture2D(n,vec2(h.x,1.-h.y)).r*(1.-sa));
    // Piso: aro que gira con el personaje.
    vec2 q=(p-vec2(Z.x+Z.z*.5,pie))/vec2(1.,.235);float R=Z.w*.235,l=length(q),an=atan(q.y,q.x)+yaw;float aro=smoothstep(1.6*d,.0,abs(l-R)-1.3*d);float ra=smoothstep(.0,.06,abs(fract(an*12./3.14159)-.5)-.33)*smoothstep(3.*d,0.,abs(l-R*.93)-R*.045);r=mix(r,ne,smoothstep(R*.95,R*.15,l)*.30);r=mix(r,ne,max(aro,ra)*.8);
    // El resto del parche.
    for(int i=0;i<5;i++){vec4 k=L[i];if(k.w<0.)continue;float al=Z.w*.70;vec2 g=vec2((p.x-k.x)/(al*${(AN/AL).toFixed(3)})+.5,1.-(k.y-p.y)/al);if(g.x>.005&&g.x<.995&&g.y>.002&&g.y<.998){vec2 v=vec2((g.x+k.w)/4.,1.-g.y);vec4 t=texture2D(el,v);vec4 o=texture2D(el,clamp(v-vec2(.022/4.,-.008),vec2(k.w/4.,0.),vec2((k.w+1.)/4.,1.)));r=mix(r,ne,smoothstep(.45,.55,o.a)*.16*k.z);float g0=dot(t.rgb,vec3(.33)),ti=trama(p,3.6*d,1.06-g0*1.35);vec3 f=mix(pa,vec3(.27,.265,.29),ti);r=mix(r,f,smoothstep(.4,.6,t.a)*k.z);}}
    c=mix(c,r,ce);c+=(hh(p)-.5)*.022;gl_FragColor=vec4(c,1.);}`,{W:U(new T.Vector2()),Z:U(new T.Vector4()),d:U(1),yaw:U(0),pie:U(0),lz:U(1),sa:U(0),co:U(new T.Color()),n:U(this.nt),el:U(tex),L:U(Array.from({length:5},()=>new T.Vector4(0,0,0,-1)))})
  // El elegido, con borde de papel recortado y sombra corrida.
  this.mP=m(`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float d,op;float al(vec2 o){return texture2D(t,u+o*px).a;}
   void main(){vec4 c=texture2D(t,u);float b=0.,s=0.;for(int i=0;i<20;i++){float a=float(i)*.31416;vec2 o=vec2(cos(a),sin(a));b=max(b,al(o*4.4*d));b=max(b,al(o*2.2*d));s=max(s,al(o*4.*d+vec2(-7.,5.)*d));}
    b=smoothstep(.25,.75,b);vec3 k=c.a>0.?c.rgb/max(c.a,.001):vec3(0.);vec3 x=k*1.02;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);x=mix(x*12.92,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,x));float y=dot(x,vec3(.3,.6,.1));x=clamp(mix(vec3(y),x,1.12),0.,1.);
    vec3 pa=vec3(1.);vec3 f=mix(pa*b,x,c.a);float a=max(b,c.a),sm=s*.30*(1.-a);gl_FragColor=vec4(f,a+sm)*op;}`,{t:U(this.rt.texture),px:U(new T.Vector2()),d:U(1),op:U(1)},true)}
 nombre(n,c){this.cf=new T.Color().setStyle(c,T.LinearSRGBColorSpace);const g=this.rot.getContext('2d'),w=1024,h=460;g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let s=520;do g.font=`${s-=6}px Anton,Impact,sans-serif`;while(g.measureText(n).width>w*.98);g.save();g.translate(w/2,h/2);const a=g.measureText(n),al=a.actualBoundingBoxAscent+a.actualBoundingBoxDescent,k=min(1.25,h*.96/al);g.scale(1,k);g.fillText(n,0,(a.actualBoundingBoxAscent-a.actualBoundingBoxDescent)/2);g.restore();this.nt.needsUpdate=true}
 // z: recuadro del escenario en px CSS.
 entra(i,skr,z){this.skr=skr;this.S.add(skr.G);this.pos=this.i=i;this.z=z;this.yaw=0;this.vel=0;this.lib=1.2;this.ap=0;this.giro=0}
 cambia(i,dir,skr){this.skr=skr;this.S.add(skr.G);this.i=i;this.dir=dir;this.vel=0;this.yaw=0;this.giro=-dir*2.5;this.ap=0;this.lib=1.6}
 arrastra(dx){this.yaw+=dx;this.vel=dx;this.lib=4;this.to=1}
 suelta(){this.vel=max(-.25,min(.25,this.vel))}
 cuadro(dt,o){const R=this.R,skr=this.skr,z=this.z,C=this.C;this.t+=dt;this.ap=min(1,this.ap+dt*3.4);const e=1-(1-this.ap)**3;this.giro*=exp(-dt*6);if(!o.toca){this.yaw+=this.vel;this.vel*=exp(-dt*3.2);this.lib-=dt;if(this.lib<0&&!o.quieto)this.yaw+=dt*.42*min(1,-this.lib)}
  let d=this.i-this.pos;d-=4*Math.round(d/4);this.pos+=d*(1-exp(-dt*9));
  const w=innerWidth,h=innerHeight,dp=R.getPixelRatio(),s=R.getDrawingBufferSize(new T.Vector2());if(this.rt.width!==s.x||this.rt.height!==s.y)this.rt.setSize(s.x,s.y)
  // Cámara: el personaje ocupa el recuadro y el centro se corre hasta él.
  const ho=w<h,al=min(z.h*.80,z.h-max(z.h*.10,40)-66),D=1.92*h/al/(2*tan(C.fov*PI/360)),pie=z.y+z.h-max(z.h*.10,40);C.aspect=w/h;C.position.set(0,1.02,D);C.lookAt(0,1.02,0);const py=h/2+(1.02/1.92)*al;C.setViewOffset(w,h,w/2-(z.x+z.w/2),py-pie,w,h);C.updateMatrixWorld()
  skr.G.position.set((1-e)*(this.dir||0)*.55,0,0);skr.G.quaternion.setFromAxisAngle(V(0,1,0),o.base+this.yaw+this.giro);o.anima(dt)
  const q=this.mF.uniforms,L=q.L.value;q.W.value.copy(s);q.d.value=dp;q.Z.value.set(z.x*dp,z.y*dp,z.w*dp,z.h*dp);q.yaw.value=-(this.yaw+this.giro);q.pie.value=pie*dp;q.lz.value=min(.98,z.h*.95/z.w);q.sa.value=1-e;if(this.cf)q.co.value.lerp(this.cf,q.co.value.r?1-exp(-dt*8):1);const pa=min(z.w*(ho?.385:.30),z.h*.56);let n=0;for(const v of L)v.w=-1;for(let k=0;k<4;k++)for(const r of [-4,0,4]){const x=k-this.pos+r;if(abs(x)>2.6||n>4)continue;const c=max(0,min(1,(abs(x)-.35)/.45));if(c<=0)continue;L[n++].set((z.x+z.w/2+x*pa)*dp,(pie-z.h*.045)*dp,c,k)}
  const ac=R.autoClear,tm=R.toneMapping;R.toneMapping=T.NoToneMapping;R.autoClear=true;const cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.setClearColor(0,0);R.setRenderTarget(this.rt);R.render(this.S,C);R.setRenderTarget(null);R.autoClear=false;this.q.material=this.mF;this.q.render(R);const p=this.mP.uniforms;p.px.value.set(1/s.x,1/s.y);p.d.value=dp*max(.8,min(1.25,z.h/520));p.op.value=min(1,e*1.5);this.q.material=this.mP;this.q.render(R);R.setClearColor(cc,ca);R.autoClear=ac;R.toneMapping=tm}
}
