(() => {
  'use strict';
  function compare(data, weight) {
    if (!Number.isFinite(weight) || weight<0 || weight>10 || !data || data.support.join(',')!=='276,169,55' || Object.keys(data.counts).length!==12) throw Error("Invalid comparison");
    const rows=Object.entries(data.counts).map(([key,v])=>{
      if(v.length!==3 || !v.every((k,i)=>Number.isInteger(k)&&k>=0&&k<=data.support[i])) throw Error("Bad counts");
      const cost=445-v[0]-v[1]+weight*(55-v[2]);
      return {key, cost, name:key==="V9"?"Fourth Core V9":key==="Peer plurality"?"Ten-reader vote":key};
    }).sort((a,b)=>a.cost-b.cost||a.key.localeCompare(b.key));
    const leader=rows[0],self=rows.find(k=>k.key==="V9"),rival=rows.find(k=>k.key!=="V9");
    return {rows,leaders:rows.filter(a=>Math.abs(a.cost-leader.cost)<1e-8).map(a=>a.name),gap:rival.cost-self.cost};
  }
  if(typeof module!=="undefined" && module.exports){module.exports={compare};return;}
  const el=id=>document.getElementById(id);
  const score=n=>Number(n.toFixed(2)).toString();
  function draw(data){
    const weight=Number(el("weight13").value);
    const {rows,leaders,gap}=compare(data,weight);
    el("weightValue13").textContent=weight.toFixed(2)+" ×";
    el("winner13").textContent=leaders.join(" and ");
    el("gap13").textContent=gap===0?"V9 and its closest alternative have the same cost.":"V9 loses "+score(Math.abs(gap))+" "+(Math.abs(gap)===1?"point":"points")+(gap>0?" fewer than the best alternative.":" more than the leader.");
    el("rank13").replaceChildren(...rows.filter((k,i)=>i<3||k.key==="V9").map(a=>{
      const node=document.createElement("p");
      node.textContent=a.name+" · "+score(a.cost)+" points lost";
      if(a.key==="V9")node.style.fontWeight="bold";
      return node;
    }));
  }
  fetch("./evidence/v13_trade.json",{credentials:"omit",mode:"same-origin",referrerPolicy:"no-referrer"}).then(r=>{
    if(!r.ok)throw Error("Missing trade data");
    return r.json();
  }).then(d=>{draw(d);el("weight13").addEventListener("input",()=>draw(d));}).catch(()=>{
    el("winner13").textContent="Comparison unavailable";
    el("weight13").disabled=true;
  });
})();
