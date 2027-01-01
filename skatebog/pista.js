// Acabado de las pistas: concreto pulido, pintura gastada, azulejo de borde y triplex de rampa.
import * as T from 'three'
import {CHARCO,AGUA} from './motor.js'
export function matPista(losa){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0,envMapIntensity:.9});m.onBeforeCompile=s=>{s.uniforms.losa={value:losa};s.uniforms.ch=AGUA
 s.vertexShader='varying vec3 vPm,vNm;varying vec2 vUm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPm=(modelMatrix*vec4(position,1.)).xyz;vNm=normalize(mat3(modelMatrix)*normal);vUm=uv;')
 s.fragmentShader=`uniform sampler2D losa;varying vec3 vPm,vNm;varying vec2 vUm;float gRu,gAl;
 ${CHARCO}
 vec3 ls(vec2 p){return mix(texture2D(losa,p*.21).rgb,texture2D(losa,p.yx*.077+.37).rgb,.42);}
 `+s.fragmentShader.replace('#include <color_fragment>',`
 float capa=floor(vColor.a*255.+.5);vec3 co=vColor.rgb;float pl=smoothstep(.86,.985,abs(vNm.y));vec2 uP=vUm*2.3;
 vec3 q=mix(ls(uP),ls(vPm.xz),pl);float mx=max(co.r,max(co.g,co.b)),sa=(mx-min(co.r,min(co.g,co.b)))/max(mx,.001);
 float pin=smoothstep(.2,.4,sa);vec3 con=co*vec3(.98,.965,.93)*(pow(q.r*1.5,1.35)*.8);
 // Pintura: color parejo, brillo leve y desgaste donde pasan las ruedas.
 float ga=smoothstep(.74,.86,q.b);vec3 pt=mix(vec3(dot(co,vec3(.3,.6,.1))),co,.86)*(.5+.5*q.r);pt=mix(pt,vec3(.62,.6,.56)*q.r*1.5,ga*.45);
 vec3 r=mix(con,pt,pin);gRu=mix(.86-.2*q.r,.42+.3*q.b,pin);gAl=q.g;
 float lejos=length(vViewPosition);
 if(capa==11.){vec2 t=uP*vec2(6.4,6.4);vec2 f=abs(fract(t)-.5);float j=smoothstep(.44,.47,max(f.x,f.y))*(1.-smoothstep(14.,34.,lejos));r=mix(co*(.8+.36*hz(floor(t))),vec3(.8,.79,.75),j);gRu=mix(.16,.8,j);gAl=1.-j;}
 if(capa==6.){float v=hz(floor(uP*vec2(.82,.41)+3.));float fi=texture2D(losa,uP*vec2(.05,.9)+v).b;r=co*(.72+.5*fi)*(.93+.14*v);gRu=.55;gAl=fi*.4;vec2 ju=abs(fract(uP*vec2(.82,.41))-.5);r*=1.-.55*step(.4965,max(ju.x,ju.y));}
 if(pl>.9&&vPm.y<.06&&vPm.y>-.03){float cha=charco(vPm.xz),agu=smoothstep(.22,.27,cha),hum=smoothstep(-.12,.2,cha);r*=mix(1.,.56,hum)*mix(1.,.62,agu);gRu=mix(mix(gRu,.36,hum),.03,agu);gAl=mix(gAl,.5,agu);}
 diffuseColor.rgb=r;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRu;')
 .replace('#include <normal_fragment_maps>',`{float ce=1.-smoothstep(5.,26.,lejos);if(ce>0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec3 gr=sign(dt)*(dFdx(gAl)*r1+dFdy(gAl)*r2)*.0045*ce;normal=normalize(abs(dt)*normal-gr);}}`)}
 m.customProgramCacheKey=()=>'pista';return m}
