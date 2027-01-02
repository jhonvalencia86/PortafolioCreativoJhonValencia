// Elige tu skater: Bogotá y el parche en blanco y negro con trama; el elegido grande, a todo color y con borde resaltado.
import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
const {PI,sin,cos,min,max,abs,tan,exp}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const AN=560,AL=1000
// Ruido, trama de puntos a 45 grados y los dos bordes rasgados del cartel, en píxeles.
const TR=`uniform vec2 W;uniform vec4 Z;uniform float d,t,gol;uniform vec3 co;
 float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
 float trama(vec2 p,float s,float k){p=mat2(.7071,-.7071,.7071,.7071)*p/s;vec2 f=fract(p)-.5;return smoothstep(.10,-.10,length(f)-sqrt(clamp(k,0.,1.))*.72);}
 float alto(vec2 p){float x=(p.x-Z.x)/Z.z;return Z.y+max(Z.w*.085,50.*d)+((nn(vec2(p.x/d*.019,3.))-.5)*20.+(nn(vec2(p.x/d*.14,9.))-.5)*6.-(x-.5)*26.)*d;}
 float bajo(vec2 p){float x=(p.x-Z.x)/Z.z;return Z.y+Z.w-15.*d+((nn(vec2(p.x/d*.022,7.))-.5)*16.+(nn(vec2(p.x/d*.15,2.))-.5)*5.+(x-.5)*14.)*d;}`
export class Elige{
 constructor(R,tex,fon,env,alta){this.R=R;this.S=new T.Scene();this.S.environment=env;this.S.environmentIntensity=.62;this.C=new T.PerspectiveCamera(22,1,.1,60);this.q=new FullScreenQuad(null);this.yaw=0;this.vel=0;this.pos=0;this.t=0;this.lib=0;this.ap=1;this.giro=0
  const l=(c,i,x,y,z)=>{const q=new T.DirectionalLight(c,i);q.position.set(x,y,z);this.S.add(q);return q};this.S.add(new T.HemisphereLight('#eef2ff','#6d625c',1.25));l('#fff3e2',3.5,-2.4,3.2,4.4);this.ri=l('#ffffff',3.4,3.4,2.0,-2.8);l('#dbe6ff',1.8,-3.8,2.4,-2.2)
  this.rt=new T.WebGLRenderTarget(4,4,{samples:alta?8:4,type:T.HalfFloatType});const U=v=>({value:v}),m=(f,u,tr)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,transparent:!!tr,blending:tr?T.CustomBlending:T.NoBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false})
  for(const x of [tex,fon]){x.colorSpace=T.NoColorSpace;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;x.anisotropy=4}this.K={W:U(new T.Vector2()),Z:U(new T.Vector4()),d:U(1),t:U(0),gol:U(0),co:U(new T.Color('#fff'))}
  this.mF=m(`varying vec2 u;uniform float cx,cy;uniform sampler2D el,fo;uniform vec4 L[5];${TR}
   float trazo(vec2 p,vec2 a,vec2 b,float w,float k){vec2 e=b-a;float q=clamp(dot(p-a,e)/dot(e,e),0.,1.),l=length(p-a-e*q);float se=nn(vec2(q*6.+k,dot(p-a,normalize(vec2(-e.y,e.x)))/w*5.+k));return smoothstep(w,w*.72,l+w*.42*(nn(vec2(q*9.,k))-.5))*smoothstep(.20,.38,se+.35*(1.-q));}
   void main(){vec2 p=vec2(u.x,1.-u.y)*W,c0=vec2(cx,cy);float y=(p.y-Z.y)/Z.w,x=(p.x-Z.x)/Z.z;vec3 ne=vec3(.043,.043,.050),pa=vec3(.945,.94,.925);
    // Bogotá en gris, con luz detrás del elegido y trama que cierra las sombras.
    float as=Z.z/Z.w,af=1.6;vec2 f=vec2(x,y)-.5;f=as>af?vec2(f.x,f.y*af/as):vec2(f.x*as/af,f.y);f=f*.93+vec2(.5+.018*sin(t*.11),.5);float g=texture2D(fo,vec2(f.x,1.-f.y)).r;
    float lu=exp(-dot((p-c0)/Z.w*vec2(1.5,1.),(p-c0)/Z.w*vec2(1.5,1.))*3.4);g=pow(g,1.15)*.58+.08+lu*.20;g*=1.-.50*smoothstep(.34,.72,length(vec2((x-.5)*min(1.,as),y-.48)));g+=(nn(p/d*.9)-.5)*.035+(nn(p/d*vec2(.05,.9))-.5)*.03;
    float ti=trama(p,5.2*d,(.52-g)*1.15);vec3 c=mix(vec3(g*1.12),vec3(g*.50),ti*.85);
    // Golpe de trama al cambiar.
    float r=length(p-c0)/Z.w;c=mix(c,co,trama(p,9.*d,gol*smoothstep(1.25*(1.-gol)+.12,1.25*(1.-gol)-.25,abs(r-(1.-gol)*.9))*.85));
    // Brochazos y salpicadura del color de cada uno.
    float s=Z.w*.01*min(1.,as*1.25);vec2 a=c0+vec2(-33.,-25.)*s;float b=trazo(p,a,a+vec2(15.,-6.)*s,.95*s,1.);b=max(b,trazo(p,a+vec2(14.5,-5.)*s,a+vec2(2.5,2.)*s,.95*s,2.));b=max(b,trazo(p,a+vec2(3.,2.)*s,a+vec2(17.,-3.)*s,.95*s,3.));
    vec2 sp=(p-c0-vec2(25.,-13.)*s)/(17.*s);float gr=hh(floor(p/(2.1*d))),g2=nn(p/(5.*d)+7.);b=max(b,step(.90+.10*smoothstep(.0,1.3,length(sp)),gr)*step(length(sp),1.5)*.9);b=max(b,step(.89,g2)*smoothstep(1.5,.2,length(sp)));c=mix(c,co,b);
    // El resto del parche, en blanco y negro.
    for(int i=0;i<5;i++){vec4 k=L[i];if(k.w<0.)continue;float al=Z.w*k.z;vec2 h=vec2((p.x-k.x)/(al*${(AN/AL).toFixed(3)})+.5,1.-(k.y-p.y)/al);if(h.x>.004&&h.x<.996&&h.y>.002&&h.y<.998){vec2 v=vec2((h.x+k.w)/6.,1.-h.y);vec4 q=texture2D(el,v),o=texture2D(el,clamp(v-vec2(.018/6.,-.006),vec2(k.w/6.,0.),vec2((k.w+1.)/6.,1.)));c=mix(c,ne,smoothstep(.45,.55,o.a)*.75);float e=q.r/max(q.a,.02);float tt=trama(p,3.1*d,1.02-e*1.28);c=mix(c,mix(vec3(.80),vec3(.085),tt),smoothstep(.42,.58,q.a));}}
    vec2 w=c0+vec2(22.,16.)*s;float bl=trazo(p,w,w+vec2(9.,-1.5)*s,.34*s,5.);bl=max(bl,trazo(p,w+vec2(9.,-1.5)*s,w+vec2(3.,2.6)*s,.34*s,6.));bl=max(bl,trazo(p,w+vec2(3.,2.6)*s,w+vec2(15.,.6)*s,.34*s,7.));c=mix(c,pa,bl);
    // Papel negro rasgado arriba y abajo, con puntos.
    float A=alto(p),B=bajo(p);float ne2=max(smoothstep(A+.8*d,A-.8*d,p.y),smoothstep(B-.8*d,B+.8*d,p.y));float fi=max(smoothstep(3.4*d,2.2*d,abs(p.y-A-1.2*d)),smoothstep(3.4*d,2.2*d,abs(p.y-B+1.2*d)));c=mix(c,vec3(.62),fi*.75);vec3 n2=mix(ne,vec3(.90),trama(p,8.*d,.20*smoothstep(.62,1.05,x)*smoothstep(A+10.*d,A-60.*d,p.y)+.10*smoothstep(.30,.0,x)*step(.5,y)));c=mix(c,n2,ne2);
    c+=(hh(p+t)-.5)*.03;gl_FragColor=vec4(c,1.);}`,{...this.K,cx:U(0),cy:U(0),el:U(tex),fo:U(fon),L:U(Array.from({length:5},()=>new T.Vector4(0,0,0,-1)))})
  // El elegido: sombra dura, borde de color corrido y figura a todo color. Se corta en el papel de abajo.
  this.mP=m(`varying vec2 u;uniform sampler2D tx;uniform vec2 px;uniform float op,e;${TR}float al(vec2 o){return texture2D(tx,u+o*px).a;}
   void main(){vec2 p=vec2(u.x,1.-u.y)*W;vec4 c=texture2D(tx,u);float b=0.,s=0.,n=.0;vec2 k=vec2(-6.5,1.)*e;float ro=.75+.5*nn(p/d*.07);for(int i=0;i<20;i++){float a=float(i)*.31416;vec2 o=vec2(cos(a),sin(a));b=max(b,al(o*3.6*e*ro+k));b=max(b,al(o*1.6*e+k*.5));s=max(s,al(o*3.*e+k*2.3+vec2(0.,3.)*e));n=max(n,al(o*1.3*e));}
    b=smoothstep(.3,.7,b);n=smoothstep(.25,.75,n);vec3 q=c.a>0.?c.rgb/max(c.a,.001):vec3(0.);vec3 x=q*1.10;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);x=mix(x*12.92,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,x));float y=dot(x,vec3(.3,.6,.1));x=clamp(mix(vec3(y),x,1.20),0.,1.);x=mix(x,x*x*(3.-2.*x),.30);
    vec3 f=co*b;float a=b;float sm=s*.60*(1.-b);a=a+sm;f=mix(f,vec3(.03)*n,n);a=mix(a,1.,n);f=x*c.a+f*(1.-c.a);a=c.a+a*(1.-c.a);float B=bajo(p);float v=op*smoothstep(B+.8*d,B-.8*d,p.y);gl_FragColor=vec4(f,a)*v;}`,{...this.K,tx:U(this.rt.texture),px:U(new T.Vector2()),op:U(1),e:U(1)},true)}
 tono(c){this.cf=new T.Color().setStyle(c,T.LinearSRGBColorSpace);this.ri.color.set(c).lerp(new T.Color('#fff'),.35)}
 entra(i,skr,z){this.skr=skr;this.S.add(skr.G);this.pos=this.i=i;this.z=z;this.yaw=0;this.vel=0;this.lib=1.4;this.ap=0;this.giro=0;this.dir=1;this.go=1;this.K.co.value.copy(this.cf)}
 cambia(i,dir,skr){this.skr=skr;this.S.add(skr.G);this.i=i;this.dir=dir;this.vel=0;this.yaw=0;this.giro=-dir*2.2;this.ap=0;this.lib=1.8;this.go=1}
 arrastra(dx){this.yaw+=dx;this.vel=dx;this.lib=4}
 suelta(){this.vel=max(-.25,min(.25,this.vel))}
 cuadro(dt,o){const R=this.R,skr=this.skr,z=this.z,C=this.C;this.t+=dt;this.ap=min(1,this.ap+dt*2.9);this.go=max(0,(this.go||0)-dt*1.9);const e=1-(1-this.ap)**3,re=e+.055*sin(this.ap*PI)*(1-this.ap)*2;this.giro*=exp(-dt*6);if(!o.toca){this.yaw+=this.vel;this.vel*=exp(-dt*3.2);this.lib-=dt;if(this.lib<0&&!o.quieto)this.yaw+=dt*.42*min(1,-this.lib)}
  let d=this.i-this.pos;d-=6*Math.round(d/6);this.pos+=d*(1-exp(-dt*9));
  const w=innerWidth,h=innerHeight,dp=R.getPixelRatio(),s=R.getDrawingBufferSize(new T.Vector2());if(this.rt.width!==s.x||this.rt.height!==s.y)this.rt.setSize(s.x,s.y)
  // El personaje entra grande: cabeza sobre el borde de arriba y corte a la altura de la rodilla.
  const ho=w<h,pe=skr.pel?1:0,te=z.y+max(ho?58:30,z.h*(ho?.10:.055))+pe*z.h*.075,al=(z.y+z.h-te)*(ho?1.40:1.36)*min(1,(z.w/z.h)*1.55)*(.94+.06*re)*(1-.10*pe),pie=te+al*.965,cen=z.x+z.w/2,D=1.92*h/al/(2*tan(C.fov*PI/360));C.aspect=w/h;C.position.set(0,1.02,D);C.lookAt(0,1.02,0);C.setViewOffset(w,h,w/2-cen,h/2+(1.02/1.92)*al-pie,w,h);C.updateMatrixWorld()
  skr.G.position.set((1-e)*(this.dir||0)*.5,0,0);skr.G.quaternion.setFromAxisAngle(V(0,1,0),o.base+this.yaw+this.giro);o.anima(dt)
  const K=this.K,q=this.mF.uniforms,L=q.L.value;K.W.value.copy(s);K.d.value=dp;K.t.value=o.quieto?0:this.t;K.gol.value=o.quieto?0:this.go;K.Z.value.set(z.x*dp,z.y*dp,z.w*dp,z.h*dp);if(this.cf)K.co.value.lerp(this.cf,1-exp(-dt*12));q.cx.value=cen*dp;q.cy.value=(te+(z.y+z.h-te)*.48)*dp
  const ka=al*.84*2.09/1.92,pa=min(z.w*(ho?.40:.285),al*.50),py=te+al*.06+ka*.985;let n=0;for(const v of L)v.w=-1;for(const r of [2,1,0])for(let k=0;k<6;k++)for(const j of [-6,0,6]){const x=k-this.pos+j,a=abs(x);if(Math.round(a)!==r||a>2.5||n>4||a<.45)continue;L[n++].set((cen+x*pa)*dp,(py+(a>1.4?-al*.03:0))*dp,ka*(a>1.4?.92:1)/z.h,k)}
  const ac=R.autoClear,tm=R.toneMapping,cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.toneMapping=T.NoToneMapping;R.autoClear=true;R.setClearColor(0,0);R.setRenderTarget(this.rt);R.render(this.S,C);R.setRenderTarget(null);R.autoClear=false;this.q.material=this.mF;this.q.render(R);const p=this.mP.uniforms;p.px.value.set(1/s.x,1/s.y);p.e.value=dp*max(.8,min(1.5,z.h/480));p.op.value=min(1,e*1.6);this.q.material=this.mP;this.q.render(R);R.setClearColor(cc,ca);R.autoClear=ac;R.toneMapping=tm}
}
