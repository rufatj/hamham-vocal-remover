import {t,t as tr,dil,setDil,tercume} from './dil.js';
const $=s=>document.querySelector(s),SR=44100,LIMIT=30*60;
const bed=$('#bed'),inp=$('#fayl'),faizB=$('#faiz b'),faizS=$('#faiz span'),dolu=$('#dolu'),list=$('#netice'),xeta=$('#xeta'),dayan=$('#dayan'),izah=$('#izah'),rejim=$('#rejim');
let worker=null,queue=[],busy=null,force;

// Service worker: model bir defe yuklenir ve sonra brauzerde qalir
if('serviceWorker'in navigator&&isSecureContext){
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    if(!crossOriginIsolated&&!sessionStorage.getItem('yenile')&&!busy){sessionStorage.setItem('yenile','1');location.reload();}
  }).catch(()=>{});
}
const vaxt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const qalan=s=>s>90?t('deq',Math.round(s/60)):t('san',Math.max(1,Math.round(s)));
const secRejim=()=>$('#rejim input:checked').value;
const yazIzah=()=>izah.textContent=t(secRejim()==='d'?'izahD':'izahS');rejim.onchange=yazIzah;yazIzah();
const err=m=>{xeta.hidden=!m;xeta.textContent=m||''};
function goster(p,b,s){dolu.style.transform=`translateY(${-430*p}px)`;faizB.textContent=b;faizS.textContent=s}

function elave(files){
  err('');const f=[...files];if(!f.length)return;
  for(const file of f){
    const li=document.createElement('li');li.innerHTML='<div class="gozle"><b></b><span>'+t('novbede')+'</span></div>';li.querySelector('b').textContent=file.name;
    list.append(li);queue.push({file,li,precise:secRejim()==='d'});
  }
  novbeti();
}
async function novbeti(){
  if(busy)return;
  const j=busy=queue.shift();
  if(!j){bed.dataset.hal='ac';dayan.hidden=true;goster(0,'','');return}
  bed.dataset.hal='yeyir';dayan.hidden=false;j.li.querySelector('span').textContent=t('ayrilir');goster(0,'0%',t('acilir'));
  try{
    let buf;
    try{const c=new OfflineAudioContext(2,1,SR);buf=await c.decodeAudioData(await j.file.arrayBuffer())}catch{throw new Error('OXUNMUR')}
    if(busy!==j)return;
    if(buf.duration>LIMIT)throw new Error('UZUN');
    const L=buf.getChannelData(0).slice(),R=(buf.numberOfChannels>1?buf.getChannelData(1):L).slice();buf=null;
    const r=await ayir(L,R,j);if(busy!==j)return;
    kart(j,r);for(const d of ['#dVokal','#dMusiqi']){const e=$(d);e.classList.remove('hopp');void e.offsetWidth;e.classList.add('hopp')}
  }catch(e){
    if(busy!==j)return;j.li.remove();const n=j.file.name;
    err(e.message==='OXUNMUR'?t('eOxu',n):e.message==='UZUN'?t('eUzun',n):
      /MODEL|fetch/i.test(e.message)?t('eModel'):t('eBasqa',n,e.message));
  }
  busy=null;novbeti();
}
function ayir(L,R,j){return new Promise((ok,no)=>{
  worker??=new Worker('ayiran.js',{type:'module'});
  let saat;const w=worker,geri=(m,gec)=>{clearTimeout(saat);w.terminate();if(worker===w)worker=null;if(busy!==j)return;
    if((gec||j.ep==='webgpu')&&!force){force='wasm';ayir(L,R,j).then(ok,no)}else no(new Error(m))};
  w.onerror=e=>{e.preventDefault();geri(e.message||'MODEL')};
  w.onmessage=({data:m})=>{
    if(m.t==='model')goster(0,Math.round(m.p*100)+'%',t('mYuk'));
    else if(m.t==='prep'){goster(0,'',t('mHaz'));if(!force)saat=setTimeout(()=>geri('',true),60000)}
    else if(m.t==='start'){clearTimeout(saat);j.ep=m.ep;goster(0,'0%',t('bas'))}
    else if(m.t==='progress')goster(m.p,Math.round(m.p*100)+'%',m.p<1?qalan(m.left):t('son'));
    else if(m.t==='done')ok(m);else if(m.t==='error')geri(m.m);
  };
  w.postMessage({L,R,precise:j.precise,force});
})}
dayan.onclick=()=>{worker?.terminate();worker=null;busy?.li.remove();queue.forEach(q=>q.li.remove());queue=[];busy=null;novbeti()};

function wav(l,r){ // 24 bit WAV
  const n=l.length,b=new ArrayBuffer(44+n*6),d=new DataView(b),u=new Uint8Array(b),s=(o,t)=>{for(let i=0;i<t.length;i++)u[o+i]=t.charCodeAt(i)};
  s(0,'RIFF');d.setUint32(4,36+n*6,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);d.setUint32(24,SR,true);d.setUint32(28,SR*6,true);d.setUint16(32,6,true);d.setUint16(34,24,true);s(36,'data');d.setUint32(40,n*6,true);
  let o=44;for(let i=0;i<n;i++)for(const x of [l[i],r[i]]){const v=Math.round(Math.max(-1,Math.min(1,x))*8388607);u[o++]=v;u[o++]=v>>8;u[o++]=v>>16}
  return new Blob([b],{type:'audio/wav'});
}
let mp3w=null,mp3n=0;const mp3q=new Map();
function mp3(buf){return new Promise((ok,no)=>{
  if(!mp3w){mp3w=new Worker('mp3.js',{type:'module'});
    mp3w.onmessage=({data:d})=>{const q=mp3q.get(d.id);mp3q.delete(d.id);d.blob?q.ok(d.blob):q.no(new Error(d.error))};
    mp3w.onerror=()=>{mp3q.forEach(q=>q.no(new Error('MP3')));mp3q.clear();mp3w=null}}
  const id=++mp3n,L=buf.getChannelData(0).slice(),R=buf.getChannelData(1).slice();mp3q.set(id,{ok,no});mp3w.postMessage({id,L,R},[L.buffer,R.buffer]);
})}
function yukle(blob,ad){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=ad;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
let ctx,aktiv=null;
class Pleyer{
  constructor(tr,dur,cb){this.tr=tr;this.dur=dur;this.cb=cb;this.pos=0;this.mode=null}
  now(){return this.mode?Math.min(this.dur,this.pos+ctx.currentTime-this.t0):this.pos}
  play(mode){
    ctx??=new AudioContext({sampleRate:SR});ctx.resume();
    if(aktiv&&aktiv!==this)aktiv.stop();aktiv=this;
    if(this.mode===mode)return this.stop();
    if(this.mode){this.mode=mode;this.mix();this.cb();return}
    if(this.pos>=this.dur-.05)this.pos=0;
    this.g=[];this.src=this.tr.map(b=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.connect(g).connect(ctx.destination);this.g.push(g);return s});
    this.mode=mode;this.mix(true);this.t0=ctx.currentTime+.03;this.src.forEach(s=>s.start(this.t0,this.pos));this.tick();
  }
  mix(now){['v','m'].forEach((k,i)=>{const x=this.mode==='h'||this.mode===k?1:0;now?this.g[i].gain.value=x:this.g[i].gain.setTargetAtTime(x,ctx.currentTime,.01)})}
  stop(){if(!this.mode)return;this.pos=Math.max(0,this.now());this.mode=null;this.src.forEach(s=>s.stop());cancelAnimationFrame(this.raf);this.cb()}
  seek(p){const m=this.mode;this.stop();this.pos=p*this.dur;m?this.play(m):this.cb()}
  tick(){if(!this.mode)return;if(this.now()>=this.dur){this.stop();this.pos=0}this.cb();if(this.mode)this.raf=requestAnimationFrame(()=>this.tick())}
}
function zirve(l,r,n=400){const o=new Float32Array(n),s=l.length/n;for(let i=0;i<n;i++){let m=0;const e=Math.floor((i+1)*s);for(let k=Math.floor(i*s);k<e;k+=3){const a=Math.abs(l[k]),b=Math.abs(r[k]);if(a>m)m=a;if(b>m)m=b}o[i]=m}return o}
function dalga(c,z,mx,p,reng){
  const w=c.clientWidth,h=c.clientHeight,dp=devicePixelRatio||1;if(!w)return;
  if(c.width!==Math.round(w*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
  const x=c.getContext('2d');x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,w,h);const n=Math.floor(w/8);
  for(let i=0;i<n;i++){let a=0;const s=Math.floor(i*z.length/n),e=Math.max(s+1,Math.floor((i+1)*z.length/n));for(let k=s;k<e;k++)a=Math.max(a,z[k]);
    const bh=Math.max(5,Math.sqrt(a/mx)*h);x.fillStyle=(i+.5)/n<=p?'#23264f':reng;x.beginPath();x.roundRect(i*8+1,(h-bh)/2,5,bh,2.5);x.fill()}
}
const IK='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bas1" d="M6 3.5v17L20.5 12z" fill="#23264f" stroke="#23264f" stroke-width="3"/><path class="dur" d="M7 4v16M17 4v16" stroke="#23264f" stroke-width="6"/></svg>';
function kart(j,r){
  const T=tr,ad=j.file.name.replace(/\.[^.]+$/,''),n=r.vL.length,dur=n/SR,li=j.li,r2={ep:r.ep,ms:r.ms};
  const iz=[{k:'v',ad:'vokal',l:r.vL,r:r.vR,c:'#ff7397'},{k:'m',ad:'musiqi',l:r.mL,r:r.mR,c:'#e9a62b'}];
  li.innerHTML=`<div class="bas"><h2></h2><small></small><button class="birge" type="button"></button><time></time></div>`+iz.map(t=>`<div class="iz ${t.k}"><button class="cal" type="button" aria-pressed="false">${IK}</button><strong></strong><canvas role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="${Math.round(dur)}"></canvas><div class="yukler"><button class="yukle" type="button"></button><button class="wav" type="button">WAV</button></div></div>`).join('');
  li.querySelector('h2').textContent=ad;li.querySelector('h2').title=j.file.name;
  const bufs=iz.map(t=>{const b=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:SR});b.copyToChannel(t.l,0);b.copyToChannel(t.r,1);return b});
  iz.forEach((t,i)=>{t.z=zirve(t.l,t.r);t.el=li.querySelector('.iz.'+t.k);t.cv=t.el.querySelector('canvas');t.b=t.el.querySelector('.cal');
    t.l=t.r=null;const b=bufs[i],fad=`${ad}_${T(t.ad).toLowerCase()}`,mb=t.el.querySelector('.yukle'),wb=t.el.querySelector('.wav');
    let isl=mp3(b);isl.catch(()=>{});
    mb.onclick=async()=>{mb.disabled=true;mb.textContent=T('hazirlanir');try{yukle(await isl,fad+'.mp3')}catch{isl=mp3(b);isl.catch(()=>{});err(T('eMp3'))}mb.disabled=false;mb.textContent=T('mp3')};
    wb.onclick=()=>yukle(wav(b.getChannelData(0),b.getChannelData(1)),fad+'.wav')});
  const mx=Math.max(.01,...iz.map(t=>Math.max(...t.z))),bir=li.querySelector('.birge'),tm=li.querySelector('time');
  const ciz=()=>{const p=pl.now()/dur;tm.textContent=`${vaxt(pl.now())} / ${vaxt(dur)}`;bir.textContent=T(pl.mode==='h'?'dayan':'birge');
    iz.forEach(t=>{const on=pl.mode===t.k;t.b.setAttribute('aria-pressed',on);t.b.setAttribute('aria-label',T(on?'dayan':'cal',T(t.ad)));t.cv.setAttribute('aria-valuenow',Math.round(pl.now()));dalga(t.cv,t.z,mx,p,t.c)})};
  const pl=new Pleyer(bufs,dur,ciz);bir.onclick=()=>pl.play('h');
  iz.forEach(t=>{t.b.onclick=()=>pl.play(t.k);
    t.cv.onclick=e=>{const q=t.cv.getBoundingClientRect();pl.seek(Math.max(0,Math.min(1,(e.clientX-q.left)/q.width)))};
    t.cv.onkeydown=e=>{const d={ArrowLeft:-5,ArrowRight:5}[e.key];if(d){e.preventDefault();pl.seek(Math.max(0,Math.min(1,(pl.now()+d)/dur)))}}});
  li.yaz=()=>{li.querySelector('small').textContent=T(r2.ep==='webgpu'?'kart':'pros',vaxt(r2.ms/1000));iz.forEach(t=>{t.el.querySelector('strong').textContent=T(t.ad);t.cv.setAttribute('aria-label',T('movqe',T(t.ad)));const m=t.el.querySelector('.yukle'),w=t.el.querySelector('.wav');if(!m.disabled)m.textContent=T('mp3');w.title=T('wavT');w.setAttribute('aria-label',T('wavA',T(t.ad)))});ciz()};li.yaz();
  new ResizeObserver(ciz).observe(li);ciz();
}
$('#sec').onclick=()=>inp.click();inp.onchange=()=>{elave(inp.files);inp.value=''};
let der=0;const fayldir=e=>e.dataTransfer?.types.includes('Files');
addEventListener('dragenter',e=>{if(fayldir(e)){der++;bed.classList.add('ustunde')}});
addEventListener('dragleave',e=>{if(fayldir(e)&&--der<=0){der=0;bed.classList.remove('ustunde')}});
addEventListener('dragover',e=>{if(fayldir(e)){e.preventDefault();bax(e)}});
addEventListener('drop',e=>{if(!fayldir(e))return;e.preventDefault();der=0;bed.classList.remove('ustunde');elave(e.dataTransfer.files)});
function bax(e){const b=bed.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height*.3,d=Math.hypot(x,y)||1,k=Math.min(18,d/14);$('#bebek').style.transform=`translate(${x/d*k}px,${y/d*k}px)`}
addEventListener('pointermove',bax,{passive:true});
const dilb=$('#dil');function yaz(){tercume();dilb.textContent=dil()==='az'?'English':'Azərbaycanca';dilb.lang=dil()==='az'?'en':'az';yazIzah();document.querySelectorAll('#netice li').forEach(l=>l.yaz?.())}
dilb.onclick=()=>{setDil(dil()==='az'?'en':'az');yaz()};yaz();
addEventListener('beforeunload',e=>{if(busy)e.preventDefault()});
