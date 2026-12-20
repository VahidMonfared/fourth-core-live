(()=>{
"use strict";
const pct=v=>(100*v).toFixed(2)+"%";
function answer(w,q,key){
  const t=w.v4.datasets.tietscher,a=t.metrics.v4,s=t.reliability.v4.thresholds["90"],c=w.checked.tietscher;
  const u=w.tree.datasets.tietscher,f=u.fidelity;
  const sparse=w.v4.datasets.sparse.metrics;
  const form=key||(/tree|distill|surrogate|درخت|تقطیر/i.test(q)?"tree":/sparse|two fields|دو ناحیه/i.test(q)?"sparse":/deletion|SHAP|شپ/i.test(q)?"shap":"threshold");
  if(form==="tree")return "The depth-three student matched "+f.same_sign+"/"+u.candidates+" teacher directions ("+pct(f.sign_rate)+") on independent breast IMC. It retained "+f.same_pairs+"/"+a.issued+" review slots ("+pct(f.overlap_rate)+").\n\nCorrect forecasts fell from "+a.correct+" to "+u.metrics.tree.correct+". A tie straddled the cutoff in "+f.boundary_tied_fields.tree+" of "+u.n_fields+" fields. Use the tree to explain a rule. Keep the teacher for ranking.";
  if(form==="sparse")return "Separate exploratory TONIC group · two observed fields, one withheld. In 35 additional people, V4 returned "+sparse.v4.correct+" correct calls in "+sparse.v4.issued+" slots vs "+sparse.breast45.correct+" for the count model trained on the same cohort and "+sparse.crc45.correct+" for the original CRC count model. The panels contain different people. This cannot isolate the effect of fewer fields.";
  if(form==="shap"){
    const d=w.shap.datasets.tietscher.targets.direction.deletion;
    return "Replacing the largest absolute SHAP group separately for each of 720 forecasts changed "+d.largest.sign_changes+" directions. Replacing the smallest active group changed "+d.smallest_active.sign_changes+". The new ordering yielded "+d.largest.ranked.correct+" and "+d.smallest_active.ranked.correct+" successes respectively. This is a sensitivity check on the classifier.";
  }
  return "Tietscher breast IMC · 12 people, 48 fields. Full shortlist · "+a.correct+"/"+a.issued+" correct ("+pct(a.yield_all)+"). Two competing models reached "+t.metrics.joint.correct+".\n\nWith score ≥90% and a stable direction after each omission, "+s.correct+"/"+s.issued+" were correct ("+pct(s.yield_all)+"). This retained "+pct(s.issued/a.issued)+" of slots and just "+c.n_pairs+" pair types. "+s.deferred+" were deferred, including "+s.correct_deferred+" correct calls. This selected yield is not overall accuracy.";
}
function mount(w){
  const $=id=>document.getElementById(id);
  $("reliability").hidden=false;
  const node=(tag,msg,c="")=>{const x=document.createElement(tag);x.textContent=msg;x.className=c;return x;};
  const titles={tietscher:"Tietscher · independent breast study",puch:"PUCH · previously seen melanoma study",extension:"TONIC · three other participants"};
  function render(){
    const k=$("rel-cohort").value,level=$("rel-level").value;
    const u=w.v4.datasets[k],a=u.metrics.v4;
    const r=level==="all"?{...a,deferred:0,correct_deferred:0,yield_ci95:a.ci95}:u.reliability.v4.thresholds[level];
    $("rel-name").textContent=titles[k]+"   /   "+u.n_people+" people · "+u.n_fields+" fields";
    $("rel-percent").textContent=pct(r.yield_all);
    $("rel-rate").textContent=r.correct+" of "+r.issued+" retained calls were correct";
    $("rel-ci").textContent="95% donor interval  "+r.yield_ci95.map(pct).join(" – ");
    const marks=[],legend=[];
    for(const [n,label,cls] of [[r.correct,"Correct","hit"],[r.wrong,"Wrong","miss"],[r.uncheckable,"Uncheckable","unsure"],[r.deferred,"Deferred","deferred"]]){
      for(let i=0;i<n;i++)marks.push(node("i","",cls));
      const item=node("span",n+" "+label.toLowerCase());item.prepend(node("i","",cls));legend.push(item);
    }
    $("rel-marks").replaceChildren(...marks);$("rel-key").replaceChildren(...legend);
    const more=level==="90"?" The retained calls span "+w.checked[k].n_pairs+" of 15 pair types, with "+w.checked[k].different.correct+"/"+w.checked[k].different.issued+" correct across different cell types.":"";
    $("rel-explain").textContent="Kept "+pct(r.issued/a.issued)+" of "+a.issued+" review slots. "+r.correct_deferred+" correct forecasts were set aside. Full yield was "+pct(a.yield_all)+"."+more;
    $("rel-models").replaceChildren(...[["v4","V4 compact"],["crc45","CRC counts"],["breast45","Breast counts"],["joint","Two-step logistic"],["xgb","XGBoost"],["cozi","COZIpy adapter"]].map(([id,label])=>{
      const t=u.metrics[id],entry=node("div","","rel-method");
      entry.append(node("span",label),node("strong",t.correct+" / "+a.issued),node("span",t.wrong+" wrong · "+t.uncheckable+" uncheckable"));
      return entry;
    }));
  }
  $("rel-cohort").onchange=$("rel-level").onchange=render;
  render();
  $("rel-tree").textContent=answer(w,"","tree");
  $("rel-deletion").textContent=answer(w,"","shap");
}
globalThis.FourthReliability={answer,mount};
})();
