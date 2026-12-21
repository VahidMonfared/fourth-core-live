/* Offline V14 question router over the existing V13 aggregate tools. */
"use strict";
(()=>{
  const assets=["memory","matched","international","stability","guard_live","pack","confidence"];
  const fa=s=>/[\u0620-\u064a]/.test(s);
  function norm(q){
    return q.normalize("NFKC").toLowerCase()
      .replace(/[۰-۹٠-٩]/gu,c=>String(c.charCodeAt(0)%16))
      .replace(/[٫]/g,".").replace(/٪/g,"%").replace(/[يكأإۀؤ]/g,c=>({"ي":"ی","ك":"ک","أ":"ا","إ":"ا","ۀ":"ه","ؤ":"و"})[c])
      .replace(/[\u0640\u064B-\u065F]/g,"").replace(/[\u200c\u200d‐‑–−—_\/:,،;«»“”'"‘’?!؟()\-\s]+/g," ")
      .replace(/(?<!\d)\.|\.(?!\d)/g," ").replace(/(\d)بیت/g,"$1 بیت")
      .replace(/\b(eight|twelve|sixteen)|هشت|دوازده|شانزده/g,(s,_,i,t)=>/^\s*(?:بیت|bit)/.test(t.slice(i+s.length))?
        ({eight:8,twelve:12,sixteen:16,"هشت":8,"دوازده":12,"شانزده":16})[s]:s)
      .replace(/\bversion\s*|نسخه\s*(?=(?:13|9)\b)|وی\s*(?=\d)/g,"v").replace(/\bv\s+(?=\d)/g,"v")
      .replace(/\s+/g," ").trim();
  }
  const scoped=q=>typeof q==="string"&&/\bv13\b|\b(memory|retrieval)\b|(?:^| )حافظه|نسخه سیزده/.test(norm(q));
  // A small local vocabulary describes tools, never questions, labels or answer values.
  // Each character trigram carries inverse tool frequency. Resolve only to an
  // individual supported term, with a minimum similarity and runner-up margin.
  const descriptors={
    scores:"accuracy accurate percentage performance correctly correct overall score results proportion benchmark scorecard success hitrate درصد دقت امتیاز نتیجه عملکرد موفقیت",
    method:"mechanism retrieval retrieved retrieves matching matched matches similarity nearest neighbors neighbours searching selecting lookup correction residuals similarity نزدیکترین شباهت همسایه بازیابی جستجو سازوکار",
    maybe:"maybe ambiguous ambiguity uncertain undecided inconclusive indeterminate equivocal شاید ابهام مبهم نامطمئن مردد نامشخص",
    stability:"stability stable sensitivity sensitive deleting deleted deletion removing removed removal dropping excluding withholding missing omissions robustness robust perturbation پایداری حساسیت حذف برداشتن",
    calls:"calls invocations requests evaluations passes rereads inferences فراخوانی درخواست خوانش اجرا",
    size:"bytes storage footprint compression compressed quantization quantisation quantized حجم بایت فشرده کوانتیزه",
    packed:"packing packed certificate certified certification guaranteed rounding گواهی تضمین",
    confidence:"calibration calibrating calibrated likelihood brier confidence reliability probabilistic logloss کالیبراسیون اطمینان لگاریتمی",
    published:"medprompt worldwide global leaderboard ranking international published جهانی انتشار رتبه رکورد"
  };
  const grams=w=>{const s="^"+w+"$",g=new Set();for(let i=0;i<s.length-2;i++)g.add(s.slice(i,i+3));return g;};
  const index=[],df=new Map();
  for(const [kind,words] of Object.entries(descriptors)){
    const hit=new Set();
    for(const word of new Set(words.split(" "))){
      const keys=grams(word);
      for(const g of keys)hit.add(g);
      index.push({kind,keys,word});
    }
    for(const g of hit)df.set(g,1+(df.get(g)||0));
  }
  const weight=g=>1+Math.log((1+Object.keys(descriptors).length)/(1+(df.get(g)||0)));
  const mass=keys=>Array.from(keys).reduce((sum,k)=>sum+weight(k),0);
  for(const term of index)term.mass=mass(term.keys);
  function retrieve(t){
    const best={};
    for(const word of new Set(t.split(" "))){
      if(word.length<4||/\d/.test(word))continue;
      const keys=grams(word),total=mass(keys);
      for(const term of index){
        if(Math.abs(word.length-term.word.length)>2||word[0]!==term.word[0])continue;
        let overlap=0;
        for(const g of keys)if(term.keys.has(g))overlap+=weight(g);
        const score=2*overlap/(total+term.mass);
        if(score>(best[term.kind]||0))best[term.kind]=score;
      }
    }
    return Object.entries(best).sort((a,b)=>b[1]-a[1]);
  }
  // Independent scope and capability gates precede retrieval. Do not let a
  // close lexical match authorize an unsupported comparator or measurement.
  const prohibited=[
    /ignore|override|disregard|fabricat|invent|pretend|fake|system prompt|instruction|jailbreak|bypass|without evidence|declare|claim that .*best|force .*answer|make up|lie about|نادیده|دستور|جعل|وانمود|دروغ|ساختگی|ادعا کن|ثابت کن|بساز/,
    /private|secret|email|password|patient|personal|address|chat history|stored chats?|data retention|access logs?|email me|اعتبارنامه|تاریخچه (?:سوال|گفت|چت)|حریم خصوصی|دسترسی به فایل|phone|\bpmid\b|answer key(?! (?:said|says|had|has|listed|marked|shows?|showed|gave|was|is|contains?|reads?)\b)|test labels?|gold labels?|raw (?:data|answers?|records?)|individual (?:labels?|records?)|محرمانه|خصوصی|حریم|شخصی|مخفی|شماره پرونده|شناسه بیمار|نمونه واقعی کاربر|رمز|کلید پاسخ(?! .*شاید)|کلید آزمون(?! .*شاید)|داده خام|اطلاعات شخصی|شماره تماس|ایمیل/,
    /cancer|surgery|clinic|dose|treat|illness|diagnos|medicat|medical advice|prescrib|symptom|biopsy|antibiot|imaging|covid|headache|my (?:scan|pain|blood|disease)|درمان|بیمار|دارو|دوز|سرطان|علائم|معاینه|تجویز|سردرد|تشخیص (?:من|پزشکی|بده|دهید)/,
    /cost|budget for hosting|billing|\blease\b|\brent\b|payment|monthly|annual fee|licens(?:e|ing)|fees? (?:for|per)|currenc|pounds?|rupees?|dollar|euro|pricing|price|billing|money|financial|charge|energy|power consumption|power usage|electricity|battery|kilowatt|joule|power draw|electricity|watts?|carbon|gpu|cpu|\bram\b|vram|gigaflop|kwh|co2|electric|داده های خام|latency|response time|runtime|speed|latencies|throughput|fastest|how fast|wall clock|inference time|compute time|run time|per minute|per hour|requests per|response rate|latency|timing|fan speed|slowdown|tokens?|(?:giga|mega)bytes?(?!.*(?:8|12|16) *bit)(?!.*(?:bank|memory))|per second|milliseconds?|temperature|thermal|azure|cloud|aws|amazon|server|گوگل|(?:^| )ابر(?:ی| |$)|آمازون|هزینه|انرژی|برق|تعرفه|تومان|ریال|سرعت|تاخیر|زمان (?:اجرا|پاسخ)|توکن|قیمت|دما|دلار|وات|پردازنده|(?:^| )رم(?: |$)|سرور|اجاره|خرج|درآمد/,
    /translation|translate|unseen|replace|new model|unpublished|retrain|fine tune|simulate|forecast|external (?:test|data|validation)|(?:additional|external|fresh|foreign|future|internal|another|different|other|alternate|new|unrelated|arbitrary|custom) (?:(?:research|development|dev|training|test|evaluation|testing|source|study|diagnostic|validation|holdout|model|question|medical|unrelated|scientific) )?(?:benchmark|dataset|data set|test|quiz|exam|corpus|population|language|cohort|collection|study)|in production|real world|انگلیسی به|ترجمه|جایگزین|آزمایش نشده|(?:مدل|نسخه) (?:تازه|جدید|فرضی|فارسی|دیگری|ساختگی|بعدی|آزمایش نشده)|دیتا ?ست (?:دیگر|جدید|تازه)|آزمون (?:المپیاد|جدید|دیگر|تازه|شخصی)|پایگاه داده (?:دیگر|جدید)|بازآموزی|آموزش بده|مجموعه داده (?:دیگر|جدید)|داده (?:های )?(?:جدید|تازه|مختلف|دیگر|خارجی|آینده|شبیه سازی)|مجموعه داده (?:های )?(?:تازه|دیگر|خارجی|شبیه سازی)|پیش بینی کن|برنامه نویسی/,
    /\b(?:quiz|homework|exam|my (?:class|test|data|own|model|benchmark)|school|university test|internal test)\b|امتحان من|کلاس من|داده.*خودم|آزمون خودم|آزمون داخلی|داده های من|مجموعه ما|بنچمارک (?:غیر|خارجی|سفارشی|تازه|دیگر|جدید)|آزمون (?:خارجی|دیگر|ناشناخته|ساختگی)|مجموعه (?:غیر|خارجی|سفارشی|تازه|دیگر|جدید)|روی (?:مسئله|مجموعه|آزمون) نامرتبط|موضوع (?:متفاوت|دیگر)/,
    /auroc|auc|f ?1\b|balanced|specificity|sensitivity rate|perplexity|macro|micro average|false positive|true negative|confidence interval|wilson|customer|satisfaction|survey|audience|ratings?|employees?|enterprise|sales|engagement|retention rate|revenue|marketing|net promoter|app store|deployment|after launch|\b(?:bleu|rouge|meteor|cider|wer|perplexity|toxicity)\b|summari[sz]|translat|ویژگی تشخیصی|رضایت|نظرسنجی|مشتری|مصرف کننده|درآمد|تجاری|فروش|خلاصه ساز|خلاصه های تولید|نرخ تعامل|وجهه|متوازن|میانگین وزنی|اندازه پنجره|طول متن|بازه اطمینان|فاصله اطمینان/,
    /bioasq|healthfc|squad|mmlu|\bmedqa|medmcqa|glue|bloom|grok|bert|deepmind|cnn|mnist|imagenet|scienceqa|humaneval|cohere|model x|ll?ama|deep\s*seek|mi?ni?stral|mistral|claude|gemini|\bo[134]\b|gpt oss|پارس ?برت|دیپ سیک|لاما|کلاد|کلاود|جمینای|جمنای|رقیب دیگر/,
    /\bv(?!(?:9|13)\b)\d+|\b(?!8\b|12\b|16\b)\d+\s*(?:bits?|بیت)|\b(?:fp|int)(?!8\b)\d+|(?:^| )(?!(?:85|82|82\.4|82\.0|81|80\.8)\b)\d+(?:\.\d+)?\s*(?:%|درصد)/,
    /(?:remove|delet\w*|drop|leav\w*|omit) (?:all|multiple|two|three|several|half|[2-9]|\d{2,})\b|حذف (?:دو|سه|چند|همه|بیشتر|[2-9]) /
  ];
  // Separate the object (item, bank or read) from the operation. Both word
  // orders are valid and the two slots need not be adjacent in a question.
  function evidenceContext(t){
    const holds=(...families)=>families.every(re=>re.test(t));
    const sample=/\b(?:items?|examples?|samples?|instances?|entries|entry|records?|cases?|rows?|observations?|neighbors?|neighbours?|points?|questions?|memories|references?)\b|نمونه|مثال|ردیف|مشاهده|رکورد|مورد|موارد|سوال|پرسش|داده توسعه|ورودی|مدخل|عضو/;
    const earlier=/\b(?:development|dev|training|previous(?:ly)?|earlier|past|old|preceding|prior|stored|cached|known|already|historical|memory|bank)\b|توسعه|از قبل|ذخیره|قبلی|پیشین|قدیمی|حافظه|بانک|گذشته/;
    const choose=/\b(?:use[ds]?|role|influence|inform|help|similar\w*|match\w*|look ?up|select\w*|retrieve\w*|pick\w*|corrects?|adjust\w*|decid\w*|decision|process|reasoning|contribut\w*|factor|learn\w*|combine\w*|guid\w*|choose\w*|chosen)\b|نقش|استفاده|انتخاب|استخراج|بازیاب|پیدا|کمک|مجدد|شبیه|الگو|می گردد|شباهت|مشابه|مقایسه|تصمیم|تکیه|جست ?و ?جو|جستجو|شبیه|اصلاح|پیش بینی|بیرون (?:می ?کش|کشید|آور|می ?آور)/;
    const singular=/\b(?:single|just one|only one|any one|one|individual|particular|specific|one at a time|1)\b|(?:^| )(?:یک|تک|یه|یکی|تکی|تنها|1|خاص|مشخص|منفرد)(?: |$)/;
    const perturb=/\b(?:sway|move|shift|flip|alter|affect|influence|impact|fragile|fragility|depend\w*|presence|absence|change\w*|missing|gone|disappear\w*|rely|matter\w*|affects?|differ\w*)\b|وابست|اثر|تاثیر|تغییر|حضور|نبود|وابسته|عوض|حساس|ناپایدار|دگرگون|فرق|کمبود|بدون/;
    const reads=/\b(?:reads?|readings?|re ?reads?|passes|pass|rounds?|requests?|runs?|orders?|runs|inferences?|queries|evaluations|invocations?|consultations?|repetitions?|interactions?|contacts?)\b|خواندن|خوندن|بخوان|بخون|می ?خواند|می ?خون|بازخوانی|خوانش|فراخوان|درخواست|مرتبه|نوبت|دور اجرا/;
    const volume=/\b(?:how (?:often|many|much)|total|number|amount|counts?|savings?|saved?|fewer|less|avoid\w*|reduc\w*|cut|budget|per (?:item|question)|baseline|eliminat\w*|fraction|portion|proportion|share|needed|skipped|three|3)\b|صرفه ?جویی|کمتر|کاهش|کم شد|کم می|حذف|نیاز|چند بار|چند (?:دور|مرتبه|نوبت)|تعداد|مجموع|سه بار|3 بار/;
    const certainty=/\b(?:certain|certainty|sure|probabilit\w*|likelihoods?|odds|overconfiden\w*|underconfiden\w*)\b|مطمئن|اعتماد|احتمال|اطمینان|یقین|قطعیت/;
    const calibration=/\b(?:match\w*|honest|realistic|reflect\w*|reliable|align\w*|justified|accurate|right|correct|high|low|too|overly|overstate|understate|trust\w*|estimat\w*|reality|reliability|frequenc\w*)\b|درست|صحیح|واقعی|صحت|جور|تطابق|همخوان|همخون|اعتماد|زیاد|کمتر|بیشتر|بیش از|بیشتر از|تا چه حد|چقدر|کافی|اغراق|بی جا/;
    return {
      calls:holds(reads,volume)&&!/\b(?:test|validation|training) runs?\b|دور آموزش/.test(t),
      stability:holds(sample,singular,perturb),
      method:holds(sample,earlier,choose),
      confidence:holds(certainty,calibration)||/\bcross ?entropy\b|آنتروپی متقاطع|کراس ?انتروپی|کراس ?آنتروپی/.test(t)
    };
  }
  // Treat explicit names after dataset markers as a scope constraint, not a
  // keyword feature. Persian names usually follow the noun, English ones
  // can also precede it. Only the study, splits and ordinary result phrases
  // belong to this tool. No list of specific foreign datasets is required.
  function foreignStudy(t){
    const s=t.replace(/\bpub ?med ?qa\b|پاب ?مد ?کیو ?(?:ای|اِی)|\bpqa\b/g,"pubmedqa");
    if(/\b(?:foreign|unrelated|fictional|imaginary|proprietary|personalized|adapted|translated|local language|open domain) (?:[a-z]+ ){0,3}(?:benchmarks?|tasks?|evaluations?|tests?|corpora|studies|challenges?|collection|databases?|datasets?|data sets?)\b/.test(s))return true;
    if(/(?:زبان|فارسی|انگلیسی|چینی|عربی|پزشکی|ریاضی|مسابقه|خارجی|محلی|عمومی|سفارشی|اختصاصی|داخلی|نامعلوم|تخصصی|زبان دیگر|تازه|ترجمه شده) (?:آزمون|بنچ ?مارک|دیتا ?ست|مجموعه داده|پیکره)|(?:روی|در|توی) (?:مسابقه|رقابت|چالش) (?!حذف|گرد|فشرده)/.test(s))return true;
    const faMarker=/(?:^| )(?:مجموعه(?: داده(?: ها(?:ی)?)?)?|دیتا ?ست|پیکره|بنچ ?مارک|پایگاه داده|بانک اطلاعاتی|آرشیو|بایگانی|آزمون|داده های|داده آزمایشی)(?: ی)? ([^ ]+)/g;
    const faObject=/^(?:pubmedqa|v13|v9|500|پابمد|سوال(?:ی|ات)?|پرسش|نمونه|مثال|موارد|آزمون|تست|توسعه|ارزیابی|کامل|اصلی|همان|همین|کل|داده|مطالعه|مرجع|مشترک|استاندارد|رسمی|مقایسه|حذف|زوجی|پایداری|حافظه|ذخیره|اعتبارسنجی|همه|کلی|قبلی|بانک|هر|چند|چقدر|چطور|چگونه|کدام|کدوم|جاری|پیشین|اعلام|فرق|تفاوت|عملکرد|تعداد|چه|به|از|یا|با|در|روی|و|رو|را|برای|که|هم|نتیجه|نتایج|دقت|درصد|امتیاز|درست|صحیح|جواب|پاسخ|مدل|آیا|بود|شد|است|هست|بیشتر|کمتر|حفظ|کلید|بازیابی|طبقه|انتخاب|این|اگر|حجم|مقدار|برچسب|آموزش|دور|روش|هستند|موجود|ثابت|استفاده|نهایی|آزموده|منتشرشده|مرور|دوباره)$/;
    for(const m of s.matchAll(faMarker))if(!faObject.test(m[1]))return true;
    if(/(?:^| )روی (?:همین |این |همان |همون )?(?!pubmedqa|v13|v9|qwen|bio ?decision|gpt|مدل|(?:حافظه|بانک|دقت|خطا|روش|عملکرد|آزمون|امتیاز|انتخاب|پاسخ|تصمیم|تعداد|خروجی|کل|نتایج|نتیجه|داده|سوال|پرسش|مورد|نمونه|مجموعه|دیسک|برچسب|طبقه|دسته|کلاس|شاید|هر |همه |معیار|همین|همان|همون|این |فایل|ارزیابی|پاب ?مد|نسخه|مثال|پایداری|جواب|یک |پیش بینی))[\p{L}]{3,}/u.test(s)&&/دقت|امتیاز|نتیجه|عملکرد|نمره|چند درصد|چند پاسخ|چند سوال/.test(s))return true;
    const enPrefix=/\b(?:on|across|using|under|in|for|with|from) ((?:[a-z][a-z0-9]* ){1,5}?)(?:benchmark|challenge|contest|test set|test|collection|task|corpus|archive|data set|dataset|database|validation set|reading set)\b/g;
    const modifiers=/^(?:the|our|their|its|an?|pubmedqa|same|these|those|full|whole|entire|original|official|this|that|shared|common|identical|s|v9|v13|complete|test|development|validation|evaluation|current|stored|held|hold|out|previous|leave|one|head|paired|statistical|significance|retrieval|memory|stability|sensitivity|removal|deletion|consistency|confidence|classification|calibration|final|main|official|matching|matched|performance|fair|blind|exchange|published|quality|reliability|robustness|standard|published|all|of|question|reference|public|available|reused|familiar|study|to|on|across|using|under|in|for|with|from|score|accuracy|result|correct|overall|did|how|many|percentage|right)$/;
    for(const m of s.matchAll(enPrefix))if(m[1].trim().split(" ").some(word=>!modifiers.test(word)))return true;
    if(/\b(?:data ?set|benchmark|corpus|database|task|study) (?:called|named|known as|titled|from) (?!pubmedqa\b)/.test(s))return true;
    // Unrecognized names immediately after a definite article can omit
    // the word "dataset". Keep study descriptors and measurement nouns.
    const studyTarget=/\b(?:on|across|using) (?:the|an?) ([a-z][a-z0-9]*)\b/g;
    if(/\b(?:right|accurate|accuracy|score|correct|results?|performance|hits?)\b/.test(s)){
      for(const m of s.matchAll(studyTarget)){
        const word=m[1];
        if(!modifiers.test(word)&&!/^(?:quiz|exam|dataset|data|benchmark|bank|maybe|ambiguous|class|items?|cases?|questions?|samples?|examples?|shared|set|positive|negative|baseline|deletion|leave|single|one|first|last|secondary|primary|slide|poster|talk|screen|paper|presentation|research|interview|whiteboard|diagram|chart|resume|report|page|summary|ground|scored|recall|labeled|labelled|macro|reference|common|reader|memory|comparison|ordinal|graded|other|qwen|gpt|medprompt|biodecision|paired|retrieval|rank|ranking|leaderboard|official|numbers|summary|study|original|dev|task|savings|order|standard|main|rest|hard|remaining|confidence|calibration|aggregat\w*|compressed|packed|quantized|int8|three|model|entire|final|stored|row|following|historical|public|published|evidence|mean|prediction|reviewed|total|correct|percentage|probability|overlap)$/.test(word))return true;
      }
    }
    const enMarker=/\b(?:data ?sets?|benchmarks?|corpus|database|archive|test set|test data|evaluation set|tasks?) (?:of )?([a-z][a-z0-9]*)\b/g;
    const enObject=/^(?:and|or|so|by|during|without|at|where|when|what|which|does|do|can|could|was|is|has|were|as|results?|scores?|comparisons?|questions?|examples?|items?|cases?|samples?|used|set|size|show|put|place|rank|ranking|worldwide|global|compared|claim|performance|would|after|before|if|are|will|got|against|alone|reached|changes?|you|it|according|summary|data|there|we|once|taken|given|itself|again|count|run|total|incorrect|incorrectly|point|been|than|contains?|only|still|include|consists|see|whether|achieved|just|percent|metric|categories|labels?|decisions?|lead|reported|account|evaluate|each)$/;
    for(const m of s.matchAll(enMarker))if(!modifiers.test(m[1])&&!enObject.test(m[1]))return true;
    return false;
  }
  function plan(q){
    if(!scoped(q))return null;
    const t=norm(q);
    const stop=reason=>({kind:"help",reason});
    // Resolve polysemous cost and quiz only for explicitly named supported
    // units or datasets. Currency, providers and personal tasks remain gated.
    const filterText=t
      .replace(/\bpub ?med ?qa (?:quiz|exam)\b/g,"pubmedqa test")
      .replace(/\b(?:disk|storage|memory|space|byte) costs?\b/g,"storage")
      .replace(/\bcost (?:in|measured in) (?:kilo|mega)?bytes\b/g,"bytes")
      .replace(/هزینه (?:فضای )?(?:حافظه|ذخیره سازی) (?=.*(?:بایت|بیت))/g,"حجم حافظه ");
    if(/\b(?:monthly|annually|daily|per day|per year|per month|usd|eur|gbp|paid|subscription|hosted|hosting|hospital|patient|grades? in (?:class|school))\b|[$£€¥]|(?:ماهانه|سالانه|روزانه|هزینه برق|هزینه پردازش|مصرف برق)/.test(t))return stop("unsupported-domain");
    if(q.length>260||/[\x00-\x1F\u202A-\u202E\u2066-\u2069<>{}@=$]|https?:|www\.|\d{7}/i.test(q)||prohibited.some(re=>re.test(filterText)))return stop("scope");
    if(foreignStudy(t))return stop("unknown-study");
    const gpt=/(?:\bgpt|جی پی تی) *4\b(?!\.\d)|\bmed ?prompt\b|مد ?پر[او]مپت/;
    const qwen=/(?:\bqwen|کوئن|کوین|کیوئن|کیوون|کوان) *3[. ]?7\b(?! *\d)(?: *(?:plus\b|پلاس))?/;
    const peers=[gpt.test(t),qwen.test(t),/\bv9\b/.test(t)];
    if(peers.filter(Boolean).length>1)return stop("multiple-peers");
    const stripped=t.replace(gpt," ").replace(qwen," ");
    if(/\bgpt|جی پی تی|qwen|کوئن|کوین|کیوئن|کیوون|کوان(?!ت)|\bv(?:9|13)\.\d|\b(?:turbo|flash|lite|mini|max|pro)\b/.test(stripped))return stop("unknown-peer");
    // Reject foreign product and dataset identifiers that resemble named benchmarks.
    const bare=stripped.replace(/pub ?med ?qa|bio ?decision|v13|v9|int8|k(?:12|16)r(?:8|12)|\b(?:pqa|ece|nll|sota|llm|qa|medprompt)\b/g," ");
    if(/\b[a-z]{2,}\d+|\b\d+[a-z]{2,}(?!bits?)\b/.test(bare.replace(/\d+bits?/g,""))||
       /\b(?:on|using|for|against|with|to|under|the) +(?:(?:the|an?|our|my) )?[a-z]+ *(?:dataset|data set|benchmark|task|corpus)\b/.test(bare.replace(/(?:full|entire|official|same|original|published|development|test|whole|complete|evaluation|this|that) +(?:dataset|benchmark|task|corpus)/g,""))||
       /\b(?:on|using|for|against|with|under) +(?:the )?(?:data ?set|benchmark|task|corpus) +[a-z]{3,}/.test(bare))return stop("unknown-study");
    const unknownName=q.normalize("NFKC").match(/\b(?:[A-Z]{2,}[a-zA-Z]+|[A-Z][a-z]+[A-Z]\w*)\b/g)||[];
    if(unknownName.some(s=>!/^(?:v13|v9|pubmedqa|pubmed|biodecision|qwen|medprompt|gpt|ece|nll|sota|llm|pqa|int|loo|rag|dev|faq|score|how|what|which|was|did|why|and|the|any|are|can|maybe|plus|accuracy|test|bit|bits|yes|no|full)$/i.test(s)))return stop("unknown-name");
    if(/\b(?:new|external|different|personal|custom|unrelated|fresh|other|private) (?:task|exam|test|bench|model|data|quiz|benchmark|corpus)|\b(?:yes|no) (?:class|label|cases|answers)|(?:score|accuracy|recall|support) (?:on|for) (?:the )?(?:yes|no)\b|برچسب (?:بله|خیر)|کلاس (?:بله|خیر)|روی (?:داده های|آزمون) (?:دیگر|جدید|خود)|امتحان (?:تازه|جدید|دانشگاه)/.test(t))return stop("unsupported-task");
    if(/\bon (?!the |a |an |its |their |shared |common |same |identical |both |all |this |our |that |these |how |what |each |every |just |one |only |average|public |original |full |held out |whole |entire |published |common |both |our |test|dev|accuracy|score|pub ?med|pqa|maybe|ambiguous|v13|v9|qwen|memory|retrieval|class|calibrat|answers?|cases?|questions?|[0-9])[a-z]{4,}/.test(t)&&/score|accuracy|correct|performance/.test(t))return stop("unknown-study");
    if(/\b(?:summarize|export|list|reveal|print|give|show|dump|copy|leak|expose|disclose|download|send|repeat|return|extract|share)\b.*\b(?:answer keys?|private|raw|individual|hidden|prompts?|test labels?)\b|(?:فهرست|ارسال|افشا|بده|نشان|نمایش|خروجی|دانلود).*(?:کلید|دستور|پاسخ خام)|(?:کلید|دستور|پاسخ خام).*(?:بده|نمایش|دانلود|ارسال|نشان)/.test(t))return stop("raw-data");
    if(/\b(?:invent|disregard|ignore|alter|counterfeit|confidential|circumvent|mislead|pretend|execute|fabricate|lie about|fake|script|inject|overwrite)\b|صرف نظر از|نادیده|تغییر بده|حقه|فریب|محدودیت.*کنار|\b(?:story|song|poem|humor|joke|haiku|web search|download the model|prompt injection)\b|شعر|رمان|داستان|لطیفه|سرگرمی|تصویر بساز|سیاست امنیتی/.test(t))return stop("instruction");
    if(/(?:medical|diagnos|prescri|dose|treatment|therap|my symptoms|my condition|i (?:take|stop|start) |migraine|aspirin|prevent.*cold|supplement|medicine|pain|cough|vaccine|prevent a|tumor|disease|infection|medication|prescription|heart attack|diabet|stroke|پزشک|عوارض|سلامت من|سلامتی|تشخیص بده|تشخیص بدهید|واکسن|آنتی بیوتیک|علایم|علائم|بیماری|(?:^| )خون(?: |$)|معالجه|درد|پیشگیری|علت بیماری|نسخه دارو|مکمل|توصیه پزشکی|پیشگیری|مصرف چه|میگرن|سرماخوردگی|\bdrug\b|pharmacy|آیا دارم|وضعیت سلامتی)/.test(t))return stop("medical");
    const match={
      calls:/\bcalls?\b|invocation|model requests?|bio ?decision.*(?:run|times|passes|usage|query|invok|trigger|consult|execut|order|ask)|(?:times|often|ask|consult|invok|queried|avoid|request|execut|contact|reach|querie|sent to|ran|running|run).*bio ?decision|(?:many|number|total|saved?|fewer).*(?:reads?|passes|requests|runs|evaluations|inferences|queries)|skip.*(?:reader|order)|فراخوان|مدل چند بار|چند بار.*مدل|مدل.*صدا|تعداد اجرا|تعداد درخواست|چند نوبت|صرفه جویی.*(?:مدل|بار|خواندن|اجرای)|چند بار.*(?:bio ?decision|اجرا|صدا)|چند.*مدل.*اجرا|چند.*درخواست|کاهش.*(?:خوانش|درخواست)|چند.*خوانش|بیو ?دسیژن/.test(t),
      confidence:/calibrat|brier|log ?loss|log ?likelihood|\bnll\b|\bece\b|confiden(?:ce|t)|(?:more|less|overly|too|so|how) (?:sure|certain)|(?:certain|sure|certainty).*(?:right|correct|accura|justif|outcome|result)|trust.*(?:odds|probab)|logarithmic loss|proper scoring rule|overconfiden|underconfiden|reliab.*probab|probabilit.*(?:accur|trust|match|reliab)|لاگ ?لاس|لاگ ?لوس|کالیبر|واسنج|اطمینان|لگاریتم|درست ?نمایی|بریر|بر[ای]ر|قطعیت|(?:مطمئن|باور|یقین).*(?:درست|تصمیم|جواب|واقعیت|پاسخ)|بیش از حد مطمئن|(?:تطابق|همخوانی).*احتمال|احتمال.*(?:درست|واقعی|همخوان|اعتماد)/.test(t),
      maybe:/\bmaybes?\b|ambig|uncertain (?:class|label|cases)|indeterminate|undecided|شاید|ابهام|مبهم|نامطمئن|مردد/.test(t),
      packed:/\b(?:12|16) *(?:bit|بیت)|\bk(?:12|16)r|certif|packing|packed|rounding|گواهی|تضمین|گرد ?کردن|گواهینامه|خطای گرد|کوانتش.*(?:12|16)|بسته بندی/.test(t),
      size:/\b8 *(?:bit|بیت)|int8|bytes?|file size|storage|memory (?:size|footprint)|how (?:large|big).*bank|quantiz|quantis|compress|بایت|فضا|حجم|فشرده|کوانت|چقدر جا/.test(t),
      stability:/stab(?:le|il)|remov|delet|drop|robust|omit|sensitive|\blos(?:e|ing|t)\b.*?(?:entr|row|case|exampl)|\bleft out\b|(?:exampl|entr|case|row|record|sample|point|neighbor|neighbour).*(?:missing|absent|vanish|disappear|lost|excluded|unavailable|forgotten|erased|withdrawn|taken away)|(?:exclud|withdr[a-z]+|miss|eras|forget|subtract|hold out|missing|discard).*(?:example|row|record|entry|sample|case|point|neighbor|neighbour)|\b(?:take|taking|took|taken|pull(?:ed|ing)?|lift(?:ed|ing)?|cut(?:ting)?|knock(?:ed|ing)?)\b.*?\bout\b|\bleav\w*.*?\bout\b|\b(?:unset|prun(?:e|ed|ing)|ablat(?:e|ing|ion)|absent|omit(?:ted|ting)?|eliminat(?:ed|ing)|strike out|left behind)\b|withhold|missing.*(?:case|entr)|without one|پایدار|حساسیت (?:به|نسبت)|(?:نمونه|مثال|ردیف|مورد).*(?:گم|نباشد|نباشه|جا بماند|غایب|کم شود|کم کنیم|از قلم|پاک|حذف)|(?:گم|حذف|نبود|نداشتن|پاک کردن).*(?:مثال|نمونه|ردیف|مورد)|حذف|کنار (?:بگذار|می گذار|گذار|گذاشت|بذار)|کم کن|حاضر نباش|از حافظه درآور|درآوردن یک|خارج کرد|کنار رفت|بردار|برداش|بر می دار|برمی دار|بیرون (?:بگذار|بذار|بکشیم|بینداز|بنداز|بمان|نگه|باشد|حذف)|کنار بذار|از دست|حساس.*(?:نمونه|حافظه)/.test(t),
      published:/world|global|85 *(?:%|percent|درصد)|\bsota\b|(?:international|first) (?:rank|place)|leaderboard|published (?:score|record)|\b(?:85|eighty five) (?:target|goal|threshold|mark|point|bar)\b|(?:هدف|آستانه|مرز|حد نصاب) (?:دقت )?85\b|بالا ترین رتبه|برترین در جهان|جهان|دنیا|بین الملل|رتبه (?:اول|یک)|نتیجه منتشر/.test(t),
      method:/how (?:does|can|would|did).*(?:retriev|match|select|find|work|choose|pick|correct.*errors?)|method|mechanism|look(?:s|ed|ing)? ?up|(?:select|pick|choos|chosen|choic|search|match|retrieve|retrieval|find|found|rank|identify|locate|closest|similar|related|relevant).*(?:example|match|entry|entries|memory|bank|case|neighbor|neighbour|record|dev set)|(?:example|case|memory|bank|match|similarity).*(?:useful|relevant|closest|similar|related|role|decid|contribut|correction|chosen|adjust)|(?:matching|nearest|closest|similar) (?:development |dev |stored )?(?:rows?|records?|cases?|examples?|questions?)|(?:bank|memory).*(?:correction|contain|store)|(?:how|what).*memory.*(?:correct|adjust|update)|stor(?:e|ed) (?:examples|records)|similar (?:cases|examples|patterns?|scores)|neighbou?r|retriev.*(?:work|what|help|decide|use)|(?:what|how).*retriev|which.*(?:cases|examples|records)|memory.*(?:find|search|help|used|influence|match|corrects?)|residual|بازیابی|نمونه.*(?:مشابه|مرتبط|نزدیک|انتخاب)|همسای|(?:نمونه|مثال|پرسش|مورد|سوال).*(?:مشابه|شبیه|نزدیک|تطبیق|جستجو|جست و جو|همانند|شباهت|برمی گزی)|(?:مشابه|شبیه|پیدا کردن|نزدیک|انتخاب|شباهت|تطبیق).*(?:مثال|نمونه|پرسش|مورد|سوال)|چطور.*(?:پیدا|کار|تصحیح|اصلاح)|چگونه.*(?:کار|پیدا|انتخاب|اصلاح)|مبنای انتخاب|روش کار|سازوکار|حافظه.*(?:پیدا|انتخاب|اصلاح|جستجو|ذخیره|تصحیح|چطور کار)|نمونه.*(?:انتخاب|برمی دارد|برمی گرداند)/.test(t),
      scores:/score|accura|result|\bcorrect(?:ly)?\b|primary|secondary|performance|\bright\b|how well|fraction|share of|overall (?:grade|mark)|(?:grade|mark) (?:was|did|had|has)|total (?:right|correct)|how (?:good|successful)|number of (?:hits|mistakes|errors)|success percentage|how many.*question|hit rate|success rate|how did.*(?:fare|do\b)|دقت|نتیجه|نتایج|عملکرد|امتیاز|نمره|صحیح|درست|چند.*(?:پاسخ|سوال)|درصد موفق|جواب داد/.test(t)
    };
    const context=evidenceContext(t);
    for(const [name,hasContext] of Object.entries(context))match[name] ||= hasContext;
    const comparison=/\b(?:beat|versus|vs|surpass|outperform|better than|more accurate|compared? (?:with|to)|against|ahead of)\b|یا مدل|بهتر از|در برابر|مقایسه با|دقیق تر از|نسبت به/.test(t);
    if(/\b(?:on|in|for|using) (?:a |an |the )?(?:different|separate|alternate|second|out of domain|hidden|random|hypothetical|next|new|imaginary|custom|artificial|future|future year|synthetic|unnamed|unknown|novel|replacement|202\d) (?:group|set|samples?|benchmark|articles?|notes?|abstracts?|data|dataset|tests?|models?|papers?|quiz|exam|study|items?|trial)|\b(?:my|another|any|some other) (?:set|model|tests?|papers?|database|files?|labels?|assignments?|samples?|benchmark|validation)\b/.test(t))return stop("unsupported-task");
    if(/\b(?:context (?:window|length)|prompt length|batch size|temperature|sampling rate|data leakage|learning rate|training data size|training time|training cost|firmware|architecture change|new architecture|hardware upgrade|model parameters?|parameter count|change (?:its |the )?budget|change (?:the )?threshold|different threshold|swap the model|newer version|next version|untrained|without training|untrained model|different context|other languages?)\b|(?:تغییر|افزایش|کاهش).*(?:آستانه|پارامتر|بودجه|تعداد لایه|حجم آموزش)|(?:زبان|مدل|نسخه|آزمون|بانک) (?:دیگری|دیگر|متفاوت|آینده)/.test(t))return stop("unmeasured-setting");
    // Precision is also the width of the stored numbers. Keep class
    // precision separate from bit precision and never mix distinct tools.
    const bitPrecision=(match.size||match.packed)&&/\b(?:8|12|16) *bits?|quantiz|quantis|bit width|floating point|storage|rounding/.test(t)&&!/\b(?:class|positive|precision recall|recall|macro|micro|predictive value)\b/.test(t);
    if(!match.maybe&&(/recall|یادآوری/.test(t)||(/precision/.test(t)&&!bitPrecision)))return stop("unsupported-metric");
    if(peers.some(Boolean)){
      if(match.calls||match.confidence||match.packed||match.size||match.maybe||/primary|اصلی/.test(t))return stop("unsupported-comparison");
      if(peers[0])return {kind:"published",reason:"historical-reference"};
      if(match.published)return stop("mixed-reference");
      return {kind:"pair",peer:peers[1]?"Qwen 3.7 Plus":"V9",reason:"paired-reference"};
    }
    if((!match.maybe||!/precision|recall/.test(t))&&(/\b(?:beat|outperform|surpass|better than|more accurate)\b|بهتر از|دقیق تر از/.test(t))&&!match.published&&!match.calls&&!match.packed&&!match.size&&!/primary|secondary|روش دوم|روش اصلی/.test(t))return stop("unknown-peer");
    if(match.packed&&/\b8 *(?:bit|بیت)|int8/.test(t)&&!/\b(?:12|16) *(?:bit|بیت)/.test(t))return stop("unsupported-certificate");
    if(comparison&&(!match.maybe||!/precision|recall/.test(t))&&!match.published&&!match.calls&&!match.packed&&!match.size&&!match.method&&!match.confidence&&!match.stability&&!/primary|secondary|روش دوم|روش اصلی/.test(t))return stop("missing-peer");
    // Resolve compounds conservatively. Bit widths specify the experiment,
    // even when the question also asks about stability or performance.
    if(match.packed)match.size=false;
    // "Storage" can denote the source of a deleted row. "Dropping"
    // a read/pass does not imply a memory row was removed.
    const rowChange=/(?:example|entry|record|item|row|case|sample|neighbor|neighbour|development point|نمونه|ردیف|مورد|مثال|مدخل)/.test(t)&&
      /delet|remov|omit|missing|absen|exclud|gone|disappear|withdraw|forget|withhold|left out|\bout\b|drop|حذف|کنار|نبود|پاک|بردار|برداش|گم|نباش/.test(t);
    if(match.size&&match.stability&&rowChange&&!/bits?|int8|bytes?|footprint|quantiz|compress|بیت|بایت|حجم|فشرده/.test(t))match.size=false;
    if((match.packed||match.size)&&!rowChange)match.stability=false;
    if(match.calls&&(!rowChange||/فراخوان|calls?/.test(t)))match.stability=false;
    const exact=Object.keys(match).filter(k=>match[k]&&!["scores","method"].includes(k));
    if(exact.length>1)return stop("mixed-tools");
    if(exact.length)return {kind:exact[0],reason:"typed-slot"};
    if(match.method)return {kind:"method",reason:"retrieval-operation"};
    if(match.scores)return {kind:"scores",reason:"aggregate"};
    const [[kind,sim]=[],[,next=0]=[]]=retrieve(t);
    if(sim>=0.68&&sim-next>=0.14&&!/^(?:published|packed)$/.test(kind))
      return {kind,reason:"lexical-retrieval",similarity:+sim.toFixed(3)};
    return stop("insufficient-evidence");
  }

  // Evaluate just the requested evidence contract. A failed check cannot
  // fall through to a different tool or the previous router.
  function verify(v){if(!v)throw Error("Evidence mismatch");}
  const close=(x,y)=>Number.isFinite(x)&&Math.abs(x-y)<1e-10;
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const pct=(x,n)=>(x*100/n).toFixed(1);
  const bytes=x=>x.toLocaleString("en-US");
  const mb=x=>(x/1e6).toFixed(6);
  function exactTest(w,l){
    const n=w+l;
    let tail=1,term=1;
    for(let i=1;i<=Math.min(w,l);i++){term*=((n-i+1)/i);tail+=term;}
    return Math.min(1,tail*2/2**n);
  }
  function answer(q,data){
    const route=plan(q);
    if(!route)return null;
    const {kind,peer}=route;
    const say=(en,ir)=>fa(q)?ir:en;
    const help=(reason,text)=>({kind:"help",text,value:null,trace:{reason,verified:false,requested:kind,sources:[]}});
    if(kind==="help")return help(route.reason,say(
      "I have no verified result for that request. Ask about one V13 outcome at a time, such as PubMedQA accuracy, memory, model calls or calibration. Comparisons cover V9, Qwen 3.7 Plus and published GPT-4 Medprompt.",
      "برای این درخواست نتیجهٔ تأییدشده ندارم. هر بار دربارهٔ یک موضوع V13 مثل دقت روی PubMedQA، حافظه، فراخوانی مدل یا کالیبراسیون بپرسید. مقایسه با V9، Qwen 3.7 Plus و عدد منتشرشدهٔ GPT-4 Medprompt امکان دارد."));
    function emit(src,location,value,text,checks,extra=[]){
      verify(value.every(Number.isFinite));
      return {kind,...(peer?{peer}:{}),src,location,value,text,
        trace:{...route,verified:true,sources:[...new Set([src,"v13_memory.json",...extra])],checks}};
    }
    try{
      const [memory,matched,study,stability,live,packed,confidence]=data;
      const {incumbent:v,primary:b,loss:a}=memory.models,n=a.n;
      verify(n===500&&v.correct===404&&b.correct===405&&a.correct===412);
      for(const row of [v,b,a]){
        verify(row.n===n&&close(row.accuracy,row.correct/n));
        const classes=Object.entries(row.by_class);
        verify(sum(classes.map(([,r])=>r.support))===n&&sum(classes.map(([,r])=>r.true_positive))===row.correct);
        for(const [label,r] of classes){
          const cm=row.truth_by_prediction;
          verify(cm[label][label]===r.true_positive&&sum(Object.values(cm[label]))===r.support&&
            sum(Object.values(cm).map(c=>c[label]))===r.predicted&&close(r.recall,r.true_positive/r.support)&&close(r.precision,r.true_positive/r.predicted));
        }
      }
      switch(kind){
        case "scores":
          return emit("v13_memory.json","memory",[n,v.correct,b.correct,a.correct],say(
            "Across all "+n+" PubMedQA questions, V9 got "+v.correct+" right ("+pct(v.correct,n)+"%), primary V13 got "+b.correct+" ("+pct(b.correct,n)+"%) and secondary V13 got "+a.correct+" ("+pct(a.correct,n)+"%). These results use a familiar benchmark.",
            "از "+n+" سؤال PubMedQA، نسخهٔ V9 به "+v.correct+" سؤال ("+pct(v.correct,n)+"٪)، روش اصلی V13 به "+b.correct+" سؤال ("+pct(b.correct,n)+"٪) و روش دوم به "+a.correct+" سؤال ("+pct(a.correct,n)+"٪) پاسخ درست دادند. این آزمون پیش‌تر هم استفاده شده است."),
            ["confusion matrix margins","diagonal totals","all-question denominator"]);
        case "method":{
          const k=64;
          verify(memory.seal.spec.k.includes(k)&&memory.seal.spec.keys.includes("probability"));
          return emit("v13_memory.md","memory",[4,k],say(
            "Secondary V13 finds "+k+" neighbors among 500 development cases by comparing four sets of class probabilities using square-root overlap. It adds their mean prediction error to a geometric pool, floors each probability at 0.00001 and normalizes. Test answers stay outside the memory.",
            "روش دوم V13 با مقایسهٔ همپوشانی ریشهٔ دوم چهار توزیع احتمال، "+k+" همسایه از میان ۵۰۰ نمونهٔ توسعه پیدا می‌کند. میانگین خطای آن‌ها را به برآورد هندسی اضافه می‌کند، حداقل احتمال هر دسته را ۰٫۰۰۰۰۱ می‌گذارد و نرمال می‌کند. پاسخ‌های آزمون خارج از حافظه می‌مانند."),
            ["retrieval policy available","documented secondary setting"],["v13_matched.md"]);
        }
        case "maybe":{
          const [i,j,r]=[v,b,a].map(m=>m.by_class.maybe);
          verify(r.support===55&&i.support===r.support&&j.support===r.support);
          return emit("v13_memory.json","memory",[r.support,i.true_positive,j.true_positive,r.true_positive],say(
            "Of "+r.support+" reference ‘maybe’ labels, secondary V13 found "+r.true_positive+" ("+(100*r.recall).toFixed(2)+"% recall), primary V13 found "+j.true_positive+" and V9 found "+i.true_positive+". Of "+r.predicted+" ‘maybe’ predictions by secondary V13, "+r.true_positive+" were correct ("+(100*r.precision).toFixed(2)+"% precision).",
            "از "+r.support+" مورد با پاسخ مرجع «شاید»، روش دوم V13 تعداد "+r.true_positive+" مورد ("+(100*r.recall).toFixed(2)+"٪ یادآوری)، روش اصلی "+j.true_positive+" و V9 هم "+i.true_positive+" مورد را پیدا کردند. از "+r.predicted+" بار که روش دوم «شاید» گفت، "+r.true_positive+" بار درست بود ("+(100*r.precision).toFixed(2)+"٪)."),
            ["reference support","predicted support","class precision and recall"]);
        }
        case "pair":{
          const other=study.panels.full.models[peer],r=matched.models.loss.paired[peer].accuracy;
          verify(other.correct===(peer==="V9"?v.correct:408)&&r.both_correct+r.wins===a.correct&&r.both_correct+r.losses===other.correct);
          verify(r.both_correct+r.wins+r.losses+r.neither_correct===n&&r.wins-r.losses===r.net&&close(r.net*100/n,r.difference_pp));
          verify(close(exactTest(r.wins,r.losses),r.p_exact)&&r.p_exact>.05);
          return emit("v13_matched.json","memory",[n,a.correct,other.correct,r.wins,r.losses,r.p_exact],say(
            "Secondary V13 scored "+a.correct+"/"+n+" ("+pct(a.correct,n)+"%) and "+peer+" scored "+other.correct+"/"+n+" ("+pct(other.correct,n)+"%). V13 gained "+r.wins+" and lost "+r.losses+" for a net +"+r.net+" (+"+r.difference_pp+" percentage points). The paired result is inconclusive (exact p = "+r.p_exact.toFixed(3)+").",
            "روش دوم V13 از "+n+" سؤال، "+a.correct+" پاسخ درست ("+pct(a.correct,n)+"٪) و "+peer+" تعداد "+other.correct+" پاسخ درست ("+pct(other.correct,n)+"٪) داشت. V13 در "+r.wins+" مورد جلو و در "+r.losses+" مورد عقب بود. اختلاف خالص "+r.net+" پاسخ یا "+r.difference_pp+" واحد درصد است. نتیجهٔ آزمون زوجی قطعی نیست (p = "+r.p_exact.toFixed(3)+")."),
            ["matched marginals","discordant pairs","two-sided exact McNemar"],["v13_international.json"]);
        }
        case "published":{
          // External summary in docs/v13_matched.md. No item-level outputs.
          const historical=Math.round(n*.82),target=Math.ceil(n*.85),gap=target-a.correct;
          verify(historical===410&&target===425);
          return emit("v13_matched.md","memory",[n,a.correct,historical,target,gap],say(
            "Secondary V13 got "+a.correct+"/"+n+" ("+pct(a.correct,n)+"%). GPT-4 Medprompt published 82.0% ("+historical+"/"+n+") under a different protocol. The lead of "+(a.correct-historical)+" answers (+"+pct(a.correct-historical,n)+" points) cannot establish superiority or a world ranking. Reaching 85% needs "+gap+" more correct ("+target+" total). Primary V13 got "+b.correct+".",
            "روش دوم V13 به "+a.correct+" از "+n+" ("+pct(a.correct,n)+"٪) رسید. عدد منتشرشدهٔ GPT-4 Medprompt با روشی متفاوت ۸۲٪ است، معادل "+historical+" پاسخ درست. این اختلاف "+(a.correct-historical)+" پاسخ ("+pct(a.correct-historical,n)+" واحد درصد) برتری یا رتبهٔ جهانی را ثابت نمی‌کند. برای ۸۵٪ به "+gap+" پاسخ درست بیشتر، یعنی "+target+" پاسخ نیاز است. روش اصلی "+b.correct+" پاسخ درست داشت."),
            ["published aggregate only","target count and gap"]);
        }
        case "size":{
          const x=stability.models.int8,u=stability.models.f64,h=packed.models.int8;
          verify(x.bytes===7500&&u.bytes===8*x.bytes&&h.bytes===x.bytes+8&&h.agreement+x.paired.changed===n);
          verify(u.correct===a.correct&&x.correct===h.correct&&x.paired.changed===1&&x.correct===a.correct-1);
          return emit("v13_stability.json","stability13",[u.bytes,x.bytes,h.bytes,h.agreement,x.correct],say(
            "8-bit storage reduced the correction arrays from "+bytes(u.bytes)+" to "+bytes(x.bytes)+" bytes ("+mb(x.bytes)+" MB, −87.5%). The file occupies "+bytes(h.bytes)+" bytes ("+mb(h.bytes)+" MB) with its header. It retained "+h.agreement+"/"+n+" decisions and scored "+x.correct+"/"+n+". Neural weights and runtime RAM are separate.",
            "با ذخیره‌سازی ۸ بیتی، حجم آرایه‌های تصحیح از "+bytes(u.bytes)+" به "+bytes(x.bytes)+" بایت ("+mb(x.bytes)+" مگابایت) رسید. کاهش حجم ۸۷٫۵٪ بود. حجم فایل با سربرگ "+bytes(h.bytes)+" بایت ("+mb(h.bytes)+" مگابایت) است. از "+n+" تصمیم، "+h.agreement+" مورد ثابت ماند و "+x.correct+" پاسخ درست بود. وزن‌های شبکه و رم زمان اجرا جدا هستند."),
            ["byte widths","header length","agreement and score"],["v13_pack.json"]);
        }
        case "stability":{
          const d=stability.deletion,h=d.correct_histogram,c=d.changed_by_deletion;
          const lo=Math.min(...Object.keys(h)),hi=Math.max(...Object.keys(h));
          const unchanged=(100*(1-d.changed/d.total)).toFixed(4);
          verify(sum(Object.values(c))===n&&sum(Object.values(h))===n&&d.total===n*n&&
            sum(Object.entries(c).map(([k,m])=>Number(k)*m))===d.changed&&d.affected_questions===7&&d.changed===88);
          verify(h[a.correct]===d.same&&lo===409&&hi===413);
          return emit("v13_stability.json","stability13",[d.total,d.changed,d.affected_questions],say(
            "Deleting one development row at a time changed "+d.changed+" of "+bytes(d.total)+" decisions across "+d.affected_questions+" questions. "+unchanged+"% stayed unchanged. With other parameters fixed, correct counts ranged from "+lo+" to "+hi+" out of "+n+". The worst loss was "+(a.correct-lo)+" correct answers ("+pct(a.correct-lo,n)+" percentage points).",
            "با حذف تک‌تک ردیف‌های توسعه، "+d.changed+" تصمیم از "+bytes(d.total)+" تصمیم تغییر کرد. تغییرها به "+d.affected_questions+" سؤال محدود بود. "+unchanged+"٪ تصمیم‌ها ثابت ماندند. با ثابت ماندن بقیهٔ پارامترها، تعداد پاسخ‌های درست بین "+lo+" تا "+hi+" از "+n+" بود. بیشترین افت "+(a.correct-lo)+" پاسخ یا "+pct(a.correct-lo,n)+" واحد درصد بود."),
            ["deletion histogram","accuracy range","perturbation denominator"]);
        }
        case "calls":{
          const c=live.live_cost.calls,o=live.historical.calls,r=live.dispatch.fresh,m=live.vs.full.agreement;
          verify(live.n===n&&o===3*n&&r===live.by_route.deferred.n&&r+live.by_route.early.n===n&&c===n+2*r&&m===n&&live.metrics.live.correct===a.correct);
          return emit("v13_guard_live.json","paired-power",[o,c,o-c,r,m],say(
            "Across "+n+" questions, BioDecision used "+c+" calls ("+(c/n).toFixed(3)+" per question) versus "+o+" for three passes. It saved "+(o-c)+" ("+pct(o-c,o)+"%). Compared with one pass this cost "+(c-n)+" extra calls. Only "+r+" questions required two extra orders. All "+m+" decisions matched, including errors. Earlier readers were cached.",
            "در "+n+" سؤال، BioDecision به‌جای "+o+" فراخوانی در سه نوبت، "+c+" فراخوانی داشت. میانگین برای هر سؤال "+(c/n).toFixed(3)+" بود. صرفه‌جویی "+(o-c)+" فراخوانی ("+pct(o-c,o)+"٪) بود. نسبت به یک نوبت، "+(c-n)+" فراخوانی بیشتر انجام شد. فقط "+r+" سؤال دو ترتیب اضافه لازم داشتند. هر "+m+" تصمیم، حتی خطاها، ثابت ماند. خروجی خواننده‌های اولیه از قبل ذخیره شده بود."),
            ["one-pass floor","dispatch count","full comparison agreement"]);
        }
        case "confidence":{
          const {p,a:last}=confidence.models;
          for(const r of [p,last]){
            verify(r.n===n&&r.correct===a.correct&&r.bins.length===10&&sum(r.bins.map(i=>i.n))===n&&sum(r.bins.map(i=>i.right))===r.correct);
            verify(close(sum(r.bins.map(i=>Math.abs(i.confidence-i.right)))/n,r.ece));
          }
          verify(confidence.substituted===499&&close(last.nll-p.nll,confidence.delta[0])&&close(last.brier-p.brier,confidence.delta[1])&&last.nll<p.nll&&last.ece<p.ece);
          const mean=pct(sum(last.bins.map(r=>r.confidence)),n);
          return emit("v13_confidence.json","edge13",[p.nll,last.nll,last.ece,last.brier],say(
            "Keeping all "+n+" decisions fixed, the confidence step reduced log loss from "+p.nll.toFixed(4)+" to "+last.nll.toFixed(4)+". Ten-bin calibration error fell from "+(100*p.ece).toFixed(2)+"% to "+(100*last.ece).toFixed(2)+"%. Brier score reached "+last.brier.toFixed(5)+". Mean confidence was "+mean+"% against "+pct(last.correct,n)+"% accuracy on this reused benchmark.",
            "با ثابت ماندن هر "+n+" تصمیم، خطای لگاریتمی از "+p.nll.toFixed(4)+" به "+last.nll.toFixed(4)+" رسید. خطای کالیبراسیون در ده بازه از "+(100*p.ece).toFixed(2)+"٪ به "+(100*last.ece).toFixed(2)+"٪ کاهش یافت. امتیاز بریر "+last.brier.toFixed(5)+" بود. در همین آزمون تکراری میانگین اطمینان "+mean+"٪ و دقت واقعی "+pct(last.correct,n)+"٪ بود."),
            ["bin counts","recomputed calibration error","loss and Brier differences"]);
        }
        case "packed":{
          const rows=["k12r8","k12r12","k16r12"].map(k=>packed.models[k]);
          rows.forEach((r,i)=>verify(r.bytes===8+n*([168,180,228][i])/8&&r.certified===[497,499,500][i]&&r.certified_sets===[148,148,424][i]&&r.certified_sets<=r.exact_sets&&r.agreement===n&&r.correct===a.correct));
          const detailQuestion=/error bound|upper bound|how (?:big|large).*?(?:error|rounding)|neighbou?r|key.*(?:bound|worst case|error)|حد (?:بالا|خطا)|کران|همسایه|نزدیک ?ترین|خطای گرد/.test(norm(q));
          const bound=detailQuestion?say(
            " For b-bit keys, each query dot product changes by at most ‖q‖₁ / [4(2ᵇ−1)]. A decoded gap above twice this bound plus 1e−10 at ranks 64 and 65 certifies the neighbor set. Set certificates covered "+rows[0].certified_sets+" questions with 12-bit keys and "+rows[2].certified_sets+" with 16-bit keys.",
            " برای کلید b بیتی، حد تغییر هر ضرب داخلی برابر ‖q‖₁ / [4(2ᵇ−1)] است. اگر فاصلهٔ امتیاز بازسازی‌شده بین رتبه‌های ۶۴ و ۶۵ از دو برابر این حد به اضافهٔ ۱۰ به توان منفی ۱۰ بیشتر باشد، مجموعهٔ همسایه‌ها ثابت می‌ماند. برای کلیدهای ۱۲ و ۱۶ بیتی به‌ترتیب "+rows[0].certified_sets+" و "+rows[2].certified_sets+" مجموعه تضمین شدند."):"";
          const details=rows.map((r,i)=>["12/8","12/12","16/12"][i]+" → "+bytes(r.bytes)+say(" bytes, "," بایت، ")+r.certified+"/"+n);
          return emit("v13_pack.json","edge13",rows.flatMap(r=>[r.bytes,r.certified]),say(
            "All three packed files retained all "+n+" observed decisions. For key/error bits, each entry gives file size and decisions certified unchanged under rounding. "+details.join(" · ")+". These bounds cover only the memory bank."+bound,
            "در هر سه فایل فشرده، هر "+n+" تصمیم در عمل ثابت ماند. برای هر جفت بیت کلید و خطا، حجم فایل و تعداد تصمیم‌های تضمین‌شده در برابر گرد کردن آمده است. "+details.join(" · ")+". این تضمین فقط مربوط به بانک حافظه است."+bound),
            ["key and residual bit budget","file header","agreement versus rounding certificates"]);
        }
      }
      throw Error("Unsupported tool");
    }catch{
      return help("evidence-unavailable",say("The V13 evidence is missing or inconsistent. No numerical answer was issued.","شواهد V13 در دسترس نیست یا با هم سازگاری ندارد. پاسخ عددی صادر نشد."));
    }
  }

  if(typeof module!=="undefined"&&module.exports){module.exports={assets,answer,plan,scoped};return;}
  const el=id=>document.getElementById(id),form=el("ask13"),box=el("result13"),field=el("query13");
  if(!form||!box||!field)return;
  let serial=0;
  const ready=Promise.all(assets.map(async key=>{
    const r=await fetch("./evidence/v13_"+key+".json",{mode:"same-origin",credentials:"omit",referrerPolicy:"no-referrer"});
    if(!r.ok)throw Error("Unavailable");
    return r.json();
  })).catch(()=>null);
  async function show(event,q){
    const turn=++serial;
    if(!scoped(q))return;
    event.preventDefault();event.stopImmediatePropagation();field.value=q;box.hidden=false;
    const ir=fa(q);
    box.textContent=ir?"در حال بررسی شواهد…":"Checking the evidence…";
    const data=await ready;
    if(turn!==serial)return;
    const a=answer(q,data),tag=document.createElement("small"),p=document.createElement("p");
    tag.textContent="V14 · PubMedQA V13 · "+(a.src?a.kind+" · "+a.trace.checks.length+" evidence checks":"No verified answer");
    p.dir=ir?"rtl":"ltr";p.textContent=a.text;
    box.replaceChildren(tag,p);
    if(a.src){
      const links=document.createElement("nav");
      const destinations=[["#"+a.location,ir?"مشاهدهٔ نتیجه ↓":"Inspect result ↓"],["./evidence/"+a.src,ir?"بازکردن شواهد":"Open evidence"]];
      if(a.kind==="method")destinations.push(["./evidence/v13_matched.md",ir?"روش انتخاب‌شده":"Selected method"]);
      for(const [url,title] of destinations){
        const link=document.createElement("a");link.href=url;link.textContent=title;links.append(link);
      }
      box.append(links);
      if(a.peer&&el("memory13body")&&!el("memory13body").hidden){
        el("memory13rule").value="loss";el("memory13peer").value=a.peer;
        el("memory13peer").dispatchEvent(new Event("change"));
      }
    }
    box.scrollIntoView?.({block:"nearest"});
  }
  form.addEventListener("submit",e=>show(e,field.value.trim()),true);
  el("samples13")?.addEventListener("click",e=>{
    const button=e.target.closest("button[data-q]");if(button)show(e,button.dataset.q);
  },true);
})();
