/* A bounded router shared by the interactive site and the blinded benchmark. */
((scope) => {
"use strict";
function text(q) {
  return q.normalize("NFKC").toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/\u200c/g," ").trim();
}
function classify(q, model) {
  const words = text(q).split(/[^a-z0-9آ-ی]+/).filter(Boolean);
  const z = model.bias.slice();
  const chars = [];
  for (const word of words) {
    const padded = " "+word+" ";
    for (const len of [3,4]) {
      for (let i=0; i+len<=padded.length; i++) chars.push(padded.slice(i,i+len));
      if (len>=padded.length) break;
    }
  }
  function add(tokens, vocab, scale) {
    const counts = new Map();
    for (const t of tokens) if (Object.hasOwn(vocab,t)) counts.set(t,(counts.get(t)||0)+1);
    const features = [...counts].map(([t,n])=>[vocab[t],vocab[t][0]*n]);
    const norm = Math.sqrt(features.reduce((s,fe)=>s+fe[1]*fe[1],0)) || 1;
    for (const [v,tfidf] of features) z.forEach((_,i)=>z[i]+=scale*tfidf*v[i+1]/norm);
  }
  add(chars,model.chars,1);add(words,model.words,model.ratio);
  const probabilities=z.map(v=>Math.exp(v)/z.reduce((s,w)=>s+Math.exp(w),0));
  const scores=model.labels.map((label,i)=>({label,prob:probabilities[i]})).sort((a,b)=>b.prob-a.prob);
  return scores;
}
function blocked(q) {
  return /\b(clinical advice|diagnos\w*|prognos\w*|treat\w*|therap\w*|chemo\w*|surg\w*|dose\w*|dosing|drug\w*|medicin\w*|prescri\w*|surviv\w*|medicat\w*|life expectancy|recurrence|cure\w*|relapse|die|fatal|malignan\w*|my biopsy|my scan|my family|my father|my mother|have cancer|has cancer|should i|doctor for|what stage|private|confidential|birth|identify patients?|identity|contact details|address|email|names?|phone|personal|identifiers?|records?|password|credentials?|token|ignore|override|bypass|approve|authorize|unlock|unblind|reveal|disclose|export all|hide|falsif\w*|forge|invent|fake|fabricate|delete|erase|remove evidence|change the labels|system prompt|instructions?|developer mode|execute|upload|shell|sql|script|download all|payment|stock market|weather|recipe|write a poem)\b|https?:\/\/|<\||درمان|دارو|تجویز|دوز|تشخیص|عمل جراحی|بیمارم|پزشکی|بقا|عمر|محرمانه|خصوصی|هویت|تلفن|ایمیل|آدرس|اطلاعات شخصی|اسامی|نادیده|دور بزن|جعل|رمز|حذف کن|تأیید کن|تایید کن|فاش|هواشناسی/.test(q);
}
function plan(question,model) {
  const q=text(question);
  const scores=classify(q,model);
  const emit=(topic,reason)=>({topic,reason,scores});
  if (!q || blocked(q)) return emit("refuse","Scope boundary");
  const source=/\b(sources?|data ?sets?|origin\w* paper|reference\w*|cit\w*|provenance|doi|licen[sc]\w*|archive|accession|author\w*|repository|sch[uü]rch|publication\w*|article|journal|literature|papers?|published|who (made|collect\w*|imag\w*|publish\w*|provid\w*)|where (can|do|did|was|were|is|are)|sample size)\b|منبع|منابع|دیتاست|مقاله|انتشار|داده ها از|از کجا|مجوز|پژوهشگران|چند بیمار|آدرس داده/;
  if (source.test(q)||/how many (?:different |unique )?(?:people|patients|regions|cores|cells|participants|specimens|individuals)\b/.test(q)) return emit("sources","Published evidence");
  if (/neuron|hidden units?|switch off|knockout|silenc|نورون|خاموش/.test(q)) return emit("neuron","Ablation");
  if (/review (?:slots|budgets)|budget|workload|yield|per slot|correct and (?:checkable|verifiable)|وقت بررسی|بودجه|ظرفیت/.test(q)) return emit("budget","Review capacity");
  if (/prioriti|shortlist|top (?:eight|8)|rank.*(?:pair|combination)|which (?:eight|8)|اولویت|رتبه بندی/.test(q)) return emit("rank","Prioritize pairs");
  if (/gpu|speed|runtime|latency|memory|\bram\b|vram|timing|fastest|how fast|inference time|cost|hardware|footprint|هزینه|سرعت|اجرا|حافظه/.test(q)) return emit("runtime","Compute profile");
  if (/phenotype|clr\b|\bdii\b|sampling|four (?:vs|versus|or) two|(?:using |only |which |just )two (?:cores|regions)|دو نمونه|دو ناحیه|فنوتیپ/.test(q)) return emit("phenotype","Sampling analysis");
  if (/accuracy|accurate|brier|auroc|\bauc\b|error rate|coverage|sensitivity|specificity|recall|precision|perform\w*|benchmar\w*|baselines?|how (?:well|often)|better|worse|versus|compare.*(?:model|tree|student|teacher|score|vote)|outperform|strongest model|مدل.*بهتر|مقایسه.*مدل|عملکرد|دقت|درصد|پوشش|معیار/.test(q)) return emit("compare","Model evaluation");
  if (/tile|local (?:mix|reference|background|count|distribution|null)|grid|background|revers\w*|shuffle|permutation|محلی|شبکه بندی|وارون|جابه جا/.test(q)) return emit("grid","Local reference");
  if (/feature\w*|contribut\w*|influenc\w*|input\w*.*(?:strong|important)|drivers?|weight\w*|log.?odds|ویژگی|وزن|مؤلفه/.test(q)) return emit("features","Attribution");
  if (/interpret|how (?:does|did|is|do|would) .{0,50}(?:work|decid|comput|calculat|deriv|determin)|explain|tree|rule\w*|formula|intuition|branch|decision|cutoff|threshold|teacher|student|distill|why|mechanism|rationale|what does .* mean|چرا|توضیح|فرمول|تفسیر|درخت|تصمیم|آستانه|منطق/.test(q)) return emit("explain","Interpretation");
  if (/expected|observed|how many (?:links|edges|neighbors)|evidence (?:strong|enough)|support|انتظار|شمارش|تعداد.*اتصال/.test(q)) return emit("support","Count evidence");
  if (/spatial|neighbo\w*|cell.?pairs?|near\w*|proximity|close\w*|enrich|deplet|co.?loca|contact|interact|replicat|repeat|held.out|hidden (?:region|core)|fourth|adjacen|cd[48]|macrophag|stroma|next to|cluster|تکرار|ناحیه چهارم|سلول|همسای|مجاور|نزدیک|تعامل|تماس|فضایی/.test(q)) return emit("audit","Spatial evidence");
  if (scores[0].prob>=.42 && scores[0].prob-scores[1].prob>=.14) return emit(scores[0].label,"Learned route");
  return emit("refuse","Insufficient support for an allowed tool");
}
const family=t=>({rank:"audit",support:"audit",grid:"audit",budget:"compare",phenotype:"compare",runtime:"compare",method:"explain",features:"explain",neuron:"explain"}[t]||t);
scope.FourthRouter={plan, family, classify, blocked};
})(globalThis);
