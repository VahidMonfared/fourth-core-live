// Three-state spatial evidence viewer. The 45-count model lives in pocket.js.
(() => {
"use strict";
const pocket = () => globalThis.FourthPocket;
const fmt = x => (100*x).toFixed(1)+"%";
const title = p => p.replace("_"," × ");
const count = (states,j) => states.filter(s=>s===j).length;
const triples = Array.from({length:27},(_,n)=>[Math.floor(n/9),Math.floor(n/3)%3,n%3]);
const project = ([d,e,u])=>[55*d+445*e+250*u,398*(d+e)+60*u];

function inspect(i,v) {
  const {example,model,rank}=pocket();
  if (!Number.isInteger(i) || !model.counts[i]) throw Error("Unknown pair");
  const order=rank(example.map((x,j)=>j===i?v:x));
  const others=order.filter(x=>x.i!==i);
  const {counts}=model.counts[i];
  const prior=counts.map(n=>(n+1)/143);
  const current={...order.find(x=>x.i===i),rank:order.findIndex(x=>x.i===i)+1};
  current.inside=current.rank<=8;
  // A missing observation adds no vote. An uncheckable observation adds one vote.
  function scenario(states){
    const p=prior.map((a,j)=>(6*a+count(states,j))/(6+states.length));
    const score=Math.max(p[0],p[1]);
    const position=1+others.filter(r=>r.score>score || (r.score===score && r.i<i)).length;
    const changes=states.map((s,j)=>v[j]===s?-1:j).filter(j=>j>=0);
    return {states,p,score,direction:Number(p[1]>=p[0]),rank:position,inside:position<=8,changes};
  }
  const omissions=v.map((_,j)=>scenario(v.filter((s,k)=>k!==j)));
  const candidates=triples.map(x=>scenario(x.slice())).filter(x=>x.changes.length)
    .sort((a,b)=>a.changes.length-b.changes.length || a.changes[0]-b.changes[0]);
  return {current,prior,threshold:others[7],omissions,
    edits:candidates.filter(x=>x.changes.length===1),
    nearestDirection:candidates.find(x=>x.direction!==current.direction),
    nearestReview:candidates.find(x=>x.inside!==current.inside)};
}

function chart(){
  const guides=[];
  for (let a=0;a<3;a++){
    for(let step=1;step<10;step++){
      const t=step/10;
      const point=k=>project([0,1,2].map(j=>j===a?t:j===k?1-t:0));
      guides.push(`<path d="M${point((a+1)%3)} L${point((a+2)%3)}" opacity="${step===5?1:.48}"/>`);
    }
  }
  return `<svg viewBox="0 0 500 467" role="img" aria-label="Probability triangle" xmlns="http://www.w3.org/2000/svg">
    <path d="M55 398L250 60L445 398Z" fill="#fcfdfa" stroke="#a8b8b3" stroke-width="1.6"/>
    <g fill="none" stroke="#c1d0cc">${guides.join("")}</g>
    <path class="ev-zone" fill="#ddf0e7" stroke="#397863" stroke-width="1.6" stroke-dasharray="5 4"/>
    <path d="M250 60V398" stroke="#7b8584" stroke-dasharray="2 5"/>
    <g class="ev-axes" text-anchor="middle">
      <text x="250" y="20" fill="#586489">Uncheckable</text><text x="250" y="45" fill="#586489"></text>
      <text x="61" y="425" fill="#9e412a">Depleted</text><text x="61" y="451" fill="#9e412a"></text>
      <text x="439" y="425" fill="#07695e">Enriched</text><text x="439" y="451" fill="#07695e"></text>
    </g>
    <path class="ev-trail" fill="none" stroke="#142e31" stroke-dasharray="4 3" stroke-width="2"/>
    <g class="ev-move ev-prior"><circle r="7" fill="white" stroke="#152d30" stroke-width="2.5"/></g>
    <g class="ev-move ev-now"><circle r="17" fill="#173b40" opacity=".12"/><circle r="9" fill="#183437" stroke="white" stroke-width="2.5"/></g>
    <g class="ev-move ev-preview"><path d="M0 -9L9 0L0 9L-9 0Z" stroke="white" stroke-width="2.5" fill="#9e412a"/></g>
  </svg>`;
}

function mount(container){
  const {example,model}=pocket();
  const names=model.states;
  const pairs=model.counts;
  let i=pairs.findIndex(r=>r.pair==="B_Tumor"), v=example[i].slice(), selected=-1;
  const find=s=>container.querySelector(s);
  const options=items=>items.map((x,j)=>`<option value="${j}">${x}</option>`).join("");
  container.innerHTML=`<div class="ev-banner">Spatial evidence · Dirichlet ablation</div>
    <h2>Can one field change the shortlist?</h2>
    <p>Move one pair through three possible outcomes for a fourth tissue region. The other 14 pairs stay fixed at the P18 example.</p>
    <div class="ev-layout">
      <div class="ev-plot">${chart()}
        <div class="ev-key"><span>○ Historical prior</span><span>● Three fields</span><span>◆ Omission</span></div>
        <p>Each corner is 100% of one outcome. Grid steps are 10 percentage points. The green corners mark the scores that reach the first eight.</p>
        <p class="ev-cut"></p>
      </div>
      <div class="ev-tools">
        <div class="ev-choice"><label>Cell pair<select class="ev-pair">${options(pairs.map(x=>title(x.pair)))}</select></label>
        <button type="button" class="ev-reset">Reset fields</button></div>
        <div class="ev-fields">${[0,1,2].map(j=>`<label>Field ${j+1}<select>${options(names)}</select></label>`).join("")}</div>
        <div class="ev-read" role="status"></div>
        <strong>Omit one observation</strong>
        <p>Remove one vote for this pair only. An uncheckable field still casts a vote.</p>
        <div class="ev-omit">${[1,2,3].map(j=>`<button type="button">Field ${j}</button>`).join("")}</div>
        <div class="ev-out" aria-live="polite"></div>
        <div class="ev-near"></div>
        <details><summary>All six single-field edits</summary>
          <p>Select an edit to try it. These are hypothetical changes.</p><div class="ev-edits"></div>
        </details>
      </div>
    </div>
    <details class="ev-method"><summary>Show the equation and historical counts</summary>
      <p>For each outcome j, C is its historical count out of 140 regions, V is its count in the visible fields and m is the number of visible observations.</p>
      <code>pⱼ = [6 × (Cⱼ + 1) / 143 + Vⱼ] / (6 + m)</code>
      <div class="ev-math"></div>
      <p>Six prior votes plus three observed votes give the full estimate. Omitting a field reduces m to two. The direction with the larger probability wins, with enrichment winning ties. Rank by that probability, including the risk of an uncheckable result. Ties follow the frozen pair order.</p>
      <p>A field is uncheckable if it has fewer than five expected links or a zero log ratio. The other fields use the sign of the log ratio. An edit changes one field to either alternative state. We check every assignment of three states to three fields for the fewest edits that change direction or shortlist membership.</p>
    </details>
    <p class="ev-note"><strong>In-sample demonstration only.</strong> The three inputs come from P18 with 35_A omitted. The historical counts include all 140 colorectal regions from 35 people, including P18. Edits and omissions are sensitivity checks. They do not measure predictive accuracy or alter the study data.</p>`;
  const selector=find(".ev-pair");
  const fields=Array.from(container.querySelectorAll(".ev-fields select"));
  const buttons=Array.from(container.querySelectorAll(".ev-omit button"));
  const setPosition=(s,p)=>{
    const [x,y]=project(p);
    find(s).style.transform=`translate(${x}px,${y}px)`;
  };
  const describe=x=>names[x.direction]+" · "+fmt(x.score)+" · rank "+x.rank;
  const preview=(state)=>{
    buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===selected)));
    const point=state.omissions[selected];
    find(".ev-preview").style.opacity=point?"1":"0";
    setPosition(".ev-preview",point?point.p:state.current.p);
    const hits=state.omissions.filter(x=>x.inside).length;
    find(".ev-out").textContent=point?
      "Without field "+(selected+1)+" · "+describe(point)+(point.inside?" · inside eight":" · outside eight"):
      "Inside the first eight in "+hits+" of 3 omissions. Select a field to see the change.";
  };
  function render(){
    const state=inspect(i,v);
    const {current,prior,threshold,nearestDirection,nearestReview}=state;
    const changed=v.some((s,j)=>s!==example[i][j]);
    selector.selectedIndex=i;
    fields.forEach((field,j)=>{field.selectedIndex=v[j];field.dataset.vote=v[j];});
    const t=threshold.score;
    const [left,right]=[project([t,1-t,0]),project([1-t,t,0])];
    find(".ev-zone").setAttribute("d",`M55 398L${left}L${project([t,0,1-t])}Z M445 398L${right}L${project([0,t,1-t])}Z`);
    find(".ev-cut").innerHTML=`<b>Entry threshold · ${fmt(t)}</b> from ${title(threshold.pair)}, eighth among the other pairs. Exact ties use pair order.`;
    setPosition(".ev-prior",prior);
    setPosition(".ev-now",current.p);
    find(".ev-trail").setAttribute("d",`M${project(prior)}L${project(current.p)}`);
    const values=container.querySelectorAll(".ev-axes text:nth-child(even)");
    [2,0,1].forEach((k,j)=>{values[j].textContent=fmt(current.p[k]);});
    find("svg").setAttribute("aria-label",title(current.pair)+" probabilities with three fields. "+names.map((n,k)=>n+" "+fmt(current.p[k])).join(", "));
    find(".ev-read").innerHTML=`<span>${changed?"Edited scenario":"P18 example"} · ${current.inside?"Inside":"Outside"} the first eight</span>
      <strong>${describe(current)} / 15</strong><small>Chance the fourth field is checkable and matches this direction.</small>`;
    buttons.forEach((b,j)=>{
      const x=state.omissions[j];
      b.innerHTML=`Field ${j+1}<strong>Rank ${x.rank}</strong><span>${x.inside?"Inside":"Outside"}</span>`;
      b.onclick=()=>{selected=selected===j?-1:j;preview(state);};
    });
    preview(state);
    const closest=x=>x?x.changes.length+(x.changes.length===1?" edit":" edits"):"No flip possible";
    find(".ev-near").innerHTML=`<div>Change direction <b>${closest(nearestDirection)}</b></div>
      <div>${current.inside?"Leave":"Enter"} the first eight <b>${closest(nearestReview)}</b></div>`;
    const list=find(".ev-edits");
    list.replaceChildren(...state.edits.map(x=>{
      const j=x.changes[0], b=document.createElement("button");
      b.type="button";
      b.innerHTML=`<span>${j+1} → ${names[x.states[j]]}</span><span>${names[x.direction]} · #${x.rank}</span>`;
      b.onclick=()=>{v=x.states.slice();selected=-1;render();fields[j].focus();};
      return b;
    }));
    find(".ev-math").innerHTML=names.map((name,j)=>`<div><b>${name}</b> [6 × (${pairs[i].counts[j]} + 1) / 143 + ${count(v,j)}] / 9 ≈ ${fmt(current.p[j])}</div>`).join("");
  }
  function reset(){v=example[i].slice();selected=-1;render();}
  selector.onchange=()=>{i=selector.selectedIndex;reset();};
  fields.forEach((field,j)=>{field.onchange=()=>{v[j]=field.selectedIndex;selected=-1;render();};});
  find(".ev-reset").onclick=reset;
  render();
}
globalThis.FourthEvidence=Object.freeze({mount,inspect,project});
})();
