/* CardScan v2.2 upgrade for v2.1: automatic multilingual OCR and combined names. */
(()=>{'use strict';
const byId=id=>document.getElementById(id);
function init(){
 const lang=byId('lang'),details=byId('details');
 if(!lang||!details||!window.Tesseract){console.warn('CardScan v2.2 requires CardScan v2.1');return;}
 lang.value='eng+jpn+kor';
 const selector=lang.closest('label');if(selector)selector.style.display='none';
 // All three OCR models run locally. This avoids a language-selection step.
 const originalCreateWorker=Tesseract.createWorker.bind(Tesseract);
 Tesseract.createWorker=function(langs,oem,options,...rest){return originalCreateWorker('eng+jpn+kor',oem,options,...rest)};
 function merge(){
  const name=byId('name'),localName=byId('localname'),company=byId('company'),localCompany=byId('localcompany');
  if(!name||!localName||!company||!localCompany)return;
  const append=(main,secondary)=>{
   let a=main.value.trim(),b=secondary.value.trim();
   if(b && !a.includes(b))main.value=a?a+' '+b:b;
   secondary.value='';
  };
  append(name,localName);append(company,localCompany);
 }
 const hiddenName=byId('localname')?.closest('label'),hiddenCompany=byId('localcompany')?.closest('label');
 if(hiddenName)hiddenName.style.display='none';if(hiddenCompany)hiddenCompany.style.display='none';
 let lastVisible=false;
 new MutationObserver(()=>{const visible=details.style.display==='block';if(visible&&!lastVisible)queueMicrotask(merge);lastVisible=visible}).observe(details,{attributes:true,attributeFilter:['style']});
 // Original scan fills the form immediately before revealing Step 2.
 const footer=document.querySelector('footer');if(footer)footer.innerHTML=footer.innerHTML.replace(/CardScan v2\.1/g,'CardScan v2.2');
 document.querySelectorAll('header span').forEach(el=>{if(el.textContent.trim()==='v2.1')el.textContent='v2.2'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
