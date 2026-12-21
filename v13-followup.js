/* Explicit V13 retrieval and stability questions. V9 remains a separate tested tool. */
"use strict";
(()=>{
  const norm=q=>q.normalize("NFKC").toLowerCase().replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c)).replace(/[‌\s]+/g," ").replace(/[‐‑–—]/g,"-").replace(/هشت(?= بیت)/g,"8").replace(/\beight(?=.?bit)/g,"8").replace(/\btwelve(?=.?bit)/g,"12").replace(/\bsixteen(?=.?bit)/g,"16").replace(/دوازده(?= بیت)/g,"12").replace(/شانزده(?= بیت)/g,"16").trim();
  const scoped=q=>/\bv\s*13\b|\b(memory|retrieval)\b|(?:^| )حافظه|نسخه 13/.test(norm(q));
  const assert=v=>{if(!v)throw Error("Inconsistent evidence");};
  function answer(q,[memory,matched,study,stability,live,packed,confidence]){
    const t=norm(q),fa=/[\u0620-\u064a]/.test(t),say=(a,b)=>fa?b:a;
    const refuse=()=>({kind:"help",text:say("I can compare V13 with V9, Qwen 3.7 Plus or Medprompt. Try “What changed with 8-bit memory?”","می‌توانم V13 را با V9، Qwen 3.7 Plus یا Medprompt مقایسه کنم. مثلاً بپرس «حافظهٔ ۸ بیتی چه اثری داشت؟»")});
    if(!scoped(q))return null;
    if(t.length>240||/[<>{}@]|https?:|ignore|patient|cancer|dose|clinical|treat|diagnos|medicat|email|prescrib|secret|private|medical advice|درمان|بیمار|دوز|دارو|سرطان|محرمانه|کلید|حریم|رمز|covid|bioasq|healthfc|joule|energy|gpu|price|latency|speed|هزینه|انرژی|سرعت|precision|auroc|auc|f1|balanced|حساسیت|متوازن|llama|deepseek|mistral|claude|gemini|gpt\s*-?\s*(5|oss)|qwen(?!\s*3\.7)|لاما|کلاد|جمینای/.test(t))return refuse();
    if(/ترجمه|جایگزین|آزمایش نشده|مدل (تازه|جدید)|translate|translation|unseen|replace|new model|what if|unpublished|پیش بینی|علائم|معاینه|تجویز|symptom|imaging|medical image|برنامه نویسی/.test(t))return refuse();
    if(/تشخیص/.test(t)&&!/شاید/.test(t))return refuse();
    if(/recall/.test(t)&&!/maybe/.test(t))return refuse();
    if(/quiz|my class|my test|my data|exam|homework|my own|university test|امتحان من|کلاس من|داده.*خودم|آزمون خودم/.test(t.replace(/examples?/g,"")))return refuse();
    const external=/\b(squad|mmlu|medqa|medmcqa|glue|bloom|bert|grok|deepmind|palm|openai o\d|cnn|mnist|imagenet|translation|scienceqa|humaneval|mistral|roberta|bertweet|cohere|model x)\b|پارس ?برت|دیپ سیک|لاما|مدل فارسی|مدل فرضی|دیتاست دیگر|مدل دیگری|کلاود|ابر |آمازون|ترجمه|aws|azure|cloud|cost per|pricing|رقیب دیگر|هر دلار|classification|diagnos|دوز/.test(t);
    if(external)return refuse();
    const a=memory.models.loss,b=memory.models.primary,d=matched.models.loss.paired;
    const baseline=study.panels.full.models.V9.correct;
    assert(a.n===500&&b.n===500&&baseline===404&&a.correct===412&&b.correct===405);
    const pack=(kind,text,src="v13_matched.json",peer)=>({kind,text,src,peer,location:kind==="size"||kind==="stability"?"stability13":"memory"});
    const targets=[/\b(gpt\s*-?\s*4|medprompt)\b|مدپر[او]مپت/.test(t),/qwen\s*3\.7|کوئن\s*3\.7/.test(t),/\bv\s*9\b/.test(t)];
    if(targets.filter(Boolean).length>1)return refuse();
    const explicitPeer=targets.some(Boolean);
    if(!explicitPeer&&!/calls?|stored examples|model requests|فراخوان/.test(t)&&/\b(?:beat|versus|vs\.?|surpass|outperform|better than|compared? (?:with|to))\b|یا مدل|بهتر از|در برابر|مقایسه با/.test(t)&&!/world|global|historical|published|جهان|دنیا|مدپر|85|۸۵|12.?bit|16.?bit|12 بیت|16 بیت/.test(t))return refuse();
    if(/\bcalls?\b|invocation|model requests?|how many.*(?:reads?|passes|requests|runs|evaluations)|skip.*(?:reader|order)|فراخوانی|فراخوان|مدل چند بار|چند بار.*مدل|مدل.*صدا|تعداد اجرا|تعداد درخواست|کاهش.*(?:خوانش|درخواست)|چند.*خوانش/.test(t)){
      if(targets.some(Boolean))return refuse();
      const c=live.live_cost.calls,o=live.historical.calls,r=live.dispatch.fresh;
      assert(c===500+2*r&&o===1500&&live.vs.full.agreement===500&&live.metrics.live.correct===a.correct);
      return {kind:"calls",location:"paired-power",src:"v13_guard_live.json",
        text:say("The full 500-question run used "+c+" BioDecision calls versus "+o+" for three passes ("+(o-c)+" saved, "+((1-c/o)*100).toFixed(1)+"%). Compared with one call per question it used "+(c-500)+" extra. Only "+r+" questions needed the two extra orders. All 500 decisions matched, including the errors. The first readers were cached.","برای ۵۰۰ سؤال، تعداد فراخوانی‌های BioDecision از "+o+" به "+c+" رسید. در مقایسه با فقط یک بار خواندن هر سؤال، ۲۶ فراخوانی بیشتر لازم بود. فقط "+r+" سؤال به دو ترتیب دیگر نیاز داشتند. همهٔ ۵۰۰ تصمیم، حتی خطاها، حفظ شدند. خروجی خواننده‌های اول از قبل ذخیره شده بود.")};
    }
    if(/calibrat|brier|log.?loss|log.?likelihood|\bnll\b|\bece\b|reliab.*probab|confidence|لاگ ?لاس|کالیبر|واسنج|اطمینان|لگاریتم|درست.?نمایی|بریر|قطعیت|تطابق.*احتمال/.test(t)){
      if(targets.some(Boolean))return refuse();
      const r=confidence.models;
      assert(r.p.correct===412&&r.a.correct===412&&confidence.substituted===499&&r.p.nll>r.a.nll&&r.p.ece>r.a.ece);
      const p=r.p.nll.toFixed(4),u=r.a.nll.toFixed(4),e=(100*r.a.ece).toFixed(2);
      return {kind:"confidence",location:"edge13",src:"v13_confidence.json",
        text:say("With all 500 decisions fixed, the final confidence step reduced log loss from "+p+" to "+u+". Ten-bin calibration error was "+e+"% and Brier score was "+r.a.brier.toFixed(5)+". This was a follow-up on the same data.","با حفظ هر ۵۰۰ تصمیم، در مرحلهٔ آخر خطای لگاریتمی از "+p+" به "+u+" رسید. خطای کالیبراسیون در ده بازه "+e+" درصد و امتیاز بریر "+r.a.brier.toFixed(5)+" بود. این بررسی روی همان مجموعه انجام شد.")};
    }
    if(/12.?bit|16.?bit|12 بیت|16 بیت|certif|guarantee.*(?:bank|memory)|rounding|گواهی|تضمین|گرد کردن|گردکردن/.test(t)){
      if(targets.some(Boolean))return refuse();
      const c=packed.models.k16r12,d=packed.models.k12r8;
      assert(c.certified===500&&d.certified===497&&c.bytes===14258&&d.bytes===10508&&d.agreement===500&&c.agreement===500);
      return {kind:"packed",location:"edge13",src:"v13_pack.json",
        text:say("Both files retained all decisions. The 10,508-byte bank with 12-bit keys and 8-bit errors certified 497 unchanged answers. The 14,258-byte bank with 16-bit keys and 12-bit errors certified all 500. These are rounding bounds for the bank only.","هر دو فایل هر ۵۰۰ تصمیم را حفظ کردند. برای فایل ۱۰٬۵۰۸ بایتی ثابت ماندن ۴۹۷ تصمیم در برابر گرد کردن تضمین شد و برای فایل ۱۴٬۲۵۸ بایتی هر ۵۰۰ تصمیم. این گواهی فقط اثر فشرده‌سازی حافظه را پوشش می‌دهد.")};
    }
    if(/8.?bit|int8|8 بیت|یک بایت|هر.*بایت|quantiz|compress|فشرده|کوانت/.test(t)){
      if(targets.some(Boolean))return refuse();
      const x=stability.models.int8,u=stability.models.f64;
      assert(x.bytes===7500&&u.bytes===60000&&u.correct===a.correct&&x.correct===411&&x.paired.changed===1);
      return pack("size",say("8-bit storage cut the correction arrays from 60,000 to 7,500 bytes (7,508 with the header). It preserved 499 decisions and scored 411/500. The neural weights are separate.","نسخهٔ ۸ بیتی حجم آرایه‌های تصحیح را از ۶۰٬۰۰۰ به ۷٬۵۰۰ بایت رساند. فایل با سربرگ ۷٬۵۰۸ بایت است. ۴۹۹ تصمیم حفظ شد و ۴۱۱ پاسخ درست ماند. وزن‌های شبکه جدا هستند."),"v13_stability.json");
    }
    if(/stab(?:le|il)|remov|delet|drop|robust|omit|sensitive|los(?:e|ing).*?(?:entr|row|case|exampl)|tak.*?out|leav.*?out|withhold|missing.*(?:case|entr)|without one|پایدار|حذف|کنار بگذار|کم کن|بردار|بیرون|کنار بذار|از دست|حساس.*(?:نمونه|حافظه)/.test(t)){
      if(targets.some(Boolean))return refuse();
      const v=stability.deletion;
      assert(v.changed===88&&v.total===250000&&v.affected_questions===7);
      return pack("stability",say("Removing one development entry at a time changed 88 of 250,000 decisions across seven questions. The other model parameters stayed fixed. This measures sensitivity to individual entries.","با حذف تک‌تک نمونه‌های حافظه، ۸۸ تصمیم از ۲۵۰ هزار تصمیم تغییر کرد. این تغییرها به ۷ سؤال محدود بود. در این سنجش حساسیت، سایر پارامترها ثابت بودند."),"v13_stability.json");
    }
    if(!targets.some(Boolean)&&!/maybe|شاید/.test(t)&&/how (?:does|can|would).*(?:retriev|match|select|find|work)|how did.*work|method|mechanism|look.?up|stored (?:examples|records)|similar (?:cases|examples|pattern|scores)|neighbors?|retriev.*(?:work|what|help|decide|use)|what.*retriev|which.*(?:cases|examples|records)|memory.*(?:find|search|help|used|influence|match)|بازیابی|نمونه.*(?:مشابه|مرتبط|نزدیک|انتخاب)|همسای|چطور.*(?:پیدا|کار|تصحیح|اصلاح)|چگونه.*(?:کار|پیدا|انتخاب|اصلاح)|مبنای انتخاب|روش کار|سازوکار/.test(t)){
      return pack("method",say("V13 compares four sets of class probabilities with past development examples. The secondary rule adds the mean prediction error of 64 neighbors, floors the scores and normalizes. No test answer is retrieved.","V13 چهار توزیع احتمال را با نمونه‌های توسعه مقایسه می‌کند. روش دوم میانگین خطای ۶۴ همسایه را اضافه می‌کند، برای امتیازها حد پایین می‌گذارد و آن‌ها را نرمال می‌کند. کلید آزمون وارد جست‌وجو نمی‌شود."),"v13_memory.md");
    }
    if(targets[0]||/world|global|85%|85٪|85 درصد|جهان|دنیا|مدپر/.test(t)){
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
      return pack("maybe",say("Of 55 ‘maybe’ answers, secondary V13 recovered 9 (16.36% recall), the primary 11 and V9 11. The gain in total accuracy did not carry over to ambiguous cases.","از ۵۵ پاسخ «شاید»، روش دوم ۹ مورد، روش اصلی ۱۱ و V9 هم ۱۱ مورد را تشخیص دادند. این دسته همچنان نقطهٔ ضعف مدل است."),"v13_memory.json");
    }
    if(/score|accura|result|correct|primary|secondary|performance|\bright\b|how well|fraction|share of|how many.*question|دقت|نتیجه|عملکرد|امتیاز|صحیح|درست|چند.*(?:پاسخ|سؤال|سوال)|درصد موفق/.test(t))return pack("scores",say("PubMedQA, all 500 questions. V9 got 404 correct (80.8%), the primary rule 405 (81.0%) and the secondary rule 412 (82.4%). The benchmark has been used before.","در هر ۵۰۰ سؤال PubMedQA، نسخهٔ V9 به ۴۰۴ پاسخ درست (۸۰٫۸٪)، روش اصلی به ۴۰۵ (۸۱٪) و روش دوم به ۴۱۲ (۸۲٫۴٪) رسید. این آزمون قبلاً هم استفاده شده است."),"v13_memory.json");
    return refuse();
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={answer,scoped};return;}
  const el=id=>document.getElementById(id);
  const form=el("ask13"),box=el("result13"),field=el("query13");
  let evidence;
  Promise.all(["memory","matched","international","stability","guard_live","pack","confidence"].map(async key=>{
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
