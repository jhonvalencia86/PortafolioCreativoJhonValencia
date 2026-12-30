// Formas de los skateparks: contorno de la placa, huecos (bowls) y su perfil curvo. Metros; x al oriente, z al sur.
const {sin,cos,hypot,sqrt,max,min,abs,asin,PI}=Math
export const rota=(p,a)=>{const s=sin(a),c=cos(a);return [p[0]*c+p[1]*s,-p[0]*s+p[1]*c]}
// Suaviza un polígono con Catmull-Rom cerrado.
export function suaviza(p,n=5){const o=[],N=p.length;for(let i=0;i<N;i++){const a=p[(i+N-1)%N],b=p[i],c=p[(i+1)%N],d=p[(i+2)%N];for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)])}}return o}
export const contorno=N=>N.suave===0?N.contorno:suaviza(N.contorno)
export const dentro=(p,x,z)=>{let s=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])s=!s}return s}
// Un hueco: unión suave de cápsulas [x,z,r] o [x,z,X,Z,r].
export class Hueco{
 constructor(o){this.o=o;this.H=o.H||2;this.R=o.R||this.H*1.17;this.U=sqrt(this.R**2-(this.R-this.H)**2);this.k=o.k||3;this.g=o.g.map(q=>q.length===3?[q[0],q[1],q[0],q[1],q[2]]:q);const e=2;this.x0=min(...this.g.map(q=>min(q[0],q[2])-q[4]))-e;this.x1=max(...this.g.map(q=>max(q[0],q[2])+q[4]))+e;this.z0=min(...this.g.map(q=>min(q[1],q[3])-q[4]))-e;this.z1=max(...this.g.map(q=>max(q[1],q[3])+q[4]))+e}
 // Distancia al borde, positiva hacia adentro.
 d(x,z){let m=-1e3;for(const [a,b,c,d,r] of this.g){const X=c-a,Z=d-b,l=X*X+Z*Z,t=l?max(0,min(1,((x-a)*X+(z-b)*Z)/l)):0,v=r-hypot(x-a-t*X,z-b-t*Z);if(m<-900)m=v;else{const h=max(this.k-abs(m-v),0)/this.k;m=max(m,v)+h*h*this.k*.25}}return m}
 grad(x,z){const e=.05,a=this.d(x+e,z)-this.d(x-e,z),b=this.d(x,z+e)-this.d(x,z-e),l=hypot(a,b)||1;return [a/l,b/l]}
 hondo(d){const u=this.U-d;return u<=0?-this.H:-this.H+this.R-sqrt(max(0,this.R**2-min(u,this.U)**2))}
 cerca(x,z){return x>this.x0&&x<this.x1&&z>this.z0&&z<this.z1}
 borde(){if(this.b)return this.b;const q=this.g[0];let x=q[0],z=q[1];while(this.d(x,z)>0)x+=.1;const cae=()=>{for(let i=0;i<4;i++){const [a,b]=this.grad(x,z),d=this.d(x,z);x-=a*d;z-=b*d}};cae();const o=[[x,z]];for(let i=0;i<900;i++){const [a,b]=this.grad(x,z);x+=-b*.62;z+=a*.62;cae();if(i>8&&hypot(x-o[0][0],z-o[0][1])<.6)break;o.push([x,z])}return this.b=o}
 // Marco local: se comporta como un cuarto de tubo recto pegado al punto (x,z).
 marco(x,z){const d=this.d(x,z),[a,b]=this.grad(x,z),fu=[-a,-b],k=this.U/2-d;return {t:'bowl',bowl:this,cuarto:1,d,fu,fv:[b,-a],x:x-fu[0]*k,z:z-fu[1]*k,U:this.U,R:this.R,lab:.015}}
}
