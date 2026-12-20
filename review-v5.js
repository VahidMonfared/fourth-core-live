/* Independent numeric preflight for a public research worksheet.
   In-browser workflow control. Public data remain accessible by other means. */
(()=>{
"use strict";
const fields=["O","E","L5","score","L20","local"];
const same=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-9;
const source="https://doi.org/10.17632/mpjzbtfgfr.1";
function preflight(entry){
  const x=entry?.data?.audit,r=entry?.request,rows=entry?.counts;
  if(!x||!r||entry.review||!Array.isArray(rows)||rows.length!==3||!entry.data.run||
      ["patient","pair","hidden"].some(k=>r[k]!==x[k])||!Array.isArray(x.cores)||x.cores.length!==3)return null;
  if(new Set(rows.map(y=>y.id)).size!==3||rows.some(y=>!y.id||y.id===x.hidden))return null;
  for(const a of x.cores){
    const y=rows.find(t=>t.id===a.id);
    if(!y||!y.matches||!Number.isInteger(y.cells)||y.cells<22||y.cells!==a.n||
       y.cells!==a.cells?.length||!fields.every(k=>same(y[k],a[k])))return null;
  }
  const up=rows.filter(a=>a.score>0).length>=2;
  const agrees=y=>up?y>0:y<0;
  const can=rows.every(y=>y.E>=5&&agrees(y.score))&&["L5","L20"].every(k=>rows.filter(y=>agrees(y[k])).length>=2);
  if((can?"report":"defer")!==x.decision||(up?"enriched":"depleted")!==x.direction)return null;
  return {run:entry.data.run,patient:x.patient,pair:x.pair,withheld:x.hidden,
    decision:x.decision,forced_direction:x.direction,source,visible:rows.map(a=>a.id),verified_numbers:18,
    scope:"Original spatial rule. Counts and four neighborhood scores in each visible region.",
    measurements:rows.map(a=>[a.id,...fields.map(k=>a[k])]),keys:["field",...fields]};
}
function authorize(entry,confirmation){
  const c=preflight(entry);
  if(!c||confirmation!==true||JSON.stringify(c)!==entry.reviewSnapshot)
    throw Error("Run the coordinate check and confirm the same evidence before continuing.");
  return {...c,action:"confirm",at:new Date().toISOString(),reviewer:"Self-confirmed in this browser, identity not verified"};
}
function finish(receipt,core,values){
  if(receipt?.action!=="confirm"||receipt.withheld!==core?.id||receipt.visible.includes(core.id)||
     !fields.every(k=>same(core[k],values?.[k])))throw Error("Withheld measurements could not be verified. No report issued.");
  const valid=values.E>=5&&values.score!==0;
  const observed=valid?(values.score>0?"enriched":"depleted"):"uncheckable";
  const deferred=receipt.decision==="defer";
  const result=!valid?"uncheckable":deferred?"deferred":observed===receipt.forced_direction?"supported":"contradicted";
  const finding=!valid?"There is insufficient evidence to score the prediction.":
    deferred?"The original rule deferred, so this observation does not count as an issued prediction.":
    result==="supported"?"The observation supports the original forecast.":"The observation contradicts the original forecast.";
  return {result,observed,held_out:core.id,checked_after_approval:true,withheld_verified_numbers:6,
    text:receipt.patient+" · "+receipt.pair.replace("_"," × ")+" · "+core.id+
    " had "+values.O+" neighbor links versus "+values.E.toFixed(2)+" expected. "+finding+" This measures spatial proximity only.",
    evidence:receipt.source};
}
globalThis.FourthReview=Object.freeze({preflight,authorize,finish});
})();
