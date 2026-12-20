/* Exact decomposition of the trained top-versus-second margin. No calls to a study tool. */
(()=>{
"use strict";
const display={grid:"Local background",audit:"Forecast",support:"Link counts",other:"Study tools",refuse:"Decline"};
function explain(q,api,model){
  const d=api.plan(q);
  if(!["grid","support","audit"].includes(d.topic))return null;
  const sorted=Object.entries(d.ml.scores).sort((a,b)=>b[1]-a[1]);
  const [a,b]=sorted.slice(0,2).map(([k])=>model.labels.indexOf(k)+1);
  const text=api.normalize(q);
  const words=[...text.matchAll(/[a-z0-9ا-غف-ی]+/g)].map(r=>({word:r[0],start:r.index,end:r.index+r[0].length,effect:0}));
  if(!words.length)return null;
  for(const {kind,vocab,scale} of model.blocks){
    const occ=new Map();
    const add=(s,i,j=i)=>{
      if(!Object.hasOwn(vocab,s))return;
      if(!occ.has(s))occ.set(s,[]);
      occ.get(s).push([i,j]);
    };
    for(const [i,{word}] of words.entries()){
      if(kind===0)add(word,i);
      if(kind===1&&i>0)add(words[i-1].word+word,i-1,i);
      if(kind===2){
        const padded=" "+word+" ";
        for(const size of [3,4,5])for(let j=0;j<=padded.length-size;j++)add(padded.slice(j,j+size),i);
      }
    }
    let norm=0;
    for(const [token,list] of occ)norm+=Math.pow((1+Math.log(list.length))*vocab[token][0],2);
    if(!norm)continue;
    for(const [token,list] of occ){
      const v=vocab[token];
      const mass=(v[a]-v[b])*(1+Math.log(list.length))*v[0]*scale/Math.sqrt(norm);
      for(const [i,j] of list){words[i].effect+=mass/(2*list.length);words[j].effect+=mass/(2*list.length);}
    }
  }
  const gap=sorted[0][1]-sorted[1][1],residual=words.reduce((n,w)=>n+w.effect,0)-gap;
  if(!Number.isFinite(residual)||Math.abs(residual)>1e-7)throw Error("Dispatch model mismatch.");
  const ranking=words.map((w,i)=>({...w,i})).sort((x,y)=>y.effect-x.effect||x.i-y.i);
  return {words,ranking,gap,residual,first:sorted[0][0],second:sorted[1][0],action:d.topic,text};
}
function removeOne(x,i,api){
  const w=x.words[i],s=(x.text.slice(0,w.start)+" "+x.text.slice(w.end)).replace(/\s+/g," ").trim();
  const shorter=api.plan(s);
  return {label:shorter.ml.label,action:shorter.topic};
}
if(typeof module!=="undefined"){module.exports={explain,removeOne};return;}
const base=new URL(".",document.currentScript.src);
let model;
const api=globalThis.BrowserAgent;
const elem=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text||"";if(cls)n.className=cls;return n;};
function install(data,q){
  if(!data?.trace?.some(x=>x.tool==="Local dispatch")||!["audit","support","grid"].includes(data.topic))return;
  const box=document.getElementById("response"),details=elem("details",null,"word8"),content=elem("div");
  details.append(elem("summary","Why this tool?"),content);box.append(details);
  details.addEventListener("toggle",async()=>{
    if(!details.open||content.childElementCount)return;
    content.append(elem("p","Computing word contributions on this device…"));
    try{
      if(!model){
        const r=await fetch(new URL("dispatch-v8.json",base),{cache:"force-cache"});
        if(!r.ok)throw Error("No local weights");
        model=await r.json();
      }
      const result=explain(q,api,model);
      if(!result||!details.isConnected||result.action!==data.topic)throw Error("Unavailable");
      const lead=elem("p","Classifier · "+display[result.first]+" over "+display[result.second]+". Margin "+result.gap.toFixed(3)+".");
      const view=elem("div",null,"word-buttons8"),impact=elem("p",null,"word-impact8");
      const labels=elem("p","Select a word to omit it from the routing calculation. Teal favors the first label. Rust favors the runner-up. This cannot run or release a case.");
      const more=elem("p","Word and character terms share credit across occurrences. Adjacent word terms split it equally. The full sum matches the model margin. These values explain the text classifier, not the tissue.");
      const top=result.ranking[0],chosen=[...result.ranking].sort((a,b)=>Math.abs(b.effect)-Math.abs(a.effect)).slice(0,6);
      if(!chosen.includes(top))chosen[chosen.length-1]=top;
      for(const item of chosen){
        const btn=elem("button",null,item.effect>=0?"positive8":"negative8");
        btn.type="button";btn.append(elem("bdi",item.word),elem("span",(item.effect>=0?"+":"")+item.effect.toFixed(3)));
        btn.onclick=()=>{
          const t=removeOne(result,item.i,api);
          impact.textContent="Omitting “"+item.word+"” · Classifier → "+display[t.label]+". Action → "+(display[t.action]||"Study tools")+". "+(t.action===data.topic?"The action holds.":"The proposed action changes.");
          for(const e of view.children)e.setAttribute("aria-pressed",String(e===btn));
        };
        view.append(btn);
      }
      content.replaceChildren(lead,labels,view,impact,more);
      const selected=chosen.indexOf(top);
      view.children[Math.max(selected,0)].click();
    }catch{content.replaceChildren(elem("p","Word attribution is unavailable for this run. The original answer is unchanged."));}
  });
}
globalThis.FourthExplain8=Object.freeze({install});
})();
