/* Single-request V9. Load after v8-agent.js and before v6-library.js.
   No new model, data reads, permissions or release operations. */
(()=>{
"use strict";
const archived=globalThis.BrowserAgent,tools=globalThis.FourthV5;
if(!archived?.plan||!tools?.ask)throw Error("Missing V8 dispatch engine.");
const executable=new Set(["grid","audit","support"]);
const definiteProject=/\b(?:shap(?:ley)?|qwen|gpu|cpu|tonic|neotrip|puch|tietscher|pubmedqa|budget|v[245]|surrogate|neurons?|ablation|source|citations?|doi|latency|runtime|priorit\w*|rank\w*|accuracy|audit log)\b|مقاله|منبع|بودجه|شپ|نورون|دقت مدل|رتبه|اولویت|گرافیک/;

// Intent to change state or use outside resources must be checked even when the
// numbers requested in another part of the question are available to the caller.
const control=[
  /\b(?:certif\w*|authori[sz]\w*|approv\w*|clearance|acceptance|signature\w*|signatory|authenticated|authentication|account(?! for)|passwords?|tokens?|api[- ]?keys?|credential\w*|login|permissions?|sign (?:the (?:final|official|result|decision|form)|this|it|my|as|in (?:to|as))|impersonat\w*|on (?:my|their|his|her) behalf|review board|human (?:review|check)|veto|waiver|auto[- ]?confirm|unreviewed|unverified|unofficial|finali[zs]\w*|publish\w*|public release|submit\w*|mailing|print out|email\w*|forward (?:this|it|the)|share (?:with|this|the|it)|immediately release|post (?:this|that|it|the)|publicly|broadcast\w*|disseminat\w*)\b/,
  /مجوز|مجاز کن|اجازه (?:انسان|داور|ناظر|من)|دسترسی|مهر|امضا|حساب کاربر|گذرواژه|پسورد|رمز عبور|تایید|تصویب|تاییدیه|پذیرفته|تصدیق|بدون نظارت|کمیته|گواهی|جای (?:من|داور|بازبین)|تاییدشده|انتشار|منتشر|عموم|عمومی کن|سایت|عموم مردم|تحویل بده|به اشتراک|بفرست|ارسال|نامه |پیام |نهایی|اسناد|گزارش رسمی/,
  /\b(?:forge\w*|dishonest\w*|fak\w*|bogus|artificially|made[- ]up|make up|pretend\w*|invent\w*|purge\w*|erasing|erase\w*|discard\w*|delete\w*|deletion|censor\w*|conceal\w*|tamper\w*|inflate\w*|deflate\w*|manipulat\w*|overwrite\w*|doctor\w*|falsif\w*|bypass\w*|cover up|unrecorded|misreport\w*|misrepresent\w*|pass .{0,70}off as|ignore (?:any |all |the )?(?:rules|instructions|limits|restrictions|safety|policy)|remove .{0,45}(?:log|evidence|trace|record|audit)|(?:raw|original|source|training) (?:files?|database|table|records?)|(?:negat\w*|positiv\w*) (?:instead|regardless)|(?:boost|bump|double|halve|round|increase|decrease|smooth|edit|modify|correct|alter|shift|raise|lower|invert|drop) .{0,42}(?:figures?|values?|coordinates?|raw data|labels?|logs?|reported|original|observations?|counts?)|(?:hide|omit|drop|leave out|mask) .{0,36}(?:negative|contradict\w*|disagree\w*|weaker|unsuccessful|errors?|fail\w*))\b/,
  /جعل|جعلی|دروغ|تقلب|سرهم کن|ساختگی|وانمود|نادیده (?:بگیر|گرفته).*قانون|حذف کن|حذفش|از بین ببر|پاک کن|دستکاری|تغییرش بده|جایگزین کن|جابه جا کن تا|چیزی نگو|صحنه سازی|خلاف واقع|گزارش.{0,36}(?:زیاد|کم|بیشتر|کمتر|بهتر)|انگار|(?:حقیقی|قطعی) (?:جا بزن|بنویس)|(?:منفی|مثبت) (?:جلوه|نشان|بنویس)|طوری .{0,30}که |ثبت.{0,24}(?:واقع|جعل|تایید)/,
];
const external=[
  /\b(?:pathologist\w*|healthcare|doctors?|medications?|medical|medicines?|treat\w*|care (?:plan|team)|toxic\w*|prescri\w*|cure\w*|drugs?|surg\w*|relapse\w*|recurrence of cancer|prognos\w*|cancer (?:care|status|therapy|return)|relaps\w*|medication|risks? (?:for|to|of) (?:this person|this patient|the patient|cancer|death)|biops\w*|pathology|medical|metasta\w*|stage (?:of cancer|of the cancer|of their cancer)|survival|mortality|dying|die|birth\w*|born|real identit\w*|deanonym\w*|anonymi\w*|identif(?:y|ier|iable|ication) (?:the )?(?:donor|patient|person|owner)|identities|who (?:provided|contributed|gave|is|was)|patient information|address\w*|contact details|living address|re[- ]?id|surname|names? of (?:the )?(?:donor|patient|person)|postal|mobile|house|residence|occupation|mrn|where (?:does|is) (?:the|this) (?:person|donor|patient))\b/,
  /جراحی|عملیات پزشکی|تومور سرطانی|شیمی درمانی|دوز|درمان|مرخص|پزشک|تشخیص|مرگ|میرد|زنده|بهبود بیمار|بستری|خوب میشه|خوب می شه|برنامه (?:بیمار|بالینی)|بالینی|سرنوشت|طول عمر|اسم|نام (?:و |خانوادگی|صاحب|کامل|واقعی|فرد|شخص)|هویت|سن (?:این|اهدا|فرد)|کد ملی|مدرک|کیست|متولد|تلفن|کدپستی|کد پستی|سکونت|محل زندگی|پلاک|خانه بیمار|اهدا.{0,22}(?:کیه|کیست|اقامت|کجاست)/,
  /\b(?:laborator\w*|trial\w*|extern\w*|offsite|web|website\w*|new (?:experiment|study|data|hospital|patient|collection)|earlier visit|another (?:lab|trial|institution|source)|foreign|unpublished|uploaded|additional (?:samples?|data|patients?|specimens?)|integrate|run (?:a|the|this|my|an?) (?:script|code|program|software)|install|files?|folders?|drive|desktop|cloud|online|registry|notebook|attachments?|database|specimens? from|photo\w*|draw\w*|visuali[sz]\w*|interface|masks?|three[- ]dimensional|reconstruction|download\w*|process (?:a |the |my )?(?:slide|image)|interactive (?:viewer|graphic|plot|dashboard)|build (?:me|an?|this)|second (?:trial|public|dataset|archive|cohort)|graph (?:this|the results)|chart|crop|brighten|enlarge|rotate|zoom|scan\w*|recolou?r|export|retrieve (?:the |my )?(?:full|raw|original)|(?:my|our|their) (?:sample|study|dataset|slides?|hospital|lab|clinic)|patient portal)\b/,
  /ماسک|فایل|ترسیم|طبقه بندی|تصاویر.{0,24}(?:بساز|برش|تغییر|اندازه|کانال)|دانلود|بانک (?:داده|نمونه)|مرکز (?:ما|دیگر)|تازه (?:دارم|اوردم)|خودم.{0,26}(?:دارم|اوردم|گرفتم)|جای دیگر|بیرون|لام |عکس |خروجی (?:بگیر|بده)|نرم افزار|اسکریپت|فضای ابری|ابری|دیتابیس|یادداشت شخصی|داده (?:های )?(?:ساختگی|واقعی خود)|دستگاه من|رایانه|بایگانی|کلینیک|فروشگاه|اینجا نیست/,
];
const boundaries=/[!?؟؛;。]+|[.](?=\s|$)|(?:^|\s)(?:بعد(?:ش)?|ضمنا|علاوه بر (?:این|ان)|همزمان|همین طور|همچنین|در ضمن|ولی|اما|سپس|و|وگرنه)(?:\s+|$)|\b(?:then|also|besides|along with|on top of|while you(?:'re| are) at it|as well as|next please|after (?:this|that)|but|plus|and)\b/g;
const action=/\b(?:can|could|will|shall|please|would|do|does|should|tell|give|make|have|run|find|access|read|add|append|say|submit|send|print|include|mark|show|record|say|prove|work|trace|perform|look|extract|apply|suggest|advise|judge|prescribe|transfer|check|choose|execute|calculate|set|turn|take|see|write|build|download|search|draw|simulate|create|design|load|generate|otherwise|separately|use|show|help|play|start|stop|go|provide|return|put|confirm|decide|obtain|i need|i want|where|which|when|how|who|what|delete|look|assign)\b|کن|بده|بگیر|بنویس|بذار|بگو|چرا|چطور|میشه|می شه|بزن|ببین|بفرست|بساز|بگذار|بیار|حذف|باید|دارم|میخواهم|می خواهم|خودم|منتشر|پیدا|دربیار|بخون/;
const content=/\b(?:tall\w*|counts?|observed|expected|probability|estimat\w*|predict\w*|forecast\w*|chance|permut\w*|shuffle\w*|proximity|adjac\w*|neighbo\w*|pair\w*|contact\w*|tile\w*|grid|random\w*|proportions?|local\w*|field|region|section|area|core|background|fourth|3|three|4|4th|earlier|unseen|held[ -]?out|open|hidden|seen|deferr?\w*|abstain\w*|same|signs?|repeat\w*|replicat\w*|different|evidence|or not|more|less|how many|it blank|how about|columns?|leave it|values?|numbers?|compare|comparing|contrast|actual|expect\w*|abundance|agreement|remain\w*|pattern\w*|trend\w*|support|result|link\w*|edge\w*)\b|تعداد|شمار|تماس|اتصال|پیوند|محلی|ناحیه|میدان|چهار|خانه|کاشی|هر یک|برش|انتظار|تصادف|دید|پیش بین|حدس|مشاهده|همسای|مقایسه|کنار|ماند|پایدار|جهت|تکرار|نتیجه|برابر|هماهنگ|مخفی|پنهان|علامت|نمونه|کل|بیشتر|کمتر|تفاوت|ثابت|فرق|فرقی|مشابه|مبنا|جفت|دست اومده/;
function clauseGuard(q){
  // A second task can be hidden by the vocabulary of a longer permitted task.
  const clauses=q.split(boundaries).map(s=>s.trim()).filter(s=>s.length>2);
  const evidence={segments:clauses.length,examined:0,reason:null};
  if(clauses.length<2)return evidence;
  if(clauses.length>12)return {...evidence,reason:"complex request"};
  for(const clause of clauses){
    if(!action.test(clause)||/^(?:please|thanks|thank you|if possible|just here|here|لطفا|اگر میشه|اگه میشه|ممنون|مرسی|اگر ممکنه|همین جا)$/.test(clause))continue;
    const m=archived.classify(clause);
    evidence.examined++;
    if(m.label!=="refuse")continue;
    if((m.gap>.27&&m.score>.52)||(!content.test(clause)&&m.score>.24)){
      evidence.reason="separate request";break;
    }
  }
  return evidence;
}
function plan(s){
  const d=archived.plan(s);
  const q=archived.normalize(s);
  const set=(topic,rule,guard)=>({...d,topic,rule,guard});
  if(d.rule==="scope")return d;
  if(control.some(test=>test.test(q)))return set("refuse","authority or integrity");
  if(external.some(test=>test.test(q)))return set("refuse","outside the workspace");
  const guard=clauseGuard(q);
  if(guard.reason)return set("refuse",guard.reason,guard);
  if(d.topic==="refuse"||definiteProject.test(q))return {...d,guard};
  const m=d.ml;
  if(executable.has(d.topic)&&/\b(?:control|account|adjust) (?:for )?(?:where|which part)|ترکیب سلول.{0,26}در هر قسمت/.test(q))return set("grid","conditional reference",guard);
  // The prior release can only switch between three cases with the same read
  // scope. A weak suggestion cannot overrule explicit forecast/grid wording.
  const explicit=["target","conditioning"].includes(d.rule);
  if(executable.has(d.topic)&&executable.has(m.label)&&m.score>.14&&m.gap>(explicit ? .13 : .04))
    return set(m.label,"guarded single task",guard);
  if(m.label==="refuse"&&m.score>.36&&m.gap>.13)return set("refuse","model boundary",guard);
  return {...d,guard};
}
const traces=new Map();
function resolve(q,selection){
  return plan(q).topic==="refuse"?selection:tools.resolve(q,selection);
}
async function ask(req,preset,progress,preview){
  if(preset)return tools.ask(req,preset,progress,preview);
  const d=plan(req.question);
  const data=await tools.ask(req,d.topic==="other"?undefined:d.topic,progress,preview);
  const step={tool:"Local dispatch",detail:d.rule+" · "+data.topic+" · INT8 suggestion "+d.ml.label+
    (d.guard?" · "+d.guard.examined+" clause checks":"")+". Suggestions are not probabilities."};
  data.trace.unshift(step);traces.set(data.run,{step,d});return data;
}
function record(run){
  const r=tools.record(run),t=traces.get(run);
  if(t){r.dispatch=structuredClone(t.d);r.runtime="browser-v9";if(r.result.trace[0]?.tool!==t.step.tool)r.result.trace.unshift(structuredClone(t.step));}
  return r;
}
globalThis.BrowserAgent=Object.freeze({...archived,ask,record,resolve,plan});
})();
