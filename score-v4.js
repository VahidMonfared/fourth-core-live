/* Pure browser equivalent of scripts/v4_model.py predict(). No data loading. */
(() => {
"use strict";
const sigmoid=x=>1/(1+Math.exp(-x));
const logit=p=>Math.log(p/(1-p));
function median(values){
  values.sort((a,b)=>a-b);
  return values.length===3?values[1]:(values[0]+values[1])/2;
}
function rank(inputs,model){
  const n=inputs?.[0]?.length;
  if (!Array.isArray(inputs) || inputs.length!==15 || ![2,3].includes(n))
    throw Error("Provide 15 pairs with two or three visible fields each.");
  const h=model?.parameters;
  const params=["q_prior","p_prior","intercept","support_slope","effect_slope","local_slope"];
  if (!h || !params.every(k=>Number.isFinite(h[k])) || h.q_prior<=0 || h.p_prior<=0 ||
      model.pairs?.length!==15 || model.counts?.length!==15 || new Set(model.pairs).size!==15)
    throw Error("Invalid two-step model.");
  return Array.from(inputs,(fields,i)=>{
    const c=model.counts[i];
    if(!Array.isArray(c) || c.length!==3 || ![0,1,2].every(j=>Number.isSafeInteger(c[j]) && c[j]>=0))
      throw Error("Invalid historical counts.");
    if (!Array.isArray(fields) || fields.length!==n) throw Error("Use the same number of visible fields for every pair.");
    let valid=0,positive=0;
    const support=[],effect=[],local=[];
    for(const obs of fields){
      if (!Array.isArray(obs) || obs.length!==3 || ![0,1,2].every(j=>Number.isFinite(obs[j])) || obs[0]<0)
        throw Error("Expected finite [E, L, local] values and nonnegative E.");
      const [E,L,G]=obs;
      if (E>=5 && L!==0) {valid++; if (L>0) positive++;}
      support.push(Math.max(-2,Math.min(2,Math.log((E+.5)/5.5))));
      effect.push(Math.tanh(L));
      local.push(Math.tanh(G));
    }
    const [a,b,u]=c;
    const q0=(a+b+1)/(a+b+u+2), p0=(b+1)/(a+b+2);
    const q=sigmoid(logit((h.q_prior*q0+valid)/(h.q_prior+n))+h.intercept+h.support_slope*median(support));
    const r=sigmoid(logit((h.p_prior*p0+positive)/(h.p_prior+valid))+h.effect_slope*median(effect)+h.local_slope*median(local));
    const p=[q*(1-r),q*r,1-q];
    if (!p.every(Number.isFinite)) throw Error("Invalid probability.");
    return {pair:model.pairs[i],i,p,score:Math.max(p[0],p[1]),direction:Number(p[1]>=p[0])};
  }).sort((a,b)=>b.score-a.score || a.i-b.i);
}
globalThis.FourthScore=Object.freeze({rank});
})();
