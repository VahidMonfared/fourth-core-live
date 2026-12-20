(() => {
  'use strict';
  const fixed=n=>n.toFixed(2);
  const pct=n=>fixed(100*n)+"%";
  function evaluate(data,head,cutoff,route) {
    const [s,c]=data;
    const k=head+"_"+Number(cutoff);
    const a=s.replays[k],m=s.metrics[k],ref=s.metrics.full_pool,ctr=c.models[route];
    if(!a||!m||!ctr||m.n!==152||s.n!==152||c.n!==500||a.used.calls+a.skipped.calls!==152||
        a.combined.calls!==152+a.used.calls||m.correct-ref.correct!==a.vs_pool.net||
        ctr.calls+ctr.saved!==1500||ctr.same+ctr.paired.changed!==500||
        ctr.views.B+ctr.views.F+ctr.views.Q!==ctr.calls)throw Error("Inconsistent evidence");
    const changes=a.vs_pool.no_to_yes+a.vs_pool.yes_to_no;
    return {a,m,ref,ctr,changes,fromFirst:m.correct-s.metrics[head].correct,
        timeSaved:s.combined_full.s-a.combined.s,energySaved:s.combined_full.wh-a.combined.wh};
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={evaluate};return;}
  const el=id=>document.getElementById(id);
  const put=(id,v)=>{el(id).textContent=v;};
  function bars(id,rows){
    el(id).replaceChildren(...rows.map(([name,value,scale])=>{
      const line=document.createElement("div");
      line.className="flow-unit";
      const meter=document.createElement("div"),heading=document.createElement("span"),valueNode=document.createElement("strong");
      meter.className="flow-track";
      const amount=document.createElement("div");
      amount.style.width=100*value/scale+"%";
      meter.append(amount);heading.textContent=name;valueNode.textContent=value+" / "+scale;
      line.append(heading,valueNode,meter);
      return line;
    }));
  }
  function apply(data){
    const head=el("first13").value,cutoff=el("cut13").value,route=el("order13").value;
    const {a,m,ref,ctr,changes,fromFirst,timeSaved,energySaved}=evaluate(data,head,cutoff,route);
    bars("phases13",[["First reader · Fiorillo",152,152],["Second reader · BioDecision",a.used.calls,152]]);
    put("outcome13",m.correct+" / 152");
    put("same13",pct(m.accuracy)+" accuracy. "+(152-changes)+" answers match the full two-reader decision. "+(fromFirst>=0?"+":"")+fromFirst+" correct versus the first reader.");
    put("lost13",a.vs_pool.wins+" corrections and "+a.vs_pool.losses+" losses versus always combining both readers. "+m.by_class.no.true_positive+" of 50 negative answers identified.");
    put("calls13",a.combined.calls+" / 304");
    put("saved13",fixed(timeSaved)+" s");
    put("joules13",fixed(energySaved)+" Wh");
    put("trace13",fixed(a.combined.s)+" s and "+fixed(a.combined.wh)+" Wh in this replay. Full trace totals "+fixed(data[0].combined_full.s)+" s and "+fixed(data[0].combined_full.wh)+" Wh.");
    const order=route.startsWith("Q")?["F","Q","B"]:["F","B","Q"];
    bars("steps13",order.map(k=>[({F:"Fiorillo · full evidence",Q:"Fiorillo · question only",B:"BioGPT · full evidence"})[k],ctr.views[k],500]));
    put("agree13",ctr.same+" / 500");
    put("fidelity13",ctr.calls+" evaluations ("+pct(ctr.saved/1500)+" fewer). "+ctr.correct+" of 500 correct against the official key, macro F1 "+ctr.macro_f1.toFixed(3)+".");
    put("delta13",ctr.paired.wins+" corrections, "+ctr.paired.losses+" losses and "+(ctr.paired.changed-ctr.paired.wins-ctr.paired.losses)+" switches between wrong answers.");
  }
  async function load(name){
    const res=await fetch("./evidence/"+name+".json",{credentials:"omit",mode:"same-origin",referrerPolicy:"no-referrer"});
    if(!res.ok)throw Error("Missing replay");
    return res.json();
  }
  Promise.all(["v13_savings","v13_cascade"].map(load)).then(data=>{
    apply(data);
    ["first13","cut13","order13"].forEach(id=>el(id).addEventListener("change",()=>apply(data)));
    el("routeBody").hidden=false;el("routeMsg").hidden=true;
    if(location.hash==="#compute"||location.hash==="#student")el(location.hash.slice(1)).scrollIntoView();
  }).catch(()=>{put("routeMsg","The replay was unavailable. Check the source tables below.");});
})();
