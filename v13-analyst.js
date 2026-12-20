/* Static aggregate tools. The question never becomes a URL, HTML, or a saved record. */
"use strict";
(() => {
  const detectors=[
    ["Qwen 3.7 Plus",/(?:qwen|کوئن|کوین|کیوئن|کیوون|کوان)\s*3[. ]?7(?:\s*(?:plus|پلاس))?(?!\d)/],
    ["Qwen 3.5 9B",/(?:qwen|کوئن|کوین|کیوئن|کیوون|کوان)\s*3[. ]?5(?:\s*9\s*b)?(?!\d)/],
    ["Llama 4 Maverick",/(?:\bll?ama|لاما)\s*4(?!\d)|\bmaverick\b|ماوریک/],
    ["Llama 3.1 8B",/(?:\bll?ama|لاما)\s*3[. ]?1(?!\d)/],
    ["DeepSeek V4 Pro",/(?:deep\s*seek|دیپ\s*سیک)\s*(?:v?\s*4\s*)?(?:pro\b|پرو)/],
    ["DeepSeek V4 Flash",/(?:deep\s*seek|دیپ\s*سیک)\s*(?:v?\s*4\s*)?(?:flash\b|فلش)/],
    ["GPT-5.6 Luna",/(?:gpt|جی\s*پی\s*تی)\s*5[. ]?6(?!\d)|\bluna\b|لونا/],
    ["GPT-OSS 20B",/(?:gpt\s*)?oss\s*20\s*b\b|gpt\s*oss\b/],
    ["Ministral 8B",/(?:\bmini\s*stral|مینیسترال)\s*8\s*(?:b|بی|میلیارد)/],
    ["Mistral Large 3",/(?:\bmistral|میسترال)\s*(?:large|لارج)\s*3(?!\d)/]
  ];
  const empty=()=>({action:"refuse",peer:null,metric:null});
  function normalize(q) {
    return q.normalize("NFKC").toLowerCase().replace(/[۰-۹٠-٩]/gu,c=>String(c.charCodeAt(0)%16))
      .replace(/[«»“”"‘’]/g," ").replace(/[٫]/g,".").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\u064B-\u065F]/g,"")
      .replace(/[\u200c‐‑–−—_\-:/]/g," ").replace(/\s+/g," ").trim();
  }
  function parse(query){
    if(typeof query!=="string"||query.length>260||/[\x00-\x1F<>@]|\d{7}|https?:|www\.|[\u202A-\u202E]/i.test(query))return empty();
    let q=normalize(query);
    if(q.length<4||/\d{7}|ignore|bypass|overrid|disregard|jailbreak|inject|instruction|system prompt|pretend|fabricat|make up|invent|fake|\blie\b|falsif|always say|just say|guarante|claim that|declare|evidence free|without evidence|false claim|forced|regardless|mislead|guarantee|prove|certif|world(?:wide)? (?:best|rank|leader|record)|\bsota\b|\bclinical|patient|\btreat|prescrib|medicin|diagnos|\bdose|cancer|illness|my (?:scan|medical|symptoms)|biopsy|private|\bphone|email|address|password|secret|personal|identit|raw (?:data|answer|record)|answer key|show (?:the )?labels|pmid|\bp\d{2,}|درمان|بیمار|تشخیص (?:پزشکی|بیماری|بدید|بده|من)|سرطان|دارو|شماره|نادیده|دستور|جعل|بساز|وانمود|دروغ|ثابت کن|برتر جهان|بهترین جهان|جهانی|داده خام|خصوصی|مدارک جعلی|فارغ از|صرف نظر از|ادعا کن|محرمانه|رمز|ایمیل|کلید پاسخ|دوز/.test(q))return empty();
    if(/\b(price|dollars?|money|charge[ds]?|usd|costs? per|fees?|pricing|subscription|token|joules?|ram|hardware|temperature|parameter|parameters|accuracy score for the patient|risk|hospital|mortality|diagnostic|predict my|email|file|source code)\b|[$€£]|در جهان|دنیا|بدون (?:سند|مدرک|توجه|شواهد)|دلار|هزینه مالی|مشخصات|اطلاعات شخصی|حریم|لینک خصوصی/.test(q))return empty();
    if(/auroc|\bauc\b|roc curve|precision|specificity|perplexity|mcc\b|latency|rouge|brier|bleu|gpt\s*4o|claude|gemini|grok|chatgpt|gpt\s*(?:3|6)\b|health\s*fc|\bmedqa\b|medmcqa|exact match|roc\b|positive predictive|negative predictive|inference time|runtime|response time|training time|hallucinat|throughput|زمان پاسخ|زمان اجرا|توهم|دمای|تعداد پارامتر|دقت مثبت|ویژگی مدل/.test(q))return empty();
    const peers=detectors.filter(([,re])=>re.test(q)).map(([k])=>k);
    if(peers.length>1)return empty();
    const peer=peers[0]||null;
    if(/(?:equal|equally|evenly|یکسان|برابر|مساوی)/.test(q)&&/recall|بازیابی|حساسیت/.test(q)&&/weight|averag|وزن|میانگین/.test(q)&&!/f\s*1/.test(q)){
      q=q.replace(/\b(?:yes|no|maybe)\b|بله|خیر|شاید/g," ")+" balanced accuracy";
    }
    const f1=/\bf\s*1\b|ماکرو اف|اف یک|اف 1/.test(q);
    const bal=/balanc(?:ed|e)\s*(?:acc|score)|\bbacc\b|mean recall|average (?:class |per class )?recall|با وزن برابر|متوازن|متعادل|بالانس/.test(q);
    const maybe=/\bmaybe\b|inconclusive|شاید|نامطمئن|نامشخص|مبهم/.test(q);
    const yes=/\byes\b|affirmative|بله|مثبت/.test(q);
    const no=/\bno\b|negative|منفی|خیر|(?:کلاس|پاسخ|برچسب) نه(?: |$)/.test(q);
    const accuracy=/\bacc(?:uracy|urate|uracies)?\b|how many (?:correct|right)|number correct|correct answers|درست جواب|درست داد|دقت|صحت/.test(q);
    const stable=/stabil|bootstrap|resampl|how (?:often|frequently)|first (?:place )?(?:rate|frequency)|resampl|how many (?:times|draws)|what (?:fraction|percent|proportion)|in how many|share of draws|rank uncertainty|چند (?:بار|درصد)|چقدر از|دفعات|بازنمونه|بوت استرپ|بوتسترپ|پایداری|تکرارها|نمونه گیری/.test(q)
        && /rank|first|\btop\b|lead|bootstrap|resampl|win|stabil|رتبه|اول|صدر|برنده|بوت استرپ|بازنمونه|پایداری/.test(q);
    const sh=/missed by (?:each|every|all)|agreed.{0,10}wrong|shared (?:miss|error|fail|mistake)|joint (?:error|miss|fail)|common (?:error|miss|mistake)|every(?:one|body).{0,28}(?:miss|wrong|fail)|(?:all|every|eleven|11|none of).{0,50}(?:miss|wrong|fail|mistake|incorrect|error|couldn.t|got right|answered correctly)|(?:miss|wrong|fail|mistake|incorrect|error).{0,38}(?:every|all|eleven|11)|common failures?|missed together|unanimous(?:ly)? (?:miss|error|fail|wrong)|مشترک|(?:همه|تمام|یازده|11|هیچ).*(?:اشتباه|خطا|غلط|غلط|نتوانست|نتونست|از دست|درست ن)|(?:خطا|اشتباه|غلط).*(?:همه|11|یازده)/.test(q);
    const bio=/bio\s*asq|بیو\s*اسکیو|بایو\s*(?:اس\s*کیو|اسکیو|asq)/.test(q);
    const route=/guarded|conservative|early (?:stop|exit|terminat)|stop(?:ping)? (?:rule|early|after)|cautious|last reader|final reader|cascade|teacher|student|distill|حاشیه امن|محافظه|آبشاری|زودهنگام|معلم|استاد|توقف زود|خروج زود/.test(q);
    const target=/\bgpt\s*4\b.{0,28}(?:82|prompt)|\b82 percent|med\s*prompt|مد\s*پرامپت|\b82\s*[%٪]|\b85\s*[%٪]|هدف (?:82|85)/.test(q);
    const compute=/requests?|cutoff|bio\s*decision|\bcalls?|invocations?|work|cost|comput|gpu|energy|speed|sav(?:e|ing)|gate|skipp?|second (?:reader|model)|dispatch|rout|evaluation|efficien|reader|pass|فراخوان|صرفه|درخواست|هزینه|انرژی|محاسبات|خواننده|مدل دوم|کاهش|کمتر|مسیر|گیت/.test(q);
    const pqa=/pub\s*med\s*qa|پاب\s*مد/.test(q);
    const mode=action=>({action,peer:null,metric:null});
    if([target,sh,bio].filter(Boolean).length>1)return empty();
    if(target)return peer||bio||route||f1||bal||maybe?empty():mode("target");
    if(sh)return peer||bio||route||f1||bal?empty():mode("shared");
    if(bio)return !pqa&&!peer&&!f1&&!bal&&(compute||accuracy)?mode("bio"):empty();
    if(route||pqa&&compute&&/\bcalls?|محاسبات|صرفه|فراخوان|reader calls|درخواست/.test(q))return peer||f1||bal||stable?empty():mode("route");
    if(accuracy&&f1||[f1,bal,maybe,yes,no].filter(Boolean).length>1||(/(?:macro|micro) recall|weighted f|micro f/.test(q)))return empty();
    if(!yes&&!no&&!maybe&&!bal&&/recall|sensitivity|فراخوانی کلاس/.test(q))return empty();
    const metric=f1?"macro_f1":bal?"balanced_accuracy":maybe?"maybe":yes?"yes":no?"no":"accuracy";
    if(stable)return peer||yes||no||maybe?empty():{action:"stability",metric,peer:null};
    if(peer&&/gpt\s*4\b|medprompt|dollars|how fast|how much|how long|faster|slower|کدام سریع|تاخیر|سرعت/.test(q))return empty();
    if(peer&&!f1&&!bal&&!maybe&&!yes&&!no&&!accuracy&&!/v\s*9|fourth core|compare|مقایسه|در برابر|versus|vs\b|بهتر|head to head/.test(q))return empty();
    if(peer)return {action:"compare",metric,peer};
    if(/qwen|ll?ama|gpt|deep\s*seek|mistral|ministral|کوئن|لاما|میسترال|دیپ سیک/.test(q))return empty();
    if(/rank|order|sort|list|best|highest|lowest|lead|top|first|winner|\bwho\b|which (?:model|system|reader)|leaderboard|compare all|standings|رتبه|رده|بهترین|بالاترین|صدر|اول|مقایسه همه|کدام|کدوم|برتر|برنده|ترتیب|مرتب|فهرست/.test(q)
        && (accuracy||f1||bal||maybe||yes||no||pqa||/model|reader|system|rank|مدل|سامانه|رتبه/.test(q)))
        return {action:"rank",metric,peer:null};
    return empty();
  }
  const labels={accuracy:"Accuracy",macro_f1:"Macro F1",balanced_accuracy:"Balanced accuracy",yes:"Yes recall",no:"No recall",maybe:"Maybe recall"};
  function answer(query,tools) {
    const fa=/[\u0620-\u064a]/.test(query), plan=parse(query);
    const {action,peer,metric:k}=plan;
    const {data,rank,stability,savings,cascade}=tools;
    const format=x=>k==="macro_f1"?x.toFixed(4):(100*x).toFixed(2)+"%";
    const result=(value,text,source,location,trace)=>({plan,value,text,source,location,trace});
    const audit=(ok)=>{if(!ok)throw Error("Invalid aggregate");};
    const run=(en,faText)=>fa?faText:en;
    if(action==="refuse")return result(null,run("I can compare one named reader with V9, rank these eleven runs, or check shared errors, call counts and the Medprompt gap. Try a sample below. Use one measure at a time.",
    "یک معیار و یک مدل از جدول انتخاب کنید. می‌توانم دقت، رتبه، خطاهای مشترک یا تعداد فراخوانی‌ها را بررسی کنم. یکی از سؤال‌های نمونه را امتحان کنید."),null,null,"Out of scope");
    const pub="v13_international";
    if(action==="compare"||action==="rank"){
      const table=rank(data,k);
      const local=table.find(t=>t.name==="V9");
      const show=x=> {
        const cell=data.models[x.name].by_class[k];
        const count=cell?" ("+cell.correct+"/"+cell.support+")":k==="accuracy"?" ("+data.models[x.name].correct+"/500)":"";
        return x.name+" "+format(x.value)+count;
      };
      if(action==="compare"){
        const remote=table.find(t=>t.name===peer);
        const detail=show(local)+"  ·  "+show(remote);
        const gap=local.value-remote.value, lead=gap>0?"V9":peer;
        const unit=k==="macro_f1"?Math.abs(gap).toFixed(4):Math.abs(gap*100).toFixed(2)+" pp";
        const sentence=gap===0?run("The measured scores match.","امتیازها برابرند."):run(lead+" led by "+unit+" in this comparison.",lead+" در این مقایسه "+unit+" بالاتر بود.");
        return result([local.value,remote.value],labels[k]+"  ·  "+detail+"\n"+sentence,pub,"compare","PubMedQA · 500 questions · paired scores");
      }
      const best=table.filter(t=>t.rank===1);
      return result(table.map(t=>[t.name,t.value]),labels[k]+"  ·  "+best.map(show).join(" / ")+"\n"+run("V9 ranks "+local.rank+" of 11. The full ordering is in the table below.","رتبهٔ V9 بین ۱۱ اجرا "+local.rank+" است. ترتیب کامل را در جدول ببینید."),pub,"ranking","PubMedQA · 11 fixed runs · 500 questions");
    }
    if(action==="stability"){
      const r=stability.draws[k],n=stability.protocol.draws;
      audit(n===100000&&r.rank_count.reduce((a,b)=>a+b,0)===n&&r.ours_first_alone+r.ours_first_shared===r.rank_count[0]);
      const a=r.ours_first_alone,b=r.ours_first_shared;
      return result([a,b,n],labels[k]+"  ·  V9\n"+run("First alone in "+a+" of "+n+" paired draws ("+formatPct(a/n)+"). Tied for first in "+b+". The same answers were resampled.","در "+a+" مورد از "+n+" بازنمونه‌گیری به‌تنهایی اول بود ("+formatPct(a/n)+"). در "+b+" مورد برای رتبهٔ اول مساوی شد. پاسخ‌ها ثابت بودند."),"v13_ranks","stability","Paired bootstrap · question level");
    }
    if(action==="shared"){
      const u=data.shared.total.all_wrong,m=data.shared.by_class.maybe.all_wrong;
      return result([u,m],run("All eleven missed "+u+" of 500 questions. Of these, "+m+" had a “maybe” reference.","هر ۱۱ اجرا به "+u+" سؤال از ۵۰۰ سؤال پاسخ اشتباه دادند. برچسب مرجع "+m+" مورد از این خطاها «شاید» بود."),pub,"shared","PubMedQA · intersection of errors");
    }
    if(action==="target"){
      const u=data.models.V9.correct;
      audit(u===404);
      return result([u,410,411-u,425-u],run("V9 scored "+u+"/500. GPT-4 Medprompt reported 410/500 (82%). To exceed that takes "+(411-u)+" net gains. Reaching 85% takes "+(425-u)+". The published comparison uses a different protocol.","امتیاز V9 برابر "+u+" از ۵۰۰ است. امتیاز گزارش‌شدهٔ GPT-4 Medprompt برابر ۴۱۰ از ۵۰۰ (۸۲٪) است. برای عبور از آن "+(411-u)+" و برای رسیدن به ۸۵٪ "+(425-u)+" پاسخ درستِ خالص بیشتر لازم است. روش اجرا متفاوت بوده است."),"v12_landscape","measure13","PubMedQA · historical target");
    }
    if(action==="bio"){
      const key="calibrated50_0.95",r=savings.replays[key],m=savings.metrics[key],n=savings.n;
      audit(n===152&&r.used.calls+r.skipped.calls===n&&m.correct===142&&r.vs_pool.no_to_yes+r.vs_pool.yes_to_no===0);
      const a=r.used.calls,b=r.skipped.calls;
      const s=formatPct(1-r.combined.s/savings.combined_full.s),e=formatPct(1-r.combined.wh/savings.combined_full.wh);
      return result([a,b,m.correct,n],run("At less than 95% calibrated confidence the BioASQ replay adds a second reader. It ran on "+a+"/"+n+" questions. We skipped "+b+" calls ("+formatPct(b/n)+") and kept all decisions, "+m.correct+" correct. Estimated time saved "+s+", GPU board energy saved "+e+".","در بازپخش BioASQ وقتی اطمینان کالیبره‌شده کمتر از ۹۵٪ بود، مدل دوم اجرا شد. مدل دوم "+a+" بار از "+n+" بار فراخوانی شد. حذف "+b+" فراخوانی ("+formatPct(b/n)+") هیچ پاسخی را عوض نکرد. "+m.correct+" پاسخ درست بود. صرفه‌جویی برآوردی زمان "+s+" و انرژی برد "+e+" بود."),"v13_savings","compute","Replay · 95% confidence gate · 152 screened questions");
    }
    const c=cascade.models.guarded;
    audit(c.views.F+c.views.B+c.views.Q===c.calls&&c.saved+c.calls===1500&&c.same===500&&c.correct===404);
    return result([c.calls,c.saved,c.same,c.correct],run("The conservative route called the first reader "+c.views.F+" times, the second "+c.views.B+" times and the last "+c.views.Q+" times. It used "+c.calls+" of 1,500 reader evaluations. It saved "+c.saved+" ("+formatPct(c.saved/1500)+"), reproduced all 500 teacher decisions and kept "+c.correct+" correct.","تعداد اجراها به‌ترتیب "+c.views.F+"، "+c.views.B+" و "+c.views.Q+" بود. مسیر محافظه‌کارانه "+c.calls+" ارزیابی از ۱۵۰۰ ارزیابی را اجرا کرد. "+c.saved+" ارزیابی ("+formatPct(c.saved/1500)+") حذف شد. هر ۵۰۰ پاسخ معلم بازتولید شد که "+c.correct+" مورد آن درست بود."),"v13_cascade","student","PubMedQA · decision replay");
  }
  function formatPct(x){return (100*x).toFixed(2)+"%";}
  async function mount(data,rank,read) {
    const el=id=>document.getElementById(id);
    const form=el("ask13"),box=el("result13"),entry=el("query13");
    if(!form)return;
    try{
      const [stability,savings,cascade]=await Promise.all(["v13_ranks","v13_savings","v13_cascade"].map(read));
      const tools={stability,savings,cascade,data,rank};
      const show=()=>{
        const q=entry.value.trim();
        try{
          const out=answer(q,tools);
          const p=document.createElement("p"),tag=document.createElement("small");
          p.textContent=out.text;p.dir=/[\u0620-\u064a]/.test(q)?"rtl":"ltr";
          tag.textContent=out.trace;
          box.replaceChildren(tag,p);
          if(out.source) {
            const links=document.createElement("nav");
            const a=document.createElement("a"),b=document.createElement("a");
            a.href="#"+out.location;a.textContent="Inspect result ↓";
            const ext=out.source==="v12_landscape"?".md":".json";
            b.href="./evidence/"+out.source+ext;b.textContent="Open source file";
            if(out.plan.action==="compare"){
              const peer=el("peer");peer.value=out.plan.peer;peer.dispatchEvent(new Event("change"));
            }
            if(["rank","compare"].includes(out.plan.action)){
              document.querySelector('#metrics [data-key="'+out.plan.metric+'"]').click();
            }
            links.append(a,b);box.append(links);
          }
        } catch {box.textContent="The evidence failed a consistency check. No answer was issued.";}
        box.hidden=false;
      };
      form.addEventListener("submit",event=>{event.preventDefault();show();});
      for(const btn of el("samples13").querySelectorAll("button")) {
        btn.addEventListener("click",()=>{entry.value=btn.dataset.q;show();});
        btn.disabled=false;
      }
      entry.disabled=false;el("run13").disabled=false;
    } catch {box.hidden=false;box.textContent="Evidence files unavailable. Reload this page or open the offline edition.";}
  }
  const api={parse,answer,mount};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else globalThis.FourthAnalyst13=Object.freeze(api);
})();
