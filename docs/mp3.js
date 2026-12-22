// MP3 kodlayici (LAME). 320 kbps.
import {createMp3Encoder} from './vendor/mp3-lame.mjs';
const BOS=1105; // MP3 basda 25 ms gecikme yaradir. Onu kesirik ki montajda ses surusmesin.
let enc;
onmessage=async({data:{id,L,R}})=>{
  try{
    enc??=await createMp3Encoder();enc.configure({sampleRate:44100,channels:2,bitrate:320});
    const out=[],n=L.length,S=44100;
    for(let i=Math.min(BOS,n);i<n+BOS;i+=S){
      let a=L.subarray(i,i+S),b=R.subarray(i,i+S);const len=Math.min(S,n+BOS-i);
      if(a.length<len){const x=new Float32Array(len),y=new Float32Array(len);x.set(a);y.set(b);a=x;b=y}
      out.push(enc.encode([a,b]).slice());
    }
    out.push(enc.finalize().slice());postMessage({id,blob:new Blob(out,{type:'audio/mpeg'})});
  }catch(e){enc=null;postMessage({id,error:String(e)})}
};
