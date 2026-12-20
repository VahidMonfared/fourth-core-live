/* Interactive matched-panel evidence. All numbers come from the frozen aggregates. */
(()=>{
"use strict";
const names={direct:"Three-state model",update:"Simple update",prior:"Pair prior",dirichlet:"Counts only",corrected:"Unshrunk model",logit3:"Three-class logistic",extra:"Extra Trees",xgb:"XGBoost",joint:"Two-step logistic",v2:"V2 ensemble",median:"Median effect",weighted:"Cell-weighted effect",pooled:"Pooled ratio",z:"Graph Z",cozi:"COZIpy adapter"};
const labels={puch:"PUCH melanoma",crc:"Colorectal CODEX",tonic:"TONIC breast"};
const policies={all:"all 15 pairs",min4:"at least four different-type pairs",different:"different types only"};
const pct=x=>(100*x).toFixed(2)+"%";
const points=x=>(x>0?"+":"")+(100*x).toFixed(2);
const $=id=>document.getElementById(id);
function node(tag,text,cls){
  const n=document.createElement(tag);
  n.textContent=text;
  if(cls) n.className=cls;
  return n;
}
function panelFor(q){
  const cohort=/\b(tonic|breast)\b|پستان/i.test(q)?"tonic":/\b(crc|colorectal|codex)\b|روده/i.test(q)?"crc":"puch";
  const policy=/min4|at least (four|4)|حداقل چهار/i.test(q)?"min4":/different|heterotypic|cross.type|unlike|ناهم|غیرهم|متفاوت/i.test(q)?"different":"all";
  return {cohort,policy};
}
function describe(bundle,panel,part){
  const {cohort:k,policy:p}=panel;
  const d=bundle.data.datasets[k], {metrics:m,contrasts:c}=d[p];
  const a=m.direct,u=m.update,delta=c.update,limit=bundle.limits[k][p];
  const winner=Object.keys(m).sort((i,j)=>m[j].correct-m[i].correct)[0];
  const heading=labels[k]+" · "+d.donors+" people · "+d.fields+" fields · "+policies[p]+". ";
  const intro="Three-state model · "+a.correct+" correct of "+a.issued+" slots ("+pct(a.yield_all)+"), "+a.wrong+" wrong and "+a.uncheckable+" uncheckable.";
  const match="Simple update · "+u.correct+" correct. Difference "+points(delta.delta)+" percentage points (95% paired interval "+delta.ci95.map(points).join(" to ")+"). "+(delta.ci95[0]<=0&&delta.ci95[1]>=0?"No clear advantage. ":"")+"Highest observed count · "+names[winner]+", "+m[winner].correct+".";
  const stable="With a local reference, "+a.stable_correct+" of "+a.correct+" correct signs remained checkable with the same direction ("+pct(a.stable_yield)+" of all slots). The remainder includes lost support and sign changes.";
  const cap="Even with the hidden data, at most "+limit.max_correct+" slots could succeed. "+limit.short_fields+" fields lacked eight eligible choices under this rule. Of "+a.uncheckable+" uncheckable slots, "+limit.structural_loss+" were unavoidable. This retrospective bound is not a prediction.";
  const diff="Restricting the task to different cell types changes correct yield from "+pct(d.all.metrics.direct.yield_all)+" to "+pct(d.different.metrics.direct.yield_all)+". Eight choices now come from ten pairs.";
  const pocket="Counts only · "+m.dirichlet.correct+" correct, "+m.dirichlet.wrong+" wrong, "+m.dirichlet.uncheckable+" uncheckable. This compact alternative needs three training counts per pair and three visible observations.";
  const specific={stable,cap,diff,pocket,match,intro};
  if(part) return specific[part];
  return heading+"\n"+intro+"\n\n"+match+"\n\n"+stable+"\n\nThis is a common-panel comparison of spatial signs. The aggregate ignores the individual CRC selection.";
}
let source;
function draw(){
  const panel={cohort:$("ch-data").value,policy:$("ch-rule").value};
  const d=source.data.datasets[panel.cohort], m=d[panel.policy].metrics;
  const part=k=>describe(source,panel,k);
  const count=m.direct;
  const hero=node("div","","ch-hero");
  const heroLeft=node("div",""), heroRight=node("div","");
  heroLeft.append(node("strong",pct(count.yield_all)),node("span",count.correct+" / "+count.issued+" correct · "+d.donors+" people"),node("span","95% interval "+count.ci95.map(pct).join("–")));
  heroRight.append(node("b","Three-state model vs simple update"),node("p",part("match")));
  hero.append(heroLeft,heroRight);
  $("ch-score").replaceChildren(hero,node("p",part("cap")));
  $("ch-rows").replaceChildren(...Object.entries(m).sort((a,b)=>b[1].correct-a[1].correct).map(([key,v])=>{
    const row=node("div","","ch-row "+key),bar=node("div","","ch-bar");
    for(const k of ["correct","wrong","uncheckable"]){
      const seg=node("i","","ch-"+k);
      seg.style.width=(100*v[k]/v.issued)+"%";
      seg.title=v[k]+" "+k;
      bar.append(seg);
    }
    row.append(node("span",names[key]),bar,node("b",pct(v.yield_all)),node("span",[v.correct,v.wrong,v.uncheckable].join(" / "),"ch-values"));
    row.setAttribute("aria-label",names[key]+", "+v.correct+" correct, "+v.wrong+" wrong, "+v.uncheckable+" uncheckable.");
    return row;
  }));
  $("ch-note").textContent="Three-state model · "+part("stable")+" "+part("diff");
}
function select(panel){
  $("ch-data").value=panel.cohort;
  $("ch-rule").value=panel.policy;
  draw();
}
function mount(bundle){
  source=bundle;
  $("challenge").hidden=false;
  $("ch-data").onchange=$("ch-rule").onchange=draw;
  draw();
}
globalThis.FourthChallenge={mount,select,panelFor,describe};
})();
