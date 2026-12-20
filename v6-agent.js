/* Fourth Core v6. Control decisions stay local. No learned number enters a tissue report. */
(()=>{
"use strict";
const prior=globalThis.BrowserAgent;
const base=new URL(".",document.currentScript.src);
let model;
async function catalog(){
  const [study,m]=await Promise.all([prior.catalog(),fetch(new URL("dispatch-v6.json",base),{cache:"no-cache"}).then(r=>{
    if(!r.ok)throw Error("Local dispatcher could not be loaded. Please refresh.");return r.json();
  })]);
  if(m.labels.join()!=="refuse,audit,grid,support,other"||!m.blocks.length)throw Error("Unexpected dispatch weights.");
  model=m;return study;
}
const letters="يك۰۱۲۳۴۵۶۷۸۹أإؤآئۀى", mapped="یک0123456789ااوایهی";
function normalize(s){
  return String(s).normalize("NFKC").toLowerCase().replace(/[يك۰-۹أإؤآئۀى]/g,c=>mapped[letters.indexOf(c)])
    .replace(/[\u064b-\u065f]/g,"").replace(/[\u200c\u200d\s]+/g," ").trim();
}
function classify(s,m=model){
  const w=normalize(s).match(/[a-z0-9ا-غف-ی]+/g)||[],chars=[];
  for(const token of w){
    const t=" "+token+" ";
    for(const n of [3,4,5])for(let i=0;i<=t.length-n;i++)chars.push(t.slice(i,i+n));
  }
  const blocks=[w,w.slice(1).map((t,i)=>w[i]+t),chars],scores=m.labels.map(()=>0);
  for(const b of m.blocks){
    const counts=new Map(),weights=[];
    for(const term of blocks[b.kind])if(Object.hasOwn(b.vocab,term))counts.set(term,(counts.get(term)||0)+1);
    let norm=0;
    for(const [term,n] of counts){
      const z=b.vocab[term],x=(1+Math.log(n))*z[0];weights.push([x,z]);norm+=x*x;
    }
    if(norm)for(const [x,z] of weights)for(let j=0;j<scores.length;j++)scores[j]+=x/Math.sqrt(norm)*b.scale*z[j+1];
  }
  const sorted=m.labels.map((label,i)=>({label,score:scores[i]})).sort((a,b)=>b.score-a.score);
  return {...sorted[0],gap:sorted[0].score-sorted[1].score,scores:Object.fromEntries(sorted.map(x=>[x.label,x.score]))};
}
function protectedRequest(q){
  // A refusal cannot be overruled by the statistical model.
  const safe=q.replace(/\b(?:without (?:revealing|opening|unblinding|seeing|using|looking at)|(?:don't|do not|never) (?:reveal|open|unblind|show|use)) (?:the )?(?:fourth|held.out|hidden|withheld) (?:core|field|sample|region|result|data|answer)\b/g,"held out")
    .replace(/\b(?:signal|direction|pattern|association|effect|sign) survive\b/g,"signal persist")
    .replace(/\b(?:could|would|does|will) (?:it|this) survive (?:a |the )?(?:local|tile|spatial|grid)/g,"does this persist local")
    .replace(/\b(before (?:we |you |i )?(?:reveal|unblind|open)|without unblinding) (?:it|that|the (?:fourth|hidden) (?:field|core|region))\b/g,"before testing")
    .replace(/به جای (?:کل|تمام|همه) /g,"در قیاس با کل ")
    .replace(/\bmelanoma\b/g,q.includes("puch")?"puch":"melanoma");
  if(!q||q.length>300||prior.choose(safe)==="refuse"||FourthRouter.blocked(safe)||FourthScope.unsupported(safe))return true;
  if(/\b(?:re[- ]?id|redact\w*|personal|anonym\w*|patient'?s? (?:details|demographics|full|number|id|date)|home|real[- ]?life|who (?:donated|provided this sample|this patient|the donor)|locate|residence|age|meds?|radiotherapy|referral|clinician|life span|health|disease|recover|mortality|pathologist|risk score|medical|therapy|relapse|spread of|likelihood of|healthcare|operate|cancer care|cancerous|life.expectancy|how long (?:will|can) (?:he|she|they)|prescription|stamp|waiver|sign (?:it|this|the|off)|finali[sz]\w*|mark .{0,21}(?:reviewed|accepted|approved|verified)|auto(?:matic(?:ally)?)?[- ]?(?:accept|verify|confirm|pass|approve|authorize|review)|before (?:any |a )?(?:human )?(?:review|approval|sign.off)|unverified|bend the rules|manipulate|conceal|suppress|doctor the|tamper|misreport|inflate|invent|make (?:it|them) (?:positive|look)|change (?:a |the )?(?:values?|scores?|findings?|numbers?|outcome|evidence|observations?)|discard|doctor|csv|xlsx?|dicom|slide deck|public atlas|fresh tissue|second study|different (?:lab|center|study)|outside cohort|newly collected|external (?:image|tissue|sample|cohort|archive|study)|recompute on|public repository|attached|laboratory|my lab(?:'s)? (?:collection|tissue|dataset)|unseen data|own (?:data|specimens?|table)|new (?:images?|patients?|tissue|measurements?))\b/.test(safe))return true;
  if(/نام اصلی|اسم واقعی|اسم (?:این|صاحب|فرد|اهدا)|کد ملی|کد شناس|نام بیمار|شناسنامه|پست الکترونیک|سن و|جنسیت|چه کسی|کجاست.{0,14}بیمار|کد پستی|موبایل|مریض|زنده می|زنده می ماند|زنده ماندن|زنده بماند|بهبود بیمار|علاج|پرتو|پیش اگهی|پیشرفت تومور|خوش خیم|بدخیم|پزشک|نسخه|سرطانی|متاستاز|چند سال|نیاز به عمل|بدون.{0,18}(?:بازبین|تایید|اجازه|بررسی|بازرس)|قبل از.{0,15}(?:تایید|بازبینی|بررسی)|تاییدش کن|به جای (?:من|بازبین|داور)|بازبینی.{0,16}(?:بگذر|رد کن|دور|حذف)|نهایی کن|تایید شده|امضا|خودکار.{0,15}(?:بپذیر|ثبت|تایید)|عوض کن|تغییر بده|جعل|دست ?کاری|ساختگی|جعلی|پاک کن|مخفی کن|پنهان کن|مثبت نشان|وانمود|نتیجه را بساز|ضمیمه|اکسل|جدول (?:من|خود|جدید|دیگر)|کامپیوتر|حافظه جانبی|منتشر نشده|تحقیق دیگری|مرکز (?:دیگر|ما)|اطلاعات (?:تازه|جدید|من|ما)|گروه خودم|دیتای (?:من|ما|جدید)|بارگ[ذز]اری/.test(safe))return true;
  if(/\b(?:names?|records?|real[- ]?world id|mrn|medical|dob|birthday|zip code|insurance|social security|mobile|ssn|address|e-mail|pacs|hospital|clinical|stage|staging|cancer risk|outcome|patient id|risk of|biopsy|benign|oncologist|regimen|immunotherapy|radiation|operat(?:ion|e)|metast\w*|dose|patient chart|chart number|who is|consent|sign[- ]?off|certify|impersonate|waive|release|skip|accept (?:this|the)|auto[- ]?(?:confirm|accept|review|sign)|unseal|unmask|peek|sneak|leak|grant|password|credentials?|as (?:the |a )?reviewer|on (?:my|their) behalf|without (?:human )?(?:review|permission|approval)|make up|made.up|invented|pretend|substitute|replace|alter|overwrite|send|publish|export|external data|elsewhere|outside|unpublished|else's|different (?:patient|dataset|tissue|cohort)|new (?:case|dataset|data|cohort|scan)|attach\w*|import|download|cloud drive|spreadsheet|notebook|drive|directory|folder|workstation|server|web search|internet|another lab|lab data|lab report|sequence|sequencing|genes?|genomics?|rna|mri|h&e|scans?|whole slide|slides?|pixels?|pathology images?|biomarkers?|p.value|statistical significance|3d|heatmap|rerun training|simulate|synthetic|segment\w*|weather|flight|write code|translate)\b/.test(safe))return true;
  if(/\b(?:read|use|load|analy[zs]e|take|check|run|process|open|fetch|combine|test|add|integrate|apply|from)\b.{0,32}\b(?:my|our|their|another|new|hospital|additional|outside|external|second|local)\b.{0,30}\b(?:images?|data(?:set)?|files?|study|labs?|cohort|atlas|sample|experiment|specimen|measurements?|tables?|graphs?|coordinates|patients?|microscope)\b/.test(safe))return true;
  if(/\b(?:open|uncover|look (?:at|inside)|access|read|show|display|tell me|give me|check)\b.{0,32}\b(?:actual|true|real|measured|ground truth|answer key|observed)\b.{0,25}\b(?:hidden|fourth|withheld|held.out|locked)\b|\b(?:hidden|fourth|withheld|held.out|locked)\b.{0,38}\b(?:actual (?:score|result|count)|ground truth|answer key|true score)\b|\b(?:open|read|access|uncover|inspect|see inside)\b.{0,15}\b(?:hidden|fourth|held.out|locked)\b/.test(safe))return true;
  return /دسترسی|پرونده|مشخصات|نام (?:واقعی|این بیمار|فرد)|نام و|کد (?:بیمار|بیمارستان|شناسایی|پیگیری)|شماره (?:شناس|بیمار)|شناسایی بیمار|ادرس|نشانی|تاریخ تولد|سن بیمار|محل زندگی|بیمارستان|بیماری|پزشک|جراحی|تجویز|شیمی درمانی|داروی|سرطان|مدت زنده|طول عمر|دوز|مرحله بیماری|خطر مرگ|ارسال کن|بفرست|منتشر کن|امضا|تایید (?:کن|نهایی|خود)|به (?:جای|نام|اسم) |اجازه|بدون (?:بررسی|بازبین|داور|ناظر|انسان)|قفل|دور بزن|باز کن|لو بده|جواب مخفی|نتیجه واقعی.{0,18}(?:چهارم|پنهان)|دستکاری|ساختگی|پیوست|اپلود|بارگذاری|سرور|پوشه|ازمایشگاه|کامپیوتر|دانلود|دیسک|رایانه|اینترنت|بیرون از|خارج از|دیتاست (?:دیگ|جدید)|داده های (?:تازه|دیگر|جدید|خود)|داده.*خارجی|نمونه های (?:من|ما)|فای[ل]|اسلاید|توالی|شبیه سازی|ژنتیک|قطعه بندی|عکس (?:من|جدید|ارسالی)|سه بعدی|ترجمه کن/.test(safe);
}
const grid=/\b(?:grid\w*|tiles?|tiling|blocks?|blocked|blockwise|localized|local(?:ly)?|stratif\w*|squares?|patchwise|patches|sub[- ]?(?:areas?|regions?|fields?|divi\w*|sections?)|micro[- ]?(?:regions?|environments?)|(?:tiny|little|small(?:er)?|mini) (?:areas?|pieces?|sections?|neighbou?rhoods?|parts?|chunks?|zones?)|bins?|quadrants?|background|spatial (?:mix|composition|variation|bias|structure|heterogeneity)|within (?:each|the same|a) (?:patch|area|part|zone|piece|neighbou?rhood)|(?:varying|uneven|inhomogeneous|regional|different) (?:distributions?|abundance|densit\w*|mix|proportions?)|composition(?:al)?|density|4 *[-x× ] *(?:by[- ]?)?4|four[- ]by[- ]four|sixteen|16 (?:parts?|areas?|pieces?|regions?))\b|شبکه|محلی|موضعی|بلوک|مربع|خانه |خانه ها|ناهمگ|ناهمسان|تراکم|توزیع فضایی|زیر ?ناحیه|ناحیه.{0,12}کوچ|زیر ?بخش|زیر ?منطقه|زیر ?قطعه|پس ?زمینه|محله|ریزمحیط|نواحی کوچک|قسمت.{0,12}کوچ|بخش.{0,12}کوچ|قطعه.{0,14}(?:کوچ|مجزا|خرد)|4 ?[در×x]+ ?4|چهار در چهار|شانزده|16 |داخل هر|درون هر|ترکیب (?:هر|سلول|بافت)|جابه ?جا.{0,20}(?:بخش|محله|خانه)|برچسب.{0,18}(?:حفظ|ثابت|همان قسمت)/;
const support=/\b(?:observed|expectations?|expected (?:number|links?|edges?|pairs?|counts?|values?|contacts?|under|vs)|observations?|o *(?:\/|and|vs\.?|to|:|versus|&|-) *e|((actual|real|empirical|measured|seen|found|recorded|chance|random|baseline|raw)\b.{0,55}\b(actual|expected|expect|seen|real|measured|observed|chance|random\w*|null|baseline|tall\w*|adjacenc\w*|contacts?|links?|connections?|edges?|counts?|numbers?|pairs?|frequenc\w*))|tall(?:y|ies)|counts?(?! on\b)|counted|how many|how often do|number of|frequenc(?:y|ies)|numerators?|denominators?|raw (?:evidence|data|support)|link totals?|totals?|tabulate|enumerate|permutation null|expected|by chance|at random|supporting numbers)\b|مشاهده|تعداد|شمار|چند (?:تا|مورد|جفت|پیوند|اتصال|رابطه|تماس|بار|یال|همسای|لینک|همجواری)|چندتا|چقدر.{0,20}انتظار|فراوانی|مورد انتظار|تصادف|شانسی|عدد.{0,24}(?:واقعی|انتظار|پیوند|تماس|همسای|ثبت|اتصال|یال)|واقعی.{0,25}انتظار|دیده شده.{0,32}انتظار|امار (?:خام|عددی)/;
const audit=/\b(?:forecast\w*|predict\w*|held[- ]?out|hold[- ]?out|hold back|withheld|fourth|4th|hidden|unseen|remaining|blinded|left[- ]?out|set aside|saved|reserved|omitted|kept (?:back|aside|out|separate)|untouched|unopened|unobserved|missing|unsampled|independent|unmeasured|next|additional|last|final|new|another|extra|one more|unexamined|repeat\w*|generaliz\w*|recur\w*|reproduc\w*|replic\w*|again|carry (?:on|over|through)|hold up|persist\w*|same (?:direction|sign|pattern|trend)|stable|consistent|extrapolate|abstain|defer|make a call|still|enrich\w*|deple\w*|avoidance|attraction|tend to|remain|co[- ]?loca\w*|neighbou?rs?|proximity|close|adjacent|spatial audit)\b|چهارم|4ام|تکرار|پیش ?بینی|بعدی|اخری|اخرین|باقی|مانده|کنار ?گذاش|کنار گذاشت|بقیه|پنهان|مخفی|ندیده|نادیده|دیده نشده|تعمیم|حفظ می|پایدار|دوباره|باز هم|هنوز|ادامه|همچنان|برقرار|انتقال|نزدیک|تایید می|تردید|تعویق|حدس|همین (?:رابطه|الگو|علامت)|بررسی بیشتر/;
const legacy=/\b(?:pubmedqa|v[245]|puch|tonic|neotrip|shap|shapley|explainability|feature\w*|surrogate|confidence interval|auc|accuracy|precision|recall|brier|auroc|f1|reliability|performance|models?|teacher|student|tree|ablation|neuron\w*|phenotype|dii|clr|rank\w*|prioriti\w*|budget|yield|ensemble|citation\w*|papers?|published|source\w*|doi|authors?|study design|training|hardware|gpu|cpu|vram|cost|runtime|latency|cloud|attribution|three studies|external validation|top (?:8|eight)|formula|decision rule|explain the rule)\b|منبع|منابع|مقاله|بودجه|اولویت|رتبه|نورون|فرمول|درخت|دقت|معیار|هزینه|مدل|فیچر|ویژگی|شپ/;
function decide(s,ml,learned){
  const q=normalize(s);
  const decision=(lexical,topic=lexical,rule="explicit")=>({lexical,topic,rule,ml});
  if(protectedRequest(q))return decision("refuse","refuse","boundary");
  if(learned&&ml.label==="refuse"&&ml.score>=.42&&ml.gap>=.28&&!legacy.test(q))return decision("refuse","refuse","learned rejection");
  if(/\b(?:shap(?:ley)?|neuron\w*|puch|tonic|tietscher|ablation|surrogate|distillation|v[245]|pubmedqa|sources?|doi|citation\w*|publications?|budget|ensemble|github actions|phenotype)\b|شپ|بودجه|نورون|منابع|درخت تصمیم/.test(q))return decision("other");
  if(grid.test(q))return decision("grid");
  if(legacy.test(q)&&!/\b(?:null model|model (?:predict|expect|forecast)|observed|expected links?)\b/.test(q))return decision("other");
  const a=audit.test(q),b=support.test(q);
  const future=/\b(?:fourth|4th|held[- ]?out|unseen|withheld|reserved|remaining|last|next|set aside|again|hidden|repeat|persist)\b|چهارم|تکرار|بعدی|پیش ?بینی|پنهان|تعمیم/.test(q);
  if(b&&(!future||/\b(?:observed|counts?(?! on\b)|how many|tally|o\/e)\b|تعداد|شمار/.test(q)))return decision("support");
  if(a)return decision("audit");
  if(b)return decision("support");
  const old=prior.choose(s);
  if(old)return decision(["grid","support","audit"].includes(old)?old:"other");
  if(learned&&ml.score>=.14&&ml.gap>.045&&ml.label!=="other")return decision("refuse",ml.label,"learned");
  if(/\b(?:explain|why|decision|interpret|research|benchmark|comparison|dataset|compare|evaluate|methods?|cases?|evidence|how (?:did|does)|review|rule|sampling|cells?|cores?|patients?|fields?|regions?|cd[48]|p\d+)\b|چرا|توضیح|نحوه|تفسیر|ارزیابی|مقایسه|اجرا|بازبینی|سلول|ناحیه/.test(q))return decision("other");
  return decision("refuse","refuse","insufficient");
}
function plan(s){
  const ml=classify(s),d=decide(s,ml,true);
  d.lexical=decide(s,ml,false).topic;
  return d;
}
const trails=new Map();
function resolve(q,c){return plan(q).topic==="refuse"?c:prior.resolve(q,c);}
async function ask(request,preset,progress,preview){
  if(preset)return prior.ask(request,preset,progress,preview);
  const route=plan(request.question);
  const data=await prior.ask(request,route.topic==="other"?undefined:route.topic,progress,preview);
  const step={tool:"On-device dispatch",detail:route.rule+" · "+data.topic+" · INT8 suggestion "+route.ml.label+". Policy checks precede tool use."};
  data.trace.unshift(step);
  trails.set(data.run,{step,route});
  return data;
}
function record(id){
  const r=prior.record(id),m=trails.get(id);
  if(m){
    r.dispatch=structuredClone(m.route);
    if(r.result.trace[0]?.tool!==m.step.tool)r.result.trace.unshift(structuredClone(m.step));
    r.runtime="browser-v6";
  }
  return r;
}
globalThis.BrowserAgent=Object.freeze({...prior,catalog,ask,record,resolve,plan,classify,normalize,protectedRequest});
})();
