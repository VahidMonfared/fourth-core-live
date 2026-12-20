"use strict";
const fmt=v=>(100*v).toFixed(1)+"%";
function compute(f,r,m){
  if(!(r>0&&r<1&&m>0&&m<1))throw Error("Invalid input");
  const y=(1-m)*(1-r),n=(1-m)*r,l=Math.log(n/y);
  const x={log_no_yes:l,absolute_log_odds:Math.abs(l),raw_no:n/(n+y),log_maybe_over_geomean:Math.log(m)-.5*(Math.log(y)+Math.log(n))};
  const terms=Object.entries(x).map(([k,v])=>v*f.coefficients[k]);
  const z=terms.reduce((a,b)=>a+b,f.intercept);
  return {y,n,m,terms,z,p:1/(1+Math.exp(-z))};
}
function outcome(data,echo,ds,mode){
  const source=ds==="main"?data:echo[ds==="echo"?"all":"clean"];
  const read=k=>ds==="main"?source.models[k].full:source.models[k];
  const r=read(mode),base=read("raw16");
  const delta=r.correct-base.correct;
  const n=r.by_class.no.true_positive-base.by_class.no.true_positive;
  return {r,delta,n};
}
if(typeof module!=="undefined")module.exports={compute,outcome};
if(typeof document!=="undefined"){
const el=id=>document.getElementById(id);
const node=(tag,t,c)=>{const e=document.createElement(tag);e.textContent=t;if(c)e.className=c;return e;};
const row=(s,t)=>{const e=node("div","","row");e.append(node("span",s),node("b",t));return e;};
const load=async k=>{const r=await fetch("./evidence/v12_"+k+".json");if(!r.ok)throw Error(k);return r.json();};
const modes={selected:"Calibrated · .30",raw50:"Original · .50",raw16:"Earlier · .16",calibrated50:"Calibrated · .50"};
Promise.all(["balance","echo","balance_fit","nli"].map(load)).then(([data,echo,fit,claims])=>{
  let mode="selected";
  const buttons=Array.from(el("modes").querySelectorAll("button"));
  function draw(){
    const ds=el("dataset").value;
    const {r,delta,n}=outcome(data,echo,ds,mode);
    for(const b of buttons)b.setAttribute("aria-pressed",String(mode===b.dataset.mode));
    el("bars").replaceChildren();
    for(const k of ["yes","no"]){
      const a=r.by_class[k],title=k==="yes"?"Yes":"No";
      const pack=node("div",""),bar=node("div","","track");
      bar.setAttribute("aria-hidden","true");
      for(let j=0;j<a.support;j++)bar.append(node("i","",j<a.true_positive?k:""));
      pack.append(row(title+" recovered",a.true_positive+" / "+a.support+" · "+fmt(a.recall)),bar);
      el("bars").append(pack);
    }
    el("label").textContent=modes[mode];
    el("acc").textContent=fmt(r.accuracy);
    el("correct").textContent=r.correct+" correct out of "+r.n;
    el("stats").replaceChildren(row("Balanced accuracy",fmt(r.balanced)),row("“No” precision",fmt(r.by_class.no.precision)),row("Macro F1",r.macro_f1.toFixed(3)));
    const signed=v=>v>0?"+"+v:v<0?"−"+Math.abs(v):"0";
    el("reading").textContent=(mode==="raw16"?"This is the earlier rule used as a comparison.":"Compared with the earlier .16 rule, the net change is "+signed(delta)+" correct overall and "+signed(n)+" correctly identified “no” answers.")+" "+(ds==="main"?"All 472 questions count, including uncertain ones.":ds==="echo"?"A separate historical sample. The three additional primary successes do not establish significance.":"Six overlapping cases within the 180 were removed. This is a sensitivity analysis.");
  }
  buttons.forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.mode;draw();}));
  el("dataset").addEventListener("change",draw);
  function calc(){
    const r=+el("ratio").value/100,m=+el("unc").value/100;
    el("ratioVal").textContent=fmt(r);el("uncVal").textContent=fmt(m);
    const a=compute(fit,r,m);
    el("inputs").replaceChildren(...["Yes","No","Maybe"].map((k,i)=>node("span",k+" "+fmt([a.y,a.n,m][i]))));
    const tag=(p,t)=>(p>=t?"No":"Yes")+" · "+fmt(p);
    el("before").textContent=tag(r,.16);el("after").textContent=tag(a.p,.30);
    el("calc").textContent="The two decisions "+((r>=.16)===(a.p>=.30)?"agree":"differ")+". Percentages show the score for “no”.";
    const names=["Log odds","Absolute log odds","Raw no share","Relative maybe"];
    el("terms").replaceChildren(row("Intercept",fit.intercept.toFixed(3)),...a.terms.map((t,i)=>row(names[i],t.toFixed(3))),row("Total log odds",a.z.toFixed(3)));
  }
  ["ratio","unc"].forEach(k=>el(k).addEventListener("input",calc));
  el("flip").addEventListener("click",()=>{el("unc").value=+el("unc").value>15?5:38;calc();});
  for(const [k,title] of [["scifact","SciFact"],["healthver","HealthVer"],["holdout","HealthVer · unused pairs"]]){
    const d=claims.panels[k],a=d.models.layer,v=d.models[d.ref],box=node("div","");
    box.append(node("strong",title),node("div",v.correct+" → "+a.correct+" / "+d.n,"num"),
       node("p",(k==="holdout"?"Whole abstract":"Earlier lexical model")+" vs trained verifier. "+fmt(a.accuracy)+" correct across "+d.clusters+" groups."),
       node("small",a.missing_detected+" / "+d.counts.maybe+" insufficient cases found. "+a.false_referrals+" false referrals."));
    el("claims").append(box);
  }
  el("checknote").textContent="Accuracy counts every claim–abstract pair. Sources and comparison rules differ. A referral earns credit only when the evidence is insufficient according to the reference.";
  draw();calc();el("message").hidden=true;el("ready").hidden=false;
}).catch(()=>{el("message").textContent="The study data could not be loaded. Use the hosted page or run a local HTTP server and reload.";});
}
