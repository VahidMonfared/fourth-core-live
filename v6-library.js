/* Explicit library mode. It cannot call a case tool, open a URL or release a case. */
(()=>{
"use strict";
const core=globalThis.BrowserAgent;
const base=new URL(".",document.currentScript.src);
const prefix=/^(?:(?:search(?: (?:the )?(?:evidence|library))?|library|sources search|find evidence|جستجو(?:ی شواهد)?|جست‌وجو|شواهد)\s*[:：]\s*)/i;
const ignore=new Set(("the do did how for does this is that with are our in an can it of to a what which if from we by my on some lets no be your would you was about where i me please tell using used could fourth core fourthcore study project and agent why there result results as at vs چه را و که به این یک ها های با چگونه کدام در از برای رو چطور چرا من ما یا تا است می از میشه کنم چند برای شده می کند ان هم ای کن چه ایجنت پروژه چهارم مورد کار توضیح بده").split(" "));
function tokens(text){
  const q=core.normalize(text).replace(/pubmed\s*qa|pqa[- ]l/g,"pubmedqa").replace(/gpt[- ]?4/g,"gpt4").replace(/جی پی تی/g,"gpt")
   .replace(/پاب ?مد(?: ?کیو ?ای)?/g,"pubmedqa").replace(/spatial ?bench/g,"spatialbench")
   .replace(/۴/g,"4").replace(/۹۰/g,"90").replace(/حریم خصوصی/g,"privacy").replace(/برچسب گذاری/g,"برچسب");
  return (q.match(/[a-z0-9ا-غف-ی]+/g)||[]).filter(t=>!ignore.has(t)&&t.length>=2).map(t=>
    t.replace(/(?:ies)$/,"y").replace(/([a-z]{3,})s$/,"$1").replace(/([a-z]{4,})(?:ing|ed)$/,"$1")
     .replace(/([ا-غف-ی]{3,})(ها|های|هایی|شون|شان)$/,"$1"));
}
function index(cards){
  const count=new Map();
  const docs=cards.map(c=>{
    const words=new Map();
    for(const [str,w] of [[c.title,2.8],[c.terms,2],[c.text,.55]]){
      for(const k of tokens(str))words.set(k,(words.get(k)||0)+w);
    }
    for(const k of words.keys())count.set(k,(count.get(k)||0)+1);
    return {c,words};
  });
  const mean=docs.reduce((n,d)=>n+d.words.size,0)/docs.length;
  return {docs,count,mean};
}
function retrieve(q,idx){
  const {docs,count,mean}=idx,words=[...new Set(tokens(q))];
  return docs.map(({c,words:terms})=>{
    let score=0;const hits=[];
    for(const t of words){
      const tf=terms.get(t);
      if(!tf)continue;
      const df=count.get(t),idf=Math.log(1+(docs.length-df+.5)/(df+.5));
      score+=idf*2.2*tf/(tf+1.2*(.65+.35*terms.size/mean));
      hits.push(t);
    }
    return {card:c,score,hits};
  }).filter(x=>x.score>=1.55&&x.hits.length).sort((a,b)=>b.score-a.score).slice(0,3);
}
let library;
async function load(){
  if(library)return library;
  const r=await fetch(new URL("library-v6.json",base),{cache:"no-cache"});
  if(!r.ok)throw Error("Evidence library unavailable.");
  const {cards}=await r.json();
  if(!Array.isArray(cards)||!cards.length||cards.some(c=>![c.id,c.title,c.terms,c.text,c.source,c.url].every(x=>typeof x==="string"&&x.length)
   ||!/^(?:https:\/\/|\.[/][a-zA-Z])/.test(c.url)))throw Error("Invalid library entry.");
  return library=index(cards);
}
function searchOnly(q){
  return prefix.test(String(q).trim());
}
function rankCards(q,idx){
  const query=q.trim().replace(prefix,"");
  if(!query||q.length>300||/https?:|www\.|[<>@\\]|[0-9]{6}|\b(?:P\d\d|[0-9]+_[AB])\b/i.test(query))return [];
  return retrieve(query,idx);
}
const records=new Map();
async function ask(req,preset,progress=()=>{},preview){
  if(preset||!searchOnly(req.question))return core.ask(req,preset,progress,preview);
  const matches=rankCards(req.question,await load());
  const d=await FourthStudy.ask({...req,use_llm:false},"compare","Evidence library");
  const first=matches[0]?.card;
  d.topic="library";d.engine="Local library";
  const excerpt=c=>c.title+"\n"+c.text+"\n\nSource · "+c.source;
  d.answer=first?excerpt(first):"No matching source found. Try a study topic such as GPU energy, SHAP, or PubMedQA. No case was examined.";
  d.trace=[{tool:"Study library",detail:"Extractive search of "+library.docs.length+" curated passages. No case data or external lookup."},
    {tool:"Term matches",detail:matches.length?matches.map(x=>x.card.id+" · "+x.hits.join(", ")).join(" / "):"No supported match."}];
  d.references=matches.map(x=>({id:x.card.id,title:x.card.title,url:x.card.url}));
  if(req.use_llm&&first){
    if(preview)preview(d);
    try{
      const more=library.docs.map(x=>x.c).filter(c=>!matches.some(m=>m.card.id===c.id));
      const options=[...matches.slice(1).map(m=>m.card),...more.filter(c=>["scope","audit","review","tools","privacy","geometry"].includes(c.id))].slice(0,3);
      const {select}=await import("./copilot.mjs?v=2");
      const picked=await select(req.question,d.answer,options.map(x=>[x.id,x.title]),progress),c=options.find(o=>o.id===picked.key);
      if(!c)throw Error("Invalid source");
      d.follow={...picked,answer:excerpt(c)};
      d.engine="Library + SmolLM2";
      if(!d.references.some(r=>r.id===c.id))d.references.push({id:c.id,title:c.title,url:c.url});
      d.trace.push({tool:"Local SmolLM2",detail:"Selected related reading only · "+c.id+". Text and values are fixed."});
    }catch{d.warning="Local language model unavailable. The retrieved passage is unchanged.";}
  }
  records.set(d.run,structuredClone(d));return d;
}
function record(run){
  const entry=records.get(run);
  if(!entry)return core.record(run);
  return structuredClone({...FourthStudy.record(run),result:entry,topic:"library",runtime:"browser-v6",code:core.repo});
}
globalThis.BrowserAgent=Object.freeze({...core,ask,record,searchOnly,rankCards,index,
  resolve:(q,c)=>searchOnly(q)?c:core.resolve(q,c),libraryMatches:async q=>rankCards(q,await load())});
})();
