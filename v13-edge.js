"use strict";
(()=>{
  const levels={k12r12:"12 / 12 bits · primary",k12r8:"12 / 8 bits",k16r12:"16 / 12 bits",int8:"8 / 8 bits",int16:"16 / 16 bits",f64:"64 / 64 bits"};
  const pct=x=>(x*100).toFixed(1)+"%";
  const ok=t=>{if(!t)throw Error("Evidence mismatch");};
  function bankRow(pack,k){
    ok(Object.hasOwn(levels,k));
    const a=pack.models[k],f=pack.models.f64;
    ok(f.bytes===60008&&f.correct===412&&a.bytes>=7508&&a.bytes<=f.bytes&&a.n===500);
    ok(a.agreement===500-a.paired.changed&&a.correct-f.correct===a.paired.wins-a.paired.losses);
    ok(a.certified<=a.agreement&&a.certified>=0&&a.certified_sets<=a.exact_sets&&a.exact_sets<=500);
    return {a,reduction:pct(1-a.bytes/f.bytes)};
  }
  function powerView(cross,k){
    ok(k==="call"||k==="window");
    const {blocks,summary:s}=cross,t=s.metrics;
    ok(blocks.length===20&&blocks.filter(b=>b.first==="full").length===10);
    ok(s.agreement===blocks.reduce((a,b)=>a+b.agreement,0)&&s.agreement<=100&&s.peak_c<83);
    ok(t.calls.full===300&&t.calls.gate>=100&&t.calls.gate<=300);
    for(const key of [k+"_j",k+"_s","calls"]){
      const row=t[key];
      for(const a of ["full","gate"]){
        ok(Math.abs(blocks.reduce((n,b)=>n+b[a][key],0)-row[a])<1e-6);
        ok(blocks.every(b=>b[a].ac===b[a].calls));
      }
      ok(row.full>0&&row.gate>0&&Math.abs(1-row.gate/row.full-row.reduction)<1e-9);
      ok(row.ci95[0]<=row.ci95[1]&&row.ci95.every(Number.isFinite));
    }
    return {e:t[k+"_j"],time:t[k+"_s"],c:t.calls,agreement:s.agreement};
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={levels,powerView,bankRow};return;}
  const el=k=>document.getElementById(k),put=(k,v)=>{el(k).textContent=v;};
  const read=async key=>{
    const r=await fetch("./evidence/v13_"+key+".json",{mode:"same-origin",credentials:"omit",referrerPolicy:"no-referrer"});
    if(!r.ok)throw Error("No evidence");return r.json();
  };
  function setBank(data){
    const {a,reduction}=bankRow(data,el("bits13").value);
    put("bytes13",a.bytes.toLocaleString("en-US")+" B");
    put("shrink13",reduction+" smaller than the 60,008-byte reference file. "+a.correct+" of 500 answers correct.");
    put("stable13",a.agreement+" / 500");
    put("cert13","The rounding bound guarantees "+a.certified+" unchanged decisions. "+a.exact_sets+" neighbor sets matched exactly.");
  }
  function setPower(cross){
    const k=el("scope13").value;
    const {e,time,c,agreement}=powerView(cross,k);
    const wh=x=>(x/3600).toFixed(3)+" Wh",sec=x=>x.toFixed(1)+" s";
    const gap=x=>pct(x.reduction)+" reduction, paired 95% interval "+pct(x.ci95[0])+" to "+pct(x.ci95[1])+".";
    put("watt13",wh(e.full)+" → "+wh(e.gate));
    put("wall13",sec(time.full)+" → "+sec(time.gate));
    put("order13e","Energy reduction by order, full first "+pct(e.full_first)+" and gate first "+pct(e.gate_first)+".");
    put("decrease13",gap(e));
    put("faster13",gap(time));
    put("paired13",c.full+" vs "+c.gate+" calls. Final answers matched on "+agreement+" of 100 questions.");
    put("scope13note",k==="call"?"Only model request time and GPU board energy are counted.":"Windows include in-batch cooling. Startup, pre-batch pauses, disk writes and CPU routing between batches are excluded.");
  }
  function launch(key,area,draw,check){
    read(key).then(data=>{
      check(data);
      const control=el(area);
      control.addEventListener("change",()=>draw(data));
      draw(data);el(area+"body").hidden=false;el(area+"status").hidden=true;
    }).catch(()=>put(area+"status","Unable to verify these measurements. Please use the source file below."));
  }
  launch("pack","bits13",setBank,data=>{
    for(const [k,label] of Object.entries(levels)){
      bankRow(data,k);
      const opt=document.createElement("option");opt.value=k;opt.textContent=label;el("bits13").append(opt);
    }
    el("bits13").value="k12r12";
  });
  launch("crossover","scope13",setPower,data=>{
    powerView(data,"call");powerView(data,"window");
  });
})();
