"use strict";
(() => {
  const classes = ["yes", "no", "maybe"];
  const title = key => key[0].toUpperCase() + key.slice(1);
  const metrics = {
    macro_f1:"Macro F1", accuracy:"Accuracy", balanced_accuracy:"Balanced accuracy",
    yes:"Yes recall", no:"No recall", maybe:"Maybe recall"
  };
  const pct = x => (x * 100).toFixed(1) + "%";
  const fmt = (key,x) => key === "macro_f1" ? x.toFixed(3) : pct(x);
  const sign = (x,places=0) => (x < 0 ? "−" : x > 0 ? "+" : "") + Math.abs(x).toFixed(places);
  const nameOf = key => key === "V9" ? "Fourth Core V9" : key;
  const score = (m,key) => classes.includes(key) ? m.by_class[key].recall : m[key];

  function validate(data,stats) {
    const {models, n, shared, v9_vs_peers:pairs} = data.panels.full;
    const {peers} = data.protocol;
    const ensure = b => {if (!b) throw Error("Incompatible measurements");};
    const same = (a,b) => ensure(Number.isFinite(a) && Math.abs(a-b)<1e-10);
    const probability = p => ensure(Number.isFinite(p) && p>=0 && p<=1);
    ensure(n===500 && peers.length===10 && new Set(["V9",...peers]).size===11);
    ensure(stats.protocol.draws===100000 && stats.protocol.post_hoc===true);
    const v = models.V9;
    for (const key of ["V9", ...peers]) {
      const m = models[key];
      const cells = classes.map(k=>m.by_class[k]);
      ensure(m.n===n && m.invalid===0);
      for (const [j,c] of cells.entries()) {
        ensure(c.support===[276,169,55][j] && Number.isInteger(c.correct) &&
               Number.isInteger(c.predicted) && c.correct>=0 && c.correct<=Math.min(c.support,c.predicted));
        same(c.recall, c.correct/c.support);
        same(c.f1, 2*c.correct/(c.predicted+c.support));
      }
      const total = key => cells.reduce((a,c)=>a+c[key],0);
      same(total("correct"),m.correct);
      same(total("predicted"),n);
      same(m.accuracy,m.correct/n);
      same(m.macro_f1,total("f1")/3);
      same(m.balanced_accuracy,total("recall")/3);
      if (key==="V9") continue;
      const p = pairs[key].overall;
      same(p.net,v.correct-m.correct);
      same(p.difference_pp,100*p.net/n);
      same(p.both_correct+p.wins,v.correct);
      same(p.both_correct+p.losses,m.correct);
      same(p.wins+p.losses+p.both_correct+p.neither_correct,n);
      probability(p.p_holm);
      for (const k of ["macro_f1","balanced_accuracy"]) {
        const t = stats.comparisons[key][k];
        same(t.difference,v[k]-m[k]);
        ensure(t.ci95.length===2 && t.ci95.every(x=>Number.isFinite(x)&&Math.abs(x)<=1)
               && t.ci95[0]<=t.ci95[1]);
        probability(t.p_holm_22);
      }
    }
    const q = models["Qwen 3.7 Plus"];
    ensure(v.correct===404 && q.correct===408 && v.by_class.maybe.correct===11 &&
           q.by_class.maybe.correct===1 && peers.every(k=>v.macro_f1>models[k].macro_f1));
    ensure(peers.filter(key=>stats.comparisons[key].macro_f1.p_holm_22<.05).join()==="Llama 3.1 8B");
    const misses = classes.map(k=>shared.by_class[k].all_wrong);
    ensure(misses.every(x=>Number.isInteger(x)&&x>=0) && misses[2]===26 &&
           misses.reduce((a,b)=>a+b,0)===38 && shared.total.all_wrong===38);
    return {models,peers,pairs,stats:stats.comparisons,shared};
  }

  function rank(data,key) {
    if (!Object.hasOwn(metrics,key)) throw Error("Unknown measure");
    const rows = ["V9", ...data.peers].map(name=>({name,value:score(data.models[name],key)}));
    rows.sort((a,b)=>b.value-a.value);
    rows.forEach((a,i)=>{a.rank=i && a.value===rows[i-1].value ? rows[i-1].rank : i+1;});
    return rows;
  }

  function compare(data,key) {
    if (!data.peers.includes(key)) throw Error("Unknown reader");
    const local = data.models.V9, peer = data.models[key];
    const cells = classes.map(c=>({name:title(c),a:local.by_class[c],b:peer.by_class[c]}));
    return {local,peer,cells,pair:data.pairs[key].overall,stats:data.stats[key]};
  }

  function mount(data,doc) {
    const el = id => doc.getElementById(id);
    function node(tag,label="",cls="") {
      const o=doc.createElement(tag);
      if (cls) o.className=cls;
      o.textContent=label;
      return o;
    }
    function bar(x) {
      const track=node("span","","rail"), fill=node("i");
      track.setAttribute("aria-hidden","true");
      fill.style.width=(x*100)+"%";
      track.append(fill);
      return track;
    }
    const select=el("peer");
    for (const k of data.peers) {
      const option=node("option",k);
      option.value=k;
      select.append(option);
    }
    select.value="Qwen 3.7 Plus";

    function showPair() {
      const key=select.value;
      const {local,peer,cells,pair,stats}=compare(data,key);
      el("other").textContent=key;
      el("strips").replaceChildren();
      for (const {name,a,b} of cells) {
        const group=node("div","","stratum");
        group.append(node("strong",name+" · "+a.support+" questions"));
        for (const x of [a,b]) {
          const strip=node("div","","strip");
          const caption=(x===a ? "V9" : key)+" · "+x.correct+" of "+x.support+" · "+pct(x.recall);
          const value=node("b",x.correct+"/"+x.support+" · "+pct(x.recall));
          strip.setAttribute("role","img");
          strip.setAttribute("aria-label",caption);
          strip.title=caption;
          strip.append(bar(x.recall),value);
          group.append(strip);
        }
        el("strips").append(group);
      }
      el("net").textContent=sign(pair.net);
      const table=el("scores");
      table.replaceChildren();
      function row(label,left,right) {
        const r=node("div","","score");
        r.append(node("span",label),node("b",left),node("b",right));
        table.append(r);
      }
      row("Reader","V9","Peer");
      row("Correct",local.correct,peer.correct);
      for (const m of ["accuracy","macro_f1","balanced_accuracy"]) {
        row(metrics[m],fmt(m,local[m]),fmt(m,peer[m]));
      }
      el("pairs").textContent="Only V9 got "+pair.wins+" right. Only "+key+" got "+pair.losses+
        " right. Both got "+pair.both_correct+" right and both missed "+pair.neither_correct+".";
      const deltas=cells.map(({name,a,b})=>sign(a.correct-b.correct)+" for “"+name.toLowerCase()+"”");
      el("difference").textContent="Compared with "+key+", V9’s changes in correct answers were "+
        deltas[0]+", "+deltas[1]+" and "+deltas[2]+". "+
        (stats.macro_f1.p_holm_22<.05 ? "The macro F1 difference passed the exploratory Holm correction." :
          "The macro F1 difference was inconclusive after the exploratory Holm correction.");
      const host=el("uncertainty");
      host.replaceChildren();
      function interval(label,value,note,p) {
        const box=node("div","","interval");
        box.append(node("strong",label),node("b",value),node("small",note),
                   node("small","Holm-adjusted p = "+p.toFixed(4)));
        host.append(box);
      }
      interval("Accuracy gap",sign(pair.difference_pp,1)+" pp","Exact paired test",pair.p_holm);
      for(const k of ["macro_f1","balanced_accuracy"]) {
        const t=stats[k], f=k==="macro_f1" ? v=>sign(v,3) : v=>sign(100*v,1);
        const unit=k==="macro_f1"?"":" pp";
        interval(metrics[k]+" gap",f(t.difference)+unit,"95% interval "+t.ci95.map(f).join(" to ")+unit,t.p_holm_22);
      }
    }

    const buttons=Array.from(el("metrics").querySelectorAll("button"));
    function sortBy(key) {
      const rows=rank(data,key);
      for (const button of buttons) button.setAttribute("aria-pressed",String(button.dataset.key===key));
      const display=metrics[key], v=rows.find(x=>x.name==="V9");
      const tied=rows.filter(x=>x.rank===v.rank).length>1;
      const intro="V9 "+(tied?"ties at rank ":"ranks ")+v.rank+" of "+rows.length+" by "+(key==="macro_f1"?"macro F1":display.toLowerCase())+
        " ("+fmt(key,v.value)+"). ";
      const next=rows.find(r=>r.name!=="V9");
      el("standing").textContent=intro+next.name+" has the highest archived score at "+fmt(key,next.value)+
        ". "+(key==="macro_f1" ? "Only the difference from Llama 3.1 8B passed the 22-test correction." :
          key==="accuracy" ? "Each correct answer adds 0.2 percentage points." :
          key==="balanced_accuracy" ? "Each reference class has equal weight." :
          "The denominator is "+data.models.V9.by_class[key].support+" reference answers.");
      el("caption").textContent="All eleven runs by "+display+" in descending order";
      el("measure").textContent=display;
      el("maxScore").textContent=key==="macro_f1"?"1":"100%";
      el("leaders").replaceChildren();
      for (const a of rows) {
        const tr=node("tr","",a.name==="V9"?"local":"");
        const heading=node("th",nameOf(a.name));
        heading.setAttribute("scope","row");
        const track=node("td");
        track.append(bar(a.value));
        tr.append(node("td",a.rank),heading,track,node("td",fmt(key,a.value)));
        el("leaders").append(tr);
      }
    }
    for (const k of classes) {
      const count=data.shared.by_class[k].all_wrong;
      const line=node("div","","dotline"), dots=node("div","","dots");
      dots.setAttribute("aria-hidden","true");
      for(let i=0;i<count;i++) dots.append(node("i"));
      line.append(node("b",title(k)+" "+count),dots);
      el("misses").append(line);
    }
    select.addEventListener("change",showPair);
    for(const b of buttons) b.addEventListener("click",()=>sortBy(b.dataset.key));
    showPair();
    sortBy("macro_f1");
    el("message").hidden=true;
    el("ready").hidden=false;
    if(typeof location!=="undefined" && location.hash) {
      const target=el(location.hash.slice(1));
      if(target && target.scrollIntoView) target.scrollIntoView({block:"start"});
    }
  }

  if (typeof module!=="undefined" && module.exports) {
    module.exports={metrics,validate,rank,compare,mount};
    return;
  }
  async function read(name) {
    const response=await fetch("./evidence/"+name+".json",{credentials:"omit",mode:"same-origin",referrerPolicy:"no-referrer"});
    if(!response.ok) throw Error("File unavailable");
    return response.json();
  }
  Promise.all(["v13_international","v13_international_f1"].map(read))
    .then(([data,f1])=>{
      const verified=validate(data,f1);
      mount(verified,document);
      globalThis.FourthAnalyst13?.mount(verified,rank,read);
    })
    .catch(()=>{document.getElementById("message").textContent="The comparison could not be verified. Reload the hosted page or use a local HTTP server with both evidence files.";});
})();
