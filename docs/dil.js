// Interfeys metnleri / interface text
const M={
en:{bas1:'Feed me a song',alt1:'I split it into vocals and music. Your file never leaves your device.',vokal:'Vocals',musiqi:'Music',sec:'Choose file',bura:'or drop it here',rejim:'Separation mode',suret:'Fast',deqiq:'Precise',dayandir:'Cancel',model:'Separation model: Kim Vocal 2 by Kimberley Jensen from the Ultimate Vocal Remover community',
 izahS:'Good enough for most songs',izahD:'For loud music. Takes about 3 times longer',deq:n=>`about ${n} min left`,san:n=>`about ${n} sec left`,novbede:'waiting',ayrilir:'separating',acilir:'opening file',mYuk:'downloading model',mHaz:'preparing model',bas:'starting',son:'finishing',
 eOxu:n=>`${n} could not be opened. Use an MP3 WAV M4A OGG or MP4 file.`,eUzun:n=>`${n} is longer than 30 minutes. Cut it into parts and add them again.`,eModel:'The model did not download. Check your connection and add the file again. If you run Hamham on your computer keep the START window open.',eBasqa:(n,e)=>`${n} could not be separated. Close other tabs and try again. (${e})`,eMp3:'The MP3 could not be made. Press again or download the WAV.',
 birge:'Play both',dayan:'Stop',cal:x=>`Play ${x}`,movqe:x=>`${x} position`,mp3:'Download MP3',hazirlanir:'Preparing',wavT:'Uncompressed 24 bit file',wavA:x=>`Download ${x} as WAV`,kart:v=>`Separated in ${v} on the graphics card`,pros:v=>`Separated in ${v} on the processor`},
az:{bas1:'Səsi ağzıma at',alt1:'Vokalı bir tərəfə musiqini o biri tərəfə ayırıram. Faylın cihazından çıxmır.',vokal:'Vokal',musiqi:'Musiqi',sec:'Fayl seç',bura:'və ya bura at',rejim:'Ayırma rejimi',suret:'Sürətli',deqiq:'Dəqiq',dayandir:'Dayandır',model:'Ayırma modeli: Kim Vocal 2 (Kimberley Jensen və Ultimate Vocal Remover icması)',
 izahS:'Əksər səslər üçün kifayətdir',izahD:'Musiqi güclü olanda seç. Təxminən 3 dəfə uzun çəkir',deq:n=>`təxminən ${n} dəqiqə qaldı`,san:n=>`təxminən ${n} saniyə qaldı`,novbede:'növbədə',ayrilir:'ayrılır',acilir:'fayl açılır',mYuk:'model yüklənir',mHaz:'model hazırlanır',bas:'ayırmağa başlayıram',son:'hazır olur',
 eOxu:n=>`${n} açılmadı. MP3 WAV M4A OGG və ya MP4 faylı at.`,eUzun:n=>`${n} 30 dəqiqədən uzundur. Faylı hissələrə böl və yenidən at.`,eModel:'Model yüklənmədi. İnternetini yoxla və faylı yenidən at. Kompüterdə işlədirsənsə START pəncərəsi açıq qalmalıdır.',eBasqa:(n,e)=>`${n} ayrılmadı. Digər tabları bağla və yenidən yoxla. (${e})`,eMp3:'MP3 hazırlanmadı. Yenidən bas və ya WAV yüklə.',
 birge:'Birlikdə çal',dayan:'Dayan',cal:x=>`${x} çal`,movqe:x=>`${x} mövqeyi`,mp3:'MP3 yüklə',hazirlanir:'Hazırlanır',wavT:'Sıxılmamış 24 bit fayl',wavA:x=>`${x} WAV yüklə`,kart:v=>`Qrafik kart ${v} ərzində ayırdı`,pros:v=>`Prosessor ${v} ərzində ayırdı`}
};
let d=(navigator.language||'').toLowerCase().startsWith('az')?'az':'en';
try{d=localStorage.getItem('hamham-dil')||d}catch{}
if(!M[d])d='en';
export const dil=()=>d;
export const setDil=x=>{d=x;try{localStorage.setItem('hamham-dil',x)}catch{}};
export const t=(k,...a)=>{const v=M[d][k];return typeof v==='function'?v(...a):v};
export const tercume=()=>{document.documentElement.lang=d;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t))};
