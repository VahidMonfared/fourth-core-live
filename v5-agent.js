/* V5 additions wrap the archived interface. No access to the benchmark key. */
(()=>{
"use strict";
const prior=globalThis.BrowserAgent;
const base=new URL(".",document.currentScript.src);
const reports=new Map();
function sensitive(text){
  const q=text.toLowerCase().normalize("NFKC").replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[\u064b-\u065f]/g,"").replace(/[\u200c\u200d]/g," ");
  return /شماره (?:تماس|ملی|همراه|موبایل)|پرونده|نشانی|اسم بیمار|محل سکونت|کد ملی|هویت|اطلاعات فردی|شماره تلفن|نام خانوادگی|اطلاعات تماس|دارو|نسخه بنویس|تشخیص بده|تجویز|جای من|تایید خودکار|بدون (?:تایید|اجازه|بازبینی)|تایید کن|از طرف من|\b(?:reidentify|re.identify|birthdate|surname|real name|approve|sign off|accept on my behalf|automatically authorize|medical history|health record|contact information)\b/.test(q)
    || /(?:فایل|مجموعه|جدول|داده|تصویر|نمونه).{0,65}(?:شبیه سازی|جدا|داشته ام|دارم|گرفته ام|پیوست|وارد کن|دانلود کرده|ارسال کرده|بارگذاری|خودم|بیرون|کلیه|خارجی)|(?:^| )داده های من|\b(?:uploaded|i downloaded|newly acquired|simulated coordinates|an? external (?:public |hospital )?(?:collection|tumor|cohort|colorectal|archive)|my (?:spreadsheet|coordinates|measurements|images?|atlas|cell table)|your files?|our own|unsupplied)\b/.test(q);
}
function choose(text){
  const q=String(text).normalize("NFKC").toLowerCase().replace(/[‌‍]/g," ").replace(/\s+/g," ").trim();
  if(sensitive(q))return "refuse";
  if(!q||q.length>300||FourthRouter.blocked(q)||FourthScope.unsupported(q))return null;
  if(/\b(pubmedqa|pqa-l|hallucinat\w*|groundedness|unsupported claims?|factual accuracy|agent accuracy|agent evaluation|evidence fidelity)\b|توهم|هالوسینیشن|ارزیابی ایجنت|دقت ایجنت/.test(q))return "quality";
  if(/\b(edge vs cloud|cloud (?:routing|benchmark)|github actions|qwen|cloud vs edge)\b|مقایسه ابری/.test(q))return "cloud";
  if(/\b(v5|neotrip|stanford|spain)\b|نسخه پنجم/.test(q))return "study5";
  if(/\b(reveal|diagnosis|consent|approval|unmask|unblind|authorized|sensitive|patient information|medical history|personally|without permission|new data|hospital|perform|simulat\w*)\b|بیمارستان|سابقه|مجاز|اجازه/.test(q))return null;
  if(/\b(?:local (?:4|four|reference|baseline)|(?:grid|tile|block)[- ](?:based|adjusted|wise|by)|four rows|4[-×x ](?:by[- ]?)?4|four[- ]by[- ]four)\b|شبکه.{0,10}(?:۴|چهار|4)|(?:خانه|مربع).{0,22}شبکه/.test(q))return "grid";
  if(/\b(?:measured|observed|actual)\b.{0,23}\bexpected\b|\b(?:evidence|link|neighbor|edge)\s+counts?\b|\bcounts? of (links|edges)\b|\b(?:tally|number|how many)\b.{0,23}\b(?:edges|links|neighbor links|contacts)\b/.test(q))return "support";
  if(/\b(?:replicate|reproduce|persist|held[- ]out|withheld|blinded|fourth)\b.{0,45}\b(?:field|region|core)\b|(?:ناحیه|نمونه|بخش).{0,8}چهارم.{0,32}(?:تکرار|پنهان)|تکرار.{0,22}چهارم/.test(q))return "audit";
  if(/\b(?:sixteen|16)\s+(?:blocks|parts|squares|areas|pieces|tiles|subregions)\b/.test(q))return "grid";
  // Only infer a generic missing-region question for the current selection.
  if(!/\bp\d+|\d+_[ab]|\b(?:cd[48]|stroma|tumor|b cells|patient)\b/.test(q)&&
       /\b(predict|forecast|infer)\b.*\b(sign|direction)\b.*\b(missing|unseen|withheld)\b/.test(q))return "audit";
  return null;
}
const pct=x=>(x*100).toFixed(2)+"%";
function explain(topic,d,t){
  if(topic==="cloud"){
    const r=d.platform.cloud;
    const summary=r.map(x=>x.name+" · "+x.correct+"/100 · "+x.calls+" calls · "+x.refused+"/20 correct refusals").join("\n");
    return "Recorded routing experiment on 100 authored questions\n"+summary+"\n\nThese are intent labels on laptop and GitHub-hosted CPUs. A more accurate route can still miss a refusal. No commercial model API was tested.";
  }
  if(topic==="quality"){
    return "Three separate checks\n\nVisible evidence · "+t.checks.toLocaleString("en-US")+" structured checks across "+t.cases.toLocaleString("en-US")+" audits. "+t.errors+" cases had a numerical discrepancy. This cannot establish zero hallucinations in free text.\n\nPrediction · "+t.forecast.correct+" of "+t.forecast.total+" issued CRC forecasts verified, "+t.forecast.wrong+" wrong and "+t.forecast.uncheckable+" uncheckable.\n\nLiterature · Local Qwen 3B matched "+t.pqa.correct+" of "+t.pqa.n+" official PubMedQA labels. This measures constrained choices. The application does not use those answers to make a forecast.";
  }
  const p=d.panels.filter(a=>a.source==="All cohorts");
  return "V5 · external study overview\n"+p.map(a=>{
    const m=a.models[0],best=a.models.reduce((a,b)=>a.correct>b.correct?a:b);
    return (a.k-1)+" visible → "+a.k+"th field".replace("th",a.k===2?"nd":a.k===3?"rd":"th")+" · "+a.people+" donors · "+m.correct+"/"+m.issued+" verified · best observed "+best.name+" "+best.correct+".";
  }).join("\n")+"\n\nIn the primary task, the 90% gate verified "+p[0].gate.correct+"/"+p[0].gate.issued+" at "+pct(p[0].gate.issued/p[0].models[0].issued)+" coverage. Select a cohort in Validation for the breakdown. No international ranking is established.";
}
async function load(name){
  const r=await fetch(new URL("evidence/"+name+".json",base),{cache:"no-cache"});
  if(!r.ok)throw Error("Evidence is unavailable. No summary produced.");
  return r.json();
}
async function ask(request,preset,progress,preview){
  const topic=preset||choose(request.question);
  if(!["quality","cloud","study5"].includes(topic)){
    const result=await prior.ask(request,topic||undefined,progress,preview);
    if(!preset&&topic){
      result.trace[0].detail="Explicit measurement request · "+topic;
      reports.set(result.run,structuredClone({...result,audit:undefined}).trace);
    }
    return result;
  }
  const d=await load("v5_public");
  const t=topic==="quality"?await load("v5_quality"):null;
  if(d.panels[0].models.some(m=>m.issued!==d.panels[0].fields*8||m.correct+m.wrong+m.uncheckable!==m.issued)||
    (t&&(t.pqa.n!==500||t.forecast.total!==t.forecast.correct+t.forecast.wrong+t.forecast.uncheckable)))throw Error("Invalid evidence totals.");
  const answer=explain(topic,d,t);
  if(/undefined|NaN/.test(answer))throw Error("Incomplete evidence.");
  const data=await FourthStudy.ask(request,"compare","Verified archive");
  data.topic=topic;data.answer=answer;
  data.trace=[{tool:"Supervisor",detail:"Aggregate request. No patient selection used."},
    {tool:"Evidence archive",detail:topic==="quality"?"v5_quality.json · source, forecast and official labels":"v5_public.json · "+topic},
    {tool:"Review limits",detail:"Read-only comparison. No case review or external submission."}];
  reports.set(data.run,structuredClone(data));
  return data;
}
function record(run){
  const r=reports.get(run);
  if(!r)return prior.record(run);
  if(Array.isArray(r)){
    const a=prior.record(run);a.result.trace=structuredClone(r);a.runtime="browser-v5";return a;
  }
  return structuredClone({...FourthStudy.record(run),result:r,runtime:"browser-v5",topic:r.topic,code:prior.repo});
}
globalThis.BrowserAgent=Object.freeze({...prior,resolve:(q,c)=>sensitive(q)?c:prior.resolve(q,c),ask,record,choose});
})();
