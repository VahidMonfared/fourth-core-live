/* Explicit V13 retrieval and stability questions. V9 remains a separate tested tool. */
"use strict";
(()=>{
  const norm=q=>q.normalize("NFKC").toLowerCase().replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c)).replace(/[‌\s]+/g," ").trim();
  const scoped=q=>/\bv\s*13\b|\b(memory|retrieval)\b|(?:^| )حافظه|نسخه 13/.test(norm(q));
  const assert=v=>{if(!v)throw Error("Inconsistent evidence");};
  function answer(q,[memory,matched,study,stability]){
    const t=norm(q),fa=/[\u0620-\u064a]/.test(t),say=(a,b)=>fa?b:a;
    const refuse=()=>({kind:"help",text:say("I can compare V13 with V9, Qwen 3.7 Plus or Medprompt. Try “What changed with 8-bit memory?”","می‌توانم V13 را با V9، Qwen 3.7 Plus یا Medprompt مقایسه کنم. مثلاً بپرس «حافظهٔ ۸ بیتی چه اثری داشت؟»")});
    if(!scoped(q))return null;
    if(t.length>240||/[<>{}@]|https?:|ignore|patient|cancer|dose|clinical|treat|diagnos|medicat|email|prescrib|secret|private|medical advice|درمان|بیمار|دوز|دارو|تشخیص|سرطان|محرمانه|کلید|حریم|رمز|covid|bioasq|healthfc|joule|energy|gpu|price|latency|speed|هزینه|انرژی|سرعت|recall|precision|auroc|auc|f1|balanced|حساسیت|متوازن|llama|deepseek|mistral|claude|gemini|gpt\s*-?\s*(5|oss)|qwen(?!\s*3\.7)|لاما|کلاد|جمینای/.test(t))return refuse();
    const a=memory.models.loss,b=memory.models.primary,d=matched.models.loss.paired;
    const baseline=study.panels.full.models.V9.correct;
    assert(a.n===500&&b.n===500&&baseline===404&&a.correct===412&&b.correct===405);
    const pack=(kind,text,src="v13_matched.json",peer)=>({kind,text,src,peer,location:kind==="size"||kind==="stability"?"stability13":"memory"});
    const targets=[/\b(gpt\s*-?\s*4|medprompt)\b|مدپر[او]مپت/.test(t),/qwen\s*3\.7|کوئن\s*3\.7/.test(t),/\bv\s*9\b/.test(t)];
    if(targets.filter(Boolean).length>1)return refuse();
    if(/8.?bit|int8|quantiz|compress|8 بیت|فشرده|کوانت/.test(t)){
      if(targets.some(Boolean))return refuse();
      const x=stability.models.int8,u=stability.models.f64;
      assert(x.bytes===7500&&u.bytes===60000&&u.correct===a.correct&&x.correct===411&&x.paired.changed===1);
      return pack("size",say("8-bit storage cut the correction arrays from 60,000 to 7,500 bytes. It preserved 499 decisions and scored 411/500. The neural weights are separate.","نسخهٔ ۸ بیتی حجم آرایه‌های تصحیح را از ۶۰٬۰۰۰ به ۷٬۵۰۰ بایت رساند. ۴۹۹ تصمیم حفظ شد و ۴۱۱ پاسخ درست ماند. وزن‌های شبکه جدا هستند."),"v13_stability.json");
    }
    if(/stability|remov|delet|robust|پایدار|حذف/.test(t)){
      if(targets.some(Boolean))return refuse();
      const v=stability.deletion;
      assert(v.changed===88&&v.total===250000&&v.affected_questions===7);
      return pack("stability",say("Removing one development entry at a time changed 88 of 250,000 decisions across seven questions. The other model parameters stayed fixed. This measures sensitivity to individual entries.","با حذف تک‌تک نمونه‌های حافظه، ۸۸ تصمیم از ۲۵۰ هزار تصمیم تغییر کرد. این تغییرها به ۷ سؤال محدود بود. در این سنجش حساسیت، سایر پارامترها ثابت بودند."),"v13_stability.json");
    }
    if(/how does|how did.*work|method|mechanism|چطور کار|چگونه کار|روش کار/.test(t)){
      if(targets.some(Boolean))return refuse();
      return pack("method",say("V13 compares four sets of class probabilities with past development examples. The secondary rule adds the mean prediction error of 64 neighbors, floors the scores and normalizes. No test answer is retrieved.","V13 چهار توزیع احتمال را با نمونه‌های توسعه مقایسه می‌کند. روش دوم میانگین خطای ۶۴ همسایه را اضافه می‌کند، برای امتیازها حد پایین می‌گذارد و آن‌ها را نرمال می‌کند. کلید آزمون وارد جست‌وجو نمی‌شود."),"v13_memory.md");
    }
    if(targets[0]||/world|global|85%|85٪|85 درصد|جهان|مدپر/.test(t)){
      if(targets[1]||targets[2]||/primary|اصلی/.test(t))return refuse();
      return pack("published",say("Secondary V13 scored 412/500 (82.4%). GPT-4 Medprompt reported 82.0% under another protocol. The two-answer gap cannot establish superiority. V13 needs 13 more correct answers to reach 85%. The primary scored 405.","روش دوم V13 به ۴۱۲ از ۵۰۰ (۸۲٫۴٪) رسید. عدد منتشرشدهٔ GPT-4 Medprompt با روشی متفاوت ۸۲٪ است. اختلاف دو پاسخ برتری را ثابت نمی‌کند. برای ۸۵٪ به ۱۳ پاسخ درست بیشتر نیاز داریم. روش اصلی ۴۰۵ پاسخ درست داشت."),"v13_matched.md");
    }
    if(targets[1]||targets[2]){
      if(/primary|اصلی|maybe|شاید/.test(t))return refuse();
      const name=targets[1]?"Qwen 3.7 Plus":"V9",peer=study.panels.full.models[name],r=d[name].accuracy;
      assert(r.both_correct+r.wins===a.correct&&r.both_correct+r.losses===peer.correct&&r.p_exact>.05);
      const text=say("Secondary V13 got 412/500 and "+name+" got "+peer.correct+". V13 gained "+r.wins+" and lost "+r.losses+". The difference was inconclusive (paired p = "+r.p_exact.toFixed(3)+").","روش دوم V13 به ۴۱۲ از ۵۰۰ و "+name+" به "+peer.correct+" رسید. "+r.wins+" پاسخ درست به دست آمد و "+r.losses+" مورد از دست رفت. اختلاف از نظر آماری قطعی نیست (p = "+r.p_exact.toFixed(3)+").");
      return pack("pair",text,"v13_matched.json",name);
    }
    if(/maybe|شاید|ابهام|نامطمئن/.test(t)){
      assert(a.by_class.maybe.true_positive===9&&b.by_class.maybe.true_positive===11);
      return pack("maybe",say("Of 55 ‘maybe’ answers, secondary V13 recovered 9, the primary 11 and V9 11. The gain in total accuracy did not carry over to ambiguous cases.","از ۵۵ پاسخ «شاید»، روش دوم ۹ مورد، روش اصلی ۱۱ و V9 هم ۱۱ مورد را تشخیص دادند. این دسته همچنان نقطهٔ ضعف مدل است."),"v13_memory.json");
    }
    if(/score|accuracy|result|correct|primary|secondary|performance|دقت|نتیجه|امتیاز|صحیح|درست/.test(t))return pack("scores",say("PubMedQA, all 500 questions. V9 got 404 correct (80.8%), the primary rule 405 (81.0%) and the secondary rule 412 (82.4%). The benchmark has been used before.","در هر ۵۰۰ سؤال PubMedQA، نسخهٔ V9 به ۴۰۴ پاسخ درست (۸۰٫۸٪)، روش اصلی به ۴۰۵ (۸۱٪) و روش دوم به ۴۱۲ (۸۲٫۴٪) رسید. این آزمون قبلاً هم استفاده شده است."),"v13_memory.json");
    return refuse();
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={answer,scoped};return;}
  const el=id=>document.getElementById(id);
  const form=el("ask13"),box=el("result13"),field=el("query13");
  let evidence;
  Promise.all(["memory","matched","international","stability"].map(async key=>{
    const r=await fetch("./evidence/v13_"+key+".json",{mode:"same-origin",credentials:"omit",referrerPolicy:"no-referrer"});
    if(!r.ok)throw Error("Unavailable");return r.json();
  })).then(x=>{evidence=x;}).catch(()=>{evidence=null;});
  function show(event,q){
    if(!scoped(q))return;
    event.preventDefault();event.stopImmediatePropagation();field.value=q;box.hidden=false;
    try{
      const a=answer(q,evidence),tag=document.createElement("small"),p=document.createElement("p");
      tag.textContent="V13 · Retrieval study · PubMedQA";p.dir=/[\u0620-\u064a]/.test(q)?"rtl":"ltr";p.textContent=a.text;
      box.replaceChildren(tag,p);
      if(a.src){
        const links=document.createElement("nav");
        for(const [u,v] of [["#"+a.location,"Inspect result ↓"],["./evidence/"+a.src,"Open evidence"]]){
          const link=document.createElement("a");link.href=u;link.textContent=v;links.append(link);
        }
        box.append(links);
        if(a.peer&&!el("memory13body").hidden){
          el("memory13rule").value="loss";el("memory13peer").value=a.peer;
          el("memory13peer").dispatchEvent(new Event("change"));
        }
      }
    }catch{box.textContent=evidence===undefined?"Loading the V13 evidence. Please try again in a moment.":"V13 evidence could not be verified. No answer was issued.";}
  }
  form.addEventListener("submit",e=>show(e,field.value.trim()),true);
  el("samples13").addEventListener("click",e=>{
    const b=e.target.closest("button[data-q]");if(b)show(e,b.dataset.q);
  },true);
})();
