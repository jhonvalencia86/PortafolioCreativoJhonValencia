// Efectos sintetizados y una radio con temas propios; también suena la música que traiga cada quien.
// Música de Chrome Lovers, el proyecto de Jhon Valencia Santana, y cuatro temas hechos para el juego.
export const TEMAS=[{t:'Bogotá',g:'Chrome Lovers',f:'chrome-bogota.mp3'},{t:'Animals of Light',g:'Chrome Lovers',f:'chrome-animals-of-light.mp3'},{t:'La bodega (live)',g:'Chrome Lovers',f:'chrome-la-bodega.mp3'},{t:'El viaje',g:'Chrome Lovers',f:'chrome-el-viaje.mp3'},{t:'Motos',g:'Chrome Lovers',f:'chrome-motos.mp3'},{t:'Hora pico',g:'punk',f:'hora-pico.mp3'},{t:'Páramo',g:'metal',f:'paramo.mp3'},{t:'Esquina caliente',g:'rap',f:'esquina-caliente.mp3'},{t:'Tinto pa llevar',g:'ska punk',f:'tinto-pa-llevar.mp3'},{t:'Gambei',g:'suena en Olaya',f:'gambei.mp3',niv:'olaya'}]
export class Audio{
 constructor(){this.mus=true;this.lista=[...TEMAS];this.k=0;this.avisa=()=>{};const a=this.a=new window.Audio();a.preload='none';a.addEventListener('ended',()=>this.lista[this.k].niv?this.pon(this.k):this.pasa(1));a.addEventListener('error',()=>{if(a.src&&this.lista.length>1&&!(this.fal=(this.fal||0)+1>3))this.pasa(1)})}
 pon(k){this.k=(k+this.lista.length)%this.lista.length;const q=this.lista[this.k];this.a.src=q.f;if(this.mus)this.a.play().then(()=>{this.fal=0;this.avisa(q)}).catch(()=>{});else this.avisa(q)}
 pasa(d){const n=this.lista.length;let k=this.k;for(let i=0;i<n;i++){k=(k+d+n)%n;const v=this.lista[k].niv;if(!v||v===this.niv)break}this.pon(k)}
 // Un nivel puede tener canción propia: arranca al entrar y se repite hasta que la cambien. La música de cada quien manda.
 nivel(id){if(this.niv===id)return;this.niv=id;const j=this.prop?-1:this.lista.findIndex(q=>q.niv===id);if(j>=0)this.pon(j);else if(this.lista[this.k].niv)this.pon(Math.floor(Math.random()*5))}
 mias(fs){const n=[...fs].filter(f=>/^audio|\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(f.type||f.name)).map(f=>({t:f.name.replace(/\.[^.]+$/,'').slice(0,40),g:'tu música',f:URL.createObjectURL(f)}));if(!n.length)return 0;this.prop=true;this.lista=[...n,...TEMAS];this.pon(0);return n.length}
 inicia(){if(this.c){this.c.resume?.();if(this.mus&&this.a.paused&&this.a.src)this.a.play().catch(()=>{});return}try{const c=this.c=new (window.AudioContext||webkitAudioContext)();this.m=c.createGain();this.m.gain.value=.8;const k=c.createDynamicsCompressor();this.m.connect(k).connect(c.destination);const b=this.r=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  const lazo=(tipo,f,q)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;const F=c.createBiquadFilter();F.type=tipo;F.frequency.value=f;F.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(F).connect(g).connect(this.m);s.start();return {g,F}};this.ru=lazo('bandpass',520,.8);this.ri=lazo('bandpass',2600,3);this.tr=lazo('lowpass',130,1);this.gm=c.createGain();this.gm.gain.value=.5;this.gm.connect(c.destination);try{c.createMediaElementSource(this.a).connect(this.gm)}catch{}if(!this.a.src)this.pon(Math.floor(Math.random()*Math.min(5,this.lista.length)));else if(this.mus)this.a.play().catch(()=>{})}catch{}}
 calla(v){if(this.m){this.m.gain.setTargetAtTime(v?0:.8,this.c.currentTime,.05);this.gm.gain.setTargetAtTime(v?.2:.5,this.c.currentTime,.1)}}
 musica(){this.mus=!this.mus;if(this.mus){this.a.src?this.a.play().catch(()=>{}):this.pon(this.k)}else this.a.pause();return this.mus}
 nota(f,t,d,tipo,v,des=this.m,f2){const c=this.c,o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(des);o.start(t);o.stop(t+d+.02)}
 ruido(t,d,f,v,des=this.m,tipo='highpass'){const c=this.c,s=c.createBufferSource(),F=c.createBiquadFilter(),g=c.createGain();s.buffer=this.r;F.type=tipo;F.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(F).connect(g).connect(des);s.start(t,Math.random());s.stop(t+d)}
 rueda(v,m){if(!this.ru)return;const t=this.c.currentTime;this.ru.g.gain.setTargetAtTime(Math.min(.2,v*.02),t,.05);this.ru.F.frequency.setTargetAtTime((m?300:430)+v*52,t,.05)}
 riel(s){if(this.ri)this.ri.g.gain.setTargetAtTime(s?.2:0,this.c.currentTime,.02);if(s&&this.c)this.nota(1500,this.c.currentTime,.12,'square',.05)}
 trenCerca(k){if(this.tr)this.tr.g.gain.setTargetAtTime(k*.55,this.c.currentTime,.2)}
 tren(){if(this.c)for(const f of [311,392,466])this.nota(f,this.c.currentTime,.9,'sawtooth',.045)}
 pop(){if(!this.c)return;const t=this.c.currentTime;this.ruido(t,.05,1800,.5);this.nota(330,t,.06,'square',.13,this.m,140)}
 cae(v){if(!this.c)return;const t=this.c.currentTime;this.ruido(t,.09,500,Math.min(.6,.15+v*.05),this.m,'lowpass');this.ruido(t+.02,.05,2200,.16);this.nota(130,t,.1,'sine',.35,this.m,60)}
 golpe(){if(!this.c)return;const t=this.c.currentTime;for(let i=0;i<4;i++)this.ruido(t+i*.11,.13,700,.5-i*.1,this.m,'lowpass')}
 truco(n){if(this.c)this.nota(520*2**(Math.min(12,n)/12),this.c.currentTime,.12,'triangle',.13)}
 cobra(g){if(!this.c)return;const t=this.c.currentTime;[523,659,784,g>4000?1047:784].forEach((f,i)=>this.nota(f,t+i*.06,.16,'triangle',.14))}
 toma(){if(!this.c)return;const t=this.c.currentTime;this.nota(880,t,.09,'square',.07);this.nota(1320,t+.07,.16,'square',.07)}
 logro(){if(!this.c)return;const t=this.c.currentTime;[392,523,659,784,1047].forEach((f,i)=>this.nota(f,t+i*.09,.32,'triangle',.16))}
 // Riff con quintas y distorsión.
 riff(n){const c=this.c;if(!c)return;if(!this.dis){const w=this.dis=c.createWaveShaper(),k=new Float32Array(257);for(let i=0;i<257;i++)k[i]=Math.tanh((i/128-1)*7);w.curve=k;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=3200;const g=c.createGain();g.gain.value=.17;w.connect(f).connect(g).connect(this.m)}const s=[0,0,3,0,5,0,6,5,0,0,3,0,10,8,6,3],f=82.4*2**(s[n%16]/12),t=c.currentTime;for(const q of [1,1.4983,2])this.nota(f*q,t,.2,'sawtooth',.3,this.dis)}
 especial(){if(this.c)this.nota(180,this.c.currentTime,.7,'sawtooth',.12,this.m,1200)}
}
