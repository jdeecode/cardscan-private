/* CardScan v2.3: on-device multilingual name/company extraction enhancement for v2.1+ */
(()=>{'use strict';const $=id=>document.getElementById(id);
function init(){const lang=$('lang'),details=$('details');if(!lang||!details||!window.Tesseract){console.warn('CardScan v2.3 requires the multilingual CardScan application');return}
lang.value='eng+jpn+kor';if(lang.closest('label'))lang.closest('label').style.display='none';for(const id of ['localname','localcompany']){let el=$(id);if(el?.closest('label'))el.closest('label').style.display='none'}
const original=Tesseract.createWorker.bind(Tesseract);Tesseract.createWorker=function(_langs,oem,opts,...rest){return original('eng+jpn+kor',oem,opts,...rest)};
const native=/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/,latin=/[A-Za-z]/;
const legal=/(?:\b(?:pvt|private|limited|ltd|llp|inc|corp|corporation|company|co\.?|industries|industrial|manufacturing|engineering|technologies|technology|solutions|enterprises|group|motors|electronics|chemical|steel|automation)\b|株式会社|有限会社|合同会社|주식회사|유한회사|㈜|주식)/i;
const roles=/(?:manager|director|engineer|president|executive|officer|consultant|founder|sales|marketing|head of|chief|ceo|cfo|cto|department|division|business development|部長|課長|社長|代表|取締役|팀장|부장|대표|이사|과장|사장)/i;
const labels=/^(?:name|full name|company|organization|designation|title|mobile|phone|tel|email|web|address|fax)\s*[:：-]\s*/i;
const contact=/(?:@|www\.|https?:|\b(?:email|e-mail|mobile|mob|tel|phone|fax|website|web|address)\b|\+?\d[\d\s().-]{7,}\d)/i;
function clean(x){return x.replace(labels,'').replace(/[|•·]+/g,' ').replace(/\s{2,}/g,' ').trim()}
function extract(){let raw=$('raw')?.value||'';let lines=raw.split(/\r?\n/).map(clean).filter(x=>x.length>=2&&x.length<110);let oldName=$('name')?.value.trim()||'',oldCompany=$('company')?.value.trim()||'',oldNativeName=$('localname')?.value.trim()||'',oldNativeCompany=$('localcompany')?.value.trim()||'';
const tokens=s=>s.split(/\s+/).filter(Boolean);
function nameScore(x,i){let t=tokens(x),score=0;if(contact.test(x)||legal.test(x)||roles.test(x)||/[0-9]{3}/.test(x))return -100;
if(native.test(x)&&!latin.test(x)){if(x.length>=2&&x.length<=14)score+=5;else score-=5;if(/^[\uac00-\ud7af]{2,5}$/.test(x))score+=5;if(/^[\u3400-\u9fff]{2,6}(?:\s[\u3400-\u9fff]{1,5})?$/.test(x))score+=5;if(/[\u3040-\u30ff]/.test(x))score+=1}
else if(latin.test(x)){if(t.length>=2&&t.length<=4)score+=7;else if(t.length===1)score+=1;else score-=4;if(/^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3}$/.test(x))score+=5;if(/^[A-Z][A-Z]+(?:\s+[A-Z][A-Z]+){1,3}$/.test(x))score+=3;if(/\b(?:Mr|Ms|Mrs|Dr)\.?\s/i.test(x))score+=3;if(x.length>42)score-=6}
if(i<6)score+=2;if(x===oldName)score+=2;if(/\b(?:road|street|floor|building|park|city|india|japan|korea|pune|mumbai|seoul|tokyo)\b/i.test(x))score-=10;return score}
function companyScore(x,i){let score=0;if(contact.test(x)||roles.test(x))return -100;if(legal.test(x))score+=14;if(x===oldCompany)score+=3;if(x===oldNativeCompany)score+=3;if(i<5)score+=2;if(/^[A-Z][A-Z &.-]{3,}$/.test(x))score+=2;if(x.length>65)score-=4;if(x.length<3)score-=5;if(/\b(?:road|street|floor|building|city|india|japan|korea|pune|mumbai)\b/i.test(x))score-=8;return score}
const scored=lines.map((text,i)=>({text,i,n:nameScore(text,i),c:companyScore(text,i)}));
function best(key,filter,minimum){return scored.filter(z=>filter(z.text)&&z[key]>=minimum).sort((a,b)=>b[key]-a[key]||a.i-b.i)[0]?.text||''}
let enName=best('n',x=>latin.test(x)&&!native.test(x),5)||(!native.test(oldName)?oldName:'');let localName=best('n',x=>native.test(x)&&!latin.test(x),5)||oldNativeName;
let enCompany=best('c',x=>latin.test(x)&&!native.test(x)&&x!==enName,5)||oldCompany;let localCompany=best('c',x=>native.test(x)&&x!==localName,8)||oldNativeCompany;
// Keep bilingual values together; never append a company to the person's name.
const join=(a,b)=>{a=(a||'').trim();b=(b||'').trim();return a&&b&&!a.includes(b)?a+' '+b:a||b};
if(enName&&enName===enCompany)enCompany=oldCompany!==enName?oldCompany:'';
if(localName===localCompany)localCompany='';
if($('name'))$('name').value=join(enName,localName);
if($('company'))$('company').value=join(enCompany,localCompany);
if($('localname'))$('localname').value='';if($('localcompany'))$('localcompany').value='';
}
let wasVisible=details.style.display==='block';new MutationObserver(()=>{const visible=details.style.display==='block';if(visible&&!wasVisible)queueMicrotask(extract);wasVisible=visible}).observe(details,{attributes:true,attributeFilter:['style']});
const footer=document.querySelector('footer');if(footer)footer.innerHTML=footer.innerHTML.replace(/CardScan v2\.[12]/g,'CardScan v2.3');document.querySelectorAll('header span').forEach(x=>{if(/^v2\.[12]$/.test(x.textContent.trim()))x.textContent='v2.3'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();})();
