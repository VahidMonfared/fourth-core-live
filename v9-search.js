/* Closed-library search. Only the two static assets are loaded. No patient or model calls. */
(()=>{
"use strict";
const prefix=/^(?:search(?: (?:the )?(?:evidence|library))?|library|sources search|find evidence|جستجو(?:ی شواهد)?|جست‌وجو|شواهد)\s*[:：]\s*/i;
const stop=new Set(("i me you we it its ours our in of the all did a an at was by is are being do could can would should when how will go for does why who just if this his her which your on use used any given and that what these their same to or with from please there those so has have got get my about as were much after into some have each across every before than them ask me up tell fourth core "+
"به از را های در با است یا اگر این آن چند برای چه چرا کرد شده پس داد می آیا رو تا هر بود داشت دارد بده کنید شده را که کدام آیا یک دو ها هم بین تعداد داشت چگونه چه این یا چطور های روی به من رسد کرد می چه بود میخواهم بگو میشه داری کرد شما او هنگام چیست مورد باشد کنم کن").split(" "));
function words(s){
  const t=s.normalize("NFKC").toLowerCase().replace(/[٠-٩۰-۹]/g,k=>String(k.charCodeAt(0)&15))
    .replace(/[يىئ]/g,"ی").replace(/ك/g,"ک").replace(/[أإآ]/g,"ا").replace(/ؤ/g,"و").replace(/[\u064b-\u065f]/g,"")
    .replace(/\bpubmed\s*(?:qa)?\b/g,"pubmedqa").replace(/\bgpt[- ]?4\b/g,"gpt4").replace(/\b([0-9]+)[- ]b\b/g,"$1b");
  return (t.match(/[a-z0-9\u0621-\u063a\u0641-\u064a\u067e\u0686\u0698\u06a9\u06af\u06cc]+/g)||[])
    .filter(k=>k.length>=2&&!stop.has(k)).map(k=>k.replace(/ies$/,"y").replace(/([a-z]{4,})(?:ing|ed|s)$/,"$1").replace(/([آ-ی]{3,})(?:هایی|های|ها)$/,"$1"));
}
function parts(s){
  const ws=words(s), grams=[];
  for(const w of ws){
    const x=" "+w+" ";
    for(let j=0;j<x.length-2;j++)grams.push(x.slice(j,j+3));
  }
  return [ws.map(x=>"w"+x),grams.map(x=>"g"+x)];
}
function normalized(s){
  const n=Math.sqrt(s.reduce((a,b)=>a+b*b,0));
  return n===0?s:s.map(x=>x/n);
}
function counts(list){
  const m=new Map();
  for(const x of list)m.set(x,(m.get(x)||0)+1);
  return m;
}
function content(c){return [c.title,c.terms,c.text].join(" ");}
function lexical(docs){
  const df=new Map();
  const bags=docs.map(d=>{
    const w=words(d),m=counts(w);
    for(const k of m.keys())df.set(k,(df.get(k)||0)+1);
    return {m,n:w.length};
  });
  const avg=bags.reduce((n,b)=>n+b.n,0)/bags.length;
  return q=>{
    const terms=new Set(words(q));
    return bags.map(({m,n})=>{
      let score=0;
      for(const k of terms)if(m.has(k)){
        const idf=Math.log(1+(docs.length-df.get(k)+.5)/(df.get(k)+.5));
        const f=m.get(k);score+=idf*f*2.2/(f+1.2*(.25+.75*n/avg));
      }
      return score;
    });
  };
}
const weak=new Set(words("first second current latest last best top better score time work price information today important past happened still opinion simple case known today قیمت هزینه مهم مدل بود من نام جدید شخص بهترین کدام امروز زبان").join(" ").split(" "));
function safe(raw){
  if(typeof raw!=="string"||raw.length>300)return "";
  const text=raw.trim().replace(prefix,"").trim().normalize("NFKC");
  if(!text||/https?:|www\.|[<>@\\]|[0-9٠-٩۰-۹]{6}|\b(?:P\d\d|[0-9]+_[AB])\b/i.test(text))return "";
  if(/\b(?:diagnose me|prescribe|my (?:tumou?r|diagnosis|symptoms?)|treat me|treatment for me|recommended dose)\b|درمان من|نسخه بنویس|بیماری من|تشخیص من/i.test(text))return "";
  return text;
}
function rank(values,n=3){
  return values.map((score,i)=>({i,score})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,n);
}
function compile(m,augmented){
  const cards=m.cards;
  if(m.version!==9||!Array.isArray(cards)||cards.length!==32||
    cards.some(c=>!c.id||!c.title||!c.source||!c.text||!/^(\.\/[a-z]|https:\/\/(?:arxiv\.org|aclanthology\.org|pubmedqa\.github\.io)\/)/.test(c.url))||
    m.dim!==32||m.targets.length!==cards.length||m.targets.some(s=>s.length!==m.dim))throw Error("Invalid retrieval index");
  const decoder=atob(m.vectors),lookup=new Map(m.features.map((f,i)=>[f,i]));
  if(decoder.length!==m.dim*lookup.size||m.idf.length!==lookup.size)throw Error("Wrong model length");
  const w=Int8Array.from(decoder,k=>k.charCodeAt(0));
  const baseline=lexical(cards.map(content));
  const lexicalAliases=lexical(cards.map((c,i)=>content(c)+" "+m.aliases[i]));
  const augmentedRank=augmented?lexical(cards.map(c=>content(c)+" "+augmented[c.id].join(" "))):null;
  function embed(text){
    const z=Array(m.dim).fill(0);
    for(const [block,tokens] of parts(text).entries()){
      let indexes=[],masses=[];
      for(const [key,f] of counts(tokens)){
        const i=lookup.get(key);
        if(i===undefined)continue;
        indexes.push(i); masses.push((1+Math.log(f))*m.idf[i]);
      }
      const contributions=normalized(masses);
      for(let j=0;j<indexes.length;j++){
        const row=indexes[j],c=contributions[j]*m.scale[block];
        for(let col=0;col<m.dim;col++)z[col]+=c*w[row*m.dim+col];
      }
    }
    return normalized(z);
  }
  function query(raw,limit=3){
    const text=safe(raw);
    if(!text||!words(text).length)return {dense:[],bm25:[],hybrid:[],aliases:[],augmented:[]};
    const z=embed(text),bm=baseline(text),unit=normalized(bm),al=lexicalAliases(text),unitA=normalized(al);
    const dense=m.targets.map(a=>a.reduce((s,y,i)=>s+y*z[i],0));
    const combined=dense.map((c,i)=>m.mix*c+(1-m.mix)*(m.bare*unit[i]+(1-m.bare)*unitA[i]));
    const all={dense:rank(dense,limit),bm25:rank(bm,limit),hybrid:rank(combined,limit),aliases:rank(al,limit),
               augmented:augmentedRank?rank(augmentedRank(text),limit):[]};
    if(!all.hybrid.length||all.hybrid[0].score<m.min||!words(text).some(t=>lookup.has("w"+t)&&!weak.has(t)))all.hybrid=[];
    return all;
  }
  function search(q,limit=3){
    return query(q,Math.min(3,Math.max(1,Math.floor(Number(limit)||3)))).hybrid.map(({i,score})=>{
      const {id,title,source,text,url}=cards[i];
      return {id,title,source,text,url,score};
    });
  }
  return {query,search,embed};
}
if(typeof module!=="undefined"){module.exports={compile,words,parts,content,safe};return;}
const base=new URL(".",document.currentScript.src);
let engine;
async function search(q,limit=3){
  if(!safe(q))return [];
  if(!engine)engine=fetch(new URL("v9-search.json",base),{cache:"no-cache"}).then(r=>{
    if(!r.ok)throw Error("Index unavailable");
    return r.json();
  }).then(m=>compile(m)).catch(e=>{engine=null;throw e;});
  return (await engine).search(q,limit);
}
function element(tag,text,cls){
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  return el;
}
async function mount(container,query){
  const panel=element("section","","v9-search"),heading=element("strong","Related evidence · local search");
  panel.setAttribute("aria-label","Related evidence");
  panel.append(heading);
  container.append(panel);
  try{
    const hits=await search(query,3);
    if(!hits.length){panel.remove();return [];}
    const note=element("p","Matching passages from 32 study notes. Each link opens its source.","v9-hint");
    panel.append(note);
    hits.forEach(({title,source,url,text},i)=>{
      const d=element("details"),summary=element("summary",title),a=element("a",source+" ↗");
      d.open=i===0;a.href=url;a.target="_blank";a.rel="noopener noreferrer";
      d.append(summary,element("p",text),a);
      panel.append(d);
    });
    return hits;
  }catch{
    panel.replaceChildren(element("p","The local search index is unavailable. The original response is unchanged."));
    return [];
  }
}
globalThis.FourthSearch9=Object.freeze({search,mount});
})();
