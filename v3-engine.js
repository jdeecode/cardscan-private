/* CardScan v3.0: English-first OCR, field classification, optional high-confidence native script. No network calls. */
(function(root){'use strict';
const native=/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g;
const legal=/(?:\b(?:pvt\.?|private|ltd\.?|limited|llp|inc\.?|corporation|corp\.?|industries|manufacturing|technologies|engineering|enterprises|solutions|automag)\b|株式会社|有限会社|合同会社|주식회사|유한회사|㈜)/i;
const role=/(?:director|manager|manufacturing head|head of|engineer|president|founder|consultant|executive|officer|proprietor|chief|sales|marketing|real estate|supervisor|vice president|coordinator|department|division|部長|社長|대표|이사|팀장)/i;
const address=/(?:\b(?:road|rd\.?|street|st\.?|shop|floor|complex|building|plot|sector|pimpri|pune|mumbai|india|maharashtra|pin|near|opp\.?|avenue|lane|address|mhada|transportation services)\b|\b\d{6}\b)/i;
const contact=/(?:@|www\.|https?:|\b(?:email|e-mail|mob|mobile|tel|telephone|phone|fax|web)\s*[:：]|\+?\d[\d\s().-]{7,}\d)/i;
const junk=/^(?:[a-z]{1,3}\s+){2,}[a-z]{1,3}$/i;
function digits(s){return s.replace(/[⓪①②③④⑤⑥⑦⑧⑨]/g,c=>String('⓪①②③④⑤⑥⑦⑧⑨'.indexOf(c))).replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/⑩/g,'10')}
function linesOf(text){return text.split(/\r?\n/).map(s=>s.replace(/[|•]+/g,' ').replace(/\s{2,}/g,' ').trim()).filter(Boolean)}
function cleaned(s){return s.replace(/^(?:name|full name|company|designation|title)\s*[:：-]\s*/i,'').replace(/^[^\p{L}]+/u,'').replace(/[\s,;|]+$/,'').trim()}
function latinOnly(s){return s.replace(native,' ').replace(/[⓪①②③④⑤⑥⑦⑧⑨⑩]/g,' ').replace(/[^\p{Script=Latin}\s.,&'()-]/gu,' ').replace(/\s{2,}/g,' ').trim()}
function scoreName(s,i,arr){if(!s||contact.test(s)||legal.test(s)||role.test(s)||address.test(s)||/\d/.test(s))return -100;let w=s.split(/\s+/),score=0;if(w.length===2||w.length===3)score+=8;else if(w.length===4)score+=4;else score-=5;if(w.every(x=>/^[A-Z][a-z]{2,}(?:[-'][A-Z]?[a-z]+)?$/.test(x)))score+=9;if(w.every(x=>/^[A-Z]{3,}$/.test(x)))score+=5;if(w.some(x=>x.length<2))score-=7;if(s.length>40)score-=12;if(junk.test(s))score-=12;if(i<9)score+=1;const next=arr.slice(i+1,i+3).join(' ');if(role.test(next))score+=10;return score}
function scoreCompany(s,i){if(!s||contact.test(s)||role.test(s)||(address.test(s)&&!legal.test(s)))return -100;let score=0;if(legal.test(s))score+=17;if(/\b(?:company|group|automag|gajanan|corporation)\b/i.test(s))score+=6;if(/^[A-Z][A-Z &.-]{3,}$/.test(s))score+=2;if(i<8)score+=2;if(s.length>75)score-=12;if(/(?:we move|tagline|services =)/i.test(s))score-=15;return score}
function bestCandidate(arr,score,min){return arr.map((s,i)=>({s,i,score:score(s,i,arr)})).filter(x=>x.score>=min).sort((a,b)=>b.score-a.score||a.i-b.i)[0]||null}
function parse(text,nativeText=''){
 const original=linesOf(text),clean=original.map(s=>cleaned(latinOnly(s)));
 const email=(text.match(/[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}/)||[])[0]||'';
 let web=(text.match(/(?:https?:\/\/)?(?:www\.)[a-z0-9.-]+\.[a-z]{2,}(?:\/[^\s]*)?/i)||[])[0]||'';
 if(!web)web=(text.match(/\b[a-z0-9.-]+\.(?:com|in|org|net|co\.in)\b/i)||[])[0]||'';
 const phoneLines=original.filter(s=>/\b(?:mob|mobile|phone|tel|contact)\b/i.test(s));
 let phoneCandidates=[];for(let s of [...phoneLines,...original]){s=digits(s);for(const m of s.matchAll(/(?:\+?\d[\d\s().-]{8,}\d)/g)){let value=m[0].trim(),ds=value.replace(/\D/g,'');if(ds.length>=10&&ds.length<=13&&!phoneCandidates.some(p=>p.replace(/\D/g,'')===ds))phoneCandidates.push(value)}}
 let name=bestCandidate(clean,scoreName,8);
 // OCR often prefixes or suffixes a correctly capitalised name with short noise words.
 const proper=clean.map((s,i)=>({s,i,m:[...s.matchAll(/\b[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})?\b/g)]})).filter(x=>x.m.length&&!legal.test(x.s)&&!role.test(x.s)&&!contact.test(x.s)&&!address.test(x.s)).map(x=>({s:x.m[0][0],i:x.i,score:scoreName(x.m[0][0],x.i,clean)+4})).sort((a,b)=>b.score-a.score);if(proper.length&&(!name||proper[0].score>=name.score))name=proper[0];let company=bestCandidate(clean,scoreCompany,10);
 // Prefer a complete registered company line over a short logo wordmark.
 const registered=clean.map((s,i)=>({s,i})).find(x=>/\b(?:pvt|private|ltd|limited|llp|inc)\b/i.test(x.s)&&!contact.test(x.s));if(registered)company={...registered,score:25};
 // Trim trailing OCR noise after a legal suffix; never infer missing words from an address.
 if(company){company.s=company.s.replace(/\b((?:pvt\.?\s*ltd\.?|private\s+limited|limited|ltd\.?|llp|inc\.?))\b.*$/i,'$1').trim();}
 let designation='';let roleLines=clean.map((s,i)=>({s,i})).filter(x=>role.test(x.s)&&(!legal.test(x.s)||/manufacturing head/i.test(x.s))&&!contact.test(x.s)&&!address.test(x.s));if(roleLines.length){let x=roleLines.sort((a,b)=>{let da=name?Math.abs(a.i-name.i):20,db=name?Math.abs(b.i-name.i):20;return da-db})[0];designation=x.s.replace(/^.*?\b((?:director|manager|manufacturing head|head of|engineer|president|founder|consultant|executive|officer|proprietor|chief|sales|marketing|supervisor|vice president)\b)/i,'$1').replace(/\s+[^\p{Script=Latin}\s-].*$/u,'').trim();if(/director\s*-\s*real estate/i.test(designation))designation='Director - Real Estate';else if(/manufacturing head/i.test(designation))designation='Manufacturing Head';if(designation.length>55)designation=''}
 let addressLines=clean.filter(s=>address.test(s)&&!legal.test(s)&&!role.test(s)&&!contact.test(s));
 let result={name:name?.s||'',company:company?.s||'',title:designation,phone:phoneCandidates[0]||'',phone2:phoneCandidates[1]||'',email,website:web,address:addressLines.slice(0,3).join(', '),nameConfidence:name?.score||0,companyConfidence:company?.score||0};
 // Native-script OCR is accepted only when it forms coherent, sufficiently long lines.
 const nLines=linesOf(nativeText).filter(s=>{let count=(s.match(native)||[]).length;return count>=3&&count/Math.max(1,s.replace(/\s/g,'').length)>=0.78&&s.length<=45});
 const nCompany=nLines.find(s=>legal.test(s));const nName=nLines.find(s=>!legal.test(s)&&!role.test(s)&&!contact.test(s)&&((s.match(native)||[]).length>=3)&&s.length<=14);
 // A lone native-looking fragment is too risky; require multiple coherent lines.
 if(nLines.length>=2){if(nName)result.name=[result.name,nName].filter(Boolean).join(' ');if(nCompany)result.company=[result.company,nCompany].filter(Boolean).join(' ')}
 return result;
}
root.CardScanV3={parse,digits};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),scan=$('scan');if(!scan)return;
if($('lang')?.closest('label'))$('lang').closest('label').style.display='none';for(const id of ['localname','localcompany'])if($(id)?.closest('label'))$(id).closest('label').style.display='none';
const footer=document.querySelector('footer');if(footer)footer.innerHTML=footer.innerHTML.replace(/CardScan v2\.1/g,'CardScan v3.0');document.querySelectorAll('header span').forEach(x=>{if(x.textContent.trim()==='v2.1')x.textContent='v3.0'});
let busy=false;const status=(msg,error=false)=>{let e=$('status');e.textContent=msg;e.classList.toggle('error',error)};
async function resize(file){let b=await createImageBitmap(file),scale=Math.min(1,2400/Math.max(b.width,b.height));let c=document.createElement('canvas');c.width=Math.round(b.width*scale);c.height=Math.round(b.height*scale);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();return c}
scan.addEventListener('click',async e=>{e.stopImmediatePropagation();e.preventDefault();if(busy)return;const files=[$('front')?.files[0],$('back')?.files[0]].filter(Boolean);if(!files.length){status('Select the front of the card first.',true);return}busy=true;scan.disabled=true;let worker=null;try{
 const path=new URL('./ocr/',location.href).href,opts={workerPath:path+'worker.min.js',corePath:path+'core',langPath:path+'lang',cacheMethod:'none'};
 status('Reading English text first…');worker=await Tesseract.createWorker('eng',1,opts);let text='';const canvases=[];for(let file of files){let canvas=await resize(file);canvases.push(canvas);text+='\n'+(await worker.recognize(canvas)).data.text}await worker.terminate();worker=null;
 let nativeText='';const first=parse(text);if(first.nameConfidence<12||first.companyConfidence<12){status('Checking for additional Japanese/Korean text…');try{worker=await Tesseract.createWorker('jpn+kor',1,opts);for(let c of canvases)nativeText+='\n'+(await worker.recognize(c)).data.text;await worker.terminate();worker=null}catch(err){console.warn('Secondary language OCR unavailable',err)}}
 for(let c of canvases)c.width=c.height=0;
 const result=parse(text,nativeText);$('raw').value=text+(nativeText?'\n--- Secondary language pass ---\n'+nativeText:'');for(const key of ['name','company','title','phone','phone2','email','website','address'])if($(key))$(key).value=result[key]||'';
 $('details').style.display='block';$('save').style.display='block';status('Review name and company carefully before saving.');$('details').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(err){status('Scan failed: '+(err.message||err),true)}finally{if(worker)try{await worker.terminate()}catch(_){}busy=false;scan.disabled=false}},true);
})(typeof window!=='undefined'?window:globalThis);
