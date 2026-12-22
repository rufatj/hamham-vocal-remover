// Vokal ayirma muherriki. Brauzerin icinde Web Worker kimi isleyir.
import * as ort from './vendor/ort.webgpu.min.mjs';
const NF=7680,HOP=1024,DF=3072,DT=256,CH=HOP*(DT-1),COMP=1.009;
ort.env.wasm.wasmPaths=new URL('./vendor/',import.meta.url).href;
ort.env.logLevel='error';
try{ort.env.webgpu.powerPreference='high-performance'}catch{}

class FFT{
  constructor(n){
    this.n=n;this.st=[];let m=n,s=1;
    for(const r of [4,4,4,4,2,3,5]){
      const q=m/r,wr=new Float64Array(q*r),wi=new Float64Array(q*r);
      for(let p=0;p<q;p++)for(let j=0;j<r;j++){const a=-2*Math.PI*p*j/m;wr[p*r+j]=Math.cos(a);wi[p*r+j]=Math.sin(a);}
      this.st.push({r,m:q,s,wr,wi});m=q;s*=r;
    }
    this.tr=new Float64Array(n);this.ti=new Float64Array(n);
    this.c=[];for(const r of [2,3,4,5]){const c=[],d=[];for(let k=0;k<r;k++){c.push(Math.cos(-2*Math.PI*k/r));d.push(Math.sin(-2*Math.PI*k/r));}this.c[r]=[c,d];}
  }
  run(re,im){ // yerinde duz cevirme. Ters cevirme ucun re ve im yerini deyis.
    let xr=re,xi=im,yr=this.tr,yi=this.ti;
    for(const {r,m,s,wr,wi} of this.st){
      const sm=s*m;
      if(r===4){
        for(let p=0;p<m;p++){
          const b=p*4,w1=wr[b+1],v1=wi[b+1],w2=wr[b+2],v2=wi[b+2],w3=wr[b+3],v3=wi[b+3];
          for(let q=0;q<s;q++){
            const i0=q+s*p,i1=i0+sm,i2=i1+sm,i3=i2+sm,o=q+s*b;
            const ar=xr[i0]+xr[i2],ai=xi[i0]+xi[i2],br=xr[i0]-xr[i2],bi=xi[i0]-xi[i2];
            const cr=xr[i1]+xr[i3],ci=xi[i1]+xi[i3],dr=xi[i1]-xi[i3],di=xr[i3]-xr[i1];
            yr[o]=ar+cr;yi[o]=ai+ci;
            let tr=br+dr,ti=bi+di;yr[o+s]=tr*w1-ti*v1;yi[o+s]=tr*v1+ti*w1;
            tr=ar-cr;ti=ai-ci;yr[o+2*s]=tr*w2-ti*v2;yi[o+2*s]=tr*v2+ti*w2;
            tr=br-dr;ti=bi-di;yr[o+3*s]=tr*w3-ti*v3;yi[o+3*s]=tr*v3+ti*w3;
          }
        }
      }else{
        const [c,d]=this.c[r];
        for(let p=0;p<m;p++)for(let j=0;j<r;j++){
          const w=wr[p*r+j],v=wi[p*r+j],o=s*(r*p+j);
          for(let q=0;q<s;q++){
            let tr=0,ti=0;
            for(let k=0;k<r;k++){const e=(j*k)%r,i=q+s*(p+m*k);tr+=xr[i]*c[e]-xi[i]*d[e];ti+=xr[i]*d[e]+xi[i]*c[e];}
            yr[q+o]=tr*w-ti*v;yi[q+o]=tr*v+ti*w;
          }
        }
      }
      [xr,yr]=[yr,xr];[xi,yi]=[yi,xi];
    }
    if(xr!==re){re.set(xr);im.set(xi);}
  }
}
const fft=new FFT(NF),W=new Float64Array(NF),re=new Float64Array(NF),im=new Float64Array(NF);
for(let i=0;i<NF;i++)W[i]=.5-.5*Math.cos(2*Math.PI*i/NF);
const LEN=NF+HOP*(DT-1),W2=new Float64Array(LEN);
for(let t=0;t<DT;t++)for(let i=0;i<NF;i++)W2[t*HOP+i]+=W[i]*W[i];
const PL=DF*DT;

function stft(l,r){ // l ve r uzunlugu CH. Iki kanal bir kompleks siqnal kimi hesablanir.
  const h=NF/2,out=new Float32Array(4*PL);
  const at=i=>i<0?-i:i>=CH?2*(CH-1)-i:i;
  for(let t=0;t<DT;t++){
    const b=t*HOP-h;
    for(let i=0;i<NF;i++){const k=at(b+i);re[i]=l[k]*W[i];im[i]=r[k]*W[i];}
    fft.run(re,im);
    for(let k=3;k<DF;k++){
      const n=NF-k,o=k*DT+t;
      out[o]=(re[k]+re[n])/2;out[PL+o]=(im[k]-im[n])/2;
      out[2*PL+o]=(im[k]+im[n])/2;out[3*PL+o]=(re[n]-re[k])/2;
    }
  }
  return out;
}
function istft(d){
  const yl=new Float64Array(LEN),yr=new Float64Array(LEN);
  for(let t=0;t<DT;t++){
    re.fill(0);im.fill(0);re[0]=d[t];im[0]=d[2*PL+t];
    for(let k=1;k<DF;k++){
      const o=k*DT+t,a=d[o],b=d[PL+o],c=d[2*PL+o],e=d[3*PL+o],n=NF-k;
      re[k]=a-e;im[k]=b+c;re[n]=a+e;im[n]=c-b;
    }
    fft.run(im,re);
    const s=t*HOP;for(let i=0;i<NF;i++){yl[s+i]+=re[i]*W[i];yr[s+i]+=im[i]*W[i];}
  }
  const h=NF/2,l=new Float32Array(CH),r=new Float32Array(CH);
  for(let i=0;i<CH;i++){const w=Math.max(W2[h+i],1e-8)*NF;l[i]=yl[h+i]/w;r[i]=yr[h+i]/w;}
  return [l,r];
}

// Eyni sinaq girisi ucun prosessorda alinmis duzgun cavablar
const REFI=[3111725,3111455,1538647,1538735,3112134,1538762,1538772,3112391,1538285,3112434,2325493,3111159,1539217,2324780,2325345,1537836],REFV=[2.9977,2.4464,2.3244,2.2326,2.1559,2.0796,1.9862,1.8369,1.7049,1.6307,-1.5352,1.4573,1.3884,-1.3236,-1.2793,1.2395];
let model=null,sess=null,ep='';
async function getModel(){
  if(model)return model;
  // Model 3 hisseye bolunub cunki GitHub brauzerden yuklemede bir fayla 25 MB icaze verir
  const total=66759214,parts=[];let n=0;
  for(let i=0;i<3;i++){
    const res=await fetch(new URL('./model/Kim_Vocal_2.onnx.part'+i,import.meta.url));
    if(!res.ok)throw new Error('MODEL');
    const rd=res.body.getReader();
    for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;postMessage({t:'model',p:Math.min(1,n/total)});}
  }
  if(n!==total)throw new Error('MODEL');
  const wr=await fetch(new URL('./vendor/ort-wasm.gz.bin',import.meta.url));if(!wr.ok)throw new Error('MODEL');
  ort.env.wasm.wasmBinary=await new Response(wr.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const u=new Uint8Array(n);let o=0;for(const p of parts){u.set(p,o);o+=p.length;}
  return model=u;
}
async function open(want){
  const m=await getModel();postMessage({t:'prep'});
  const opt=p=>({executionProviders:[p],freeDimensionOverrides:{batch_size:1},graphOptimizationLevel:'all'});
  if(want!=='wasm'&&self.navigator.gpu){
    try{
      const a=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
      if(a&&!a.isFallbackAdapter&&!a.info?.isFallbackAdapter&&!/swiftshader|basic render/i.test(`${a.info?.architecture} ${a.info?.description}`)){
        sess=await ort.InferenceSession.create(m,opt('webgpu'));ep='webgpu';
        const z=new Float32Array(4*PL);for(let i=0;i<z.length;i+=97)z[i]=Math.sin(i);
        const y=await infer(z);let e=0,q=0;REFI.forEach((k,i)=>{e+=(y[k]-REFV[i])**2;q+=REFV[i]**2});if(!(e<q*.0025))throw 0; // kart yanlis hesablayirsa prosessora kec
        return;
      }
    }catch(e){try{await sess?.release();}catch{}sess=null;}
  }
  ort.env.wasm.numThreads=self.crossOriginIsolated?Math.max(1,Math.min(8,Math.ceil((navigator.hardwareConcurrency||2)/2))):1;
  if((navigator.hardwareConcurrency||0)===2&&self.crossOriginIsolated)ort.env.wasm.numThreads=2;
  sess=await ort.InferenceSession.create(m,opt('wasm'));ep='wasm';
}
async function infer(x){
  const t=new ort.Tensor('float32',x,[1,4,DF,DT]);
  const o=(await sess.run({[sess.inputNames[0]]:t}))[sess.outputNames[0]];
  const d=await o.getData();const c=Float32Array.from(d);o.dispose();t.dispose();return c;
}
async function separate({L,R,precise,force}){
  if(!sess||(force&&force!==ep))await open(force);
  postMessage({t:'start',ep});
  const N=L.length,step=Math.floor(CH*(precise?.5:.75)),half=step;
  let pk=0;for(let i=0;i<N;i++){const a=Math.abs(L[i]),b=Math.abs(R[i]);if(a>pk)pk=a;if(b>pk)pk=b;}
  const g=pk>1e-5?.9/pk:1;
  const vL=new Float32Array(N),vR=new Float32Array(N),ww=new Float32Array(N);
  const win=new Float32Array(CH);for(let i=0;i<CH;i++)win[i]=.5-.5*Math.cos(2*Math.PI*(i+1)/(CH+1));
  const starts=[];for(let i=-half;i<N;i+=step)starts.push(i);
  const l=new Float32Array(CH),r=new Float32Array(CH),t0=performance.now();
  for(let c=0;c<starts.length;c++){
    const s=starts[c];
    for(let i=0;i<CH;i++){const k=s+i,ok=k>=0&&k<N;l[i]=ok?L[k]*g:0;r[i]=ok?R[k]*g:0;}
    const x=stft(l,r);let y=await infer(x);
    if(precise){const nx=x.map(v=>-v),z=await infer(nx);for(let i=0;i<y.length;i++)y[i]=(y[i]-z[i])*.5;}
    const [a,b]=istft(y);
    for(let i=Math.max(0,-s);i<CH&&s+i<N;i++){const k=s+i,w=win[i];vL[k]+=a[i]*w;vR[k]+=b[i]*w;ww[k]+=w;}
    const p=(c+1)/starts.length;
    postMessage({t:'progress',p,left:(performance.now()-t0)/(c+1)*(starts.length-c-1)/1000});
  }
  const mL=new Float32Array(N),mR=new Float32Array(N);
  for(let i=0;i<N;i++){const q=COMP/(Math.max(ww[i],1e-6)*g);vL[i]*=q;vR[i]*=q;mL[i]=L[i]-vL[i];mR[i]=R[i]-vR[i];}
  postMessage({t:'done',vL,vR,mL,mR,ep,ms:performance.now()-t0},[vL.buffer,vR.buffer,mL.buffer,mR.buffer]);
}
onmessage=async e=>{try{await separate(e.data);}catch(err){sess=null;postMessage({t:'error',m:String(err&&err.message||err)});}};
