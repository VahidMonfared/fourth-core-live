/* Offline Dirichlet ablation. Run node tests/pocket.js to verify the frozen table. */
(() => {
"use strict";
// results/rotations.csv, all 140 CRC fields per pair. The last column codes
// three visible states in CSV order for P18, omitting field 35_A.
const rows = [
  ["B_B",0,43,97,"111"],
  ["B_CD4",17,77,46,"111"],
  ["B_CD8",27,68,45,"101"],
  ["B_Tumor",89,25,26,"000"],
  ["B_Stroma",54,46,40,"000"],
  ["CD4_CD4",4,104,32,"111"],
  ["CD4_CD8",13,107,20,"111"],
  ["CD4_Tumor",107,29,4,"000"],
  ["CD4_Stroma",65,66,9,"001"],
  ["CD8_CD8",3,113,24,"111"],
  ["CD8_Tumor",114,22,4,"000"],
  ["CD8_Stroma",57,75,8,"001"],
  ["Tumor_Tumor",8,117,15,"111"],
  ["Tumor_Stroma",89,44,7,"010"],
  ["Stroma_Stroma",2,116,22,"111"]
];
const fixed = Object.freeze;
const labels = fixed(["Depleted","Enriched","Uncheckable"]);
const model = fixed({
  name:"Fourth Core · Dirichlet ablation",
  source:"Schürch CRC, results/rotations.csv, 35 people, 140 regions per pair",
  states:labels,
  counts:fixed(rows.map(([pair,d,e,u]) => fixed({pair, counts:fixed([d,e,u])}))),
  update:"For each state j, p[j] = (6 * (counts[j] + 1) / 143 + visibleCount[j]) / 9",
  policy:"Rank by max(p[0],p[1]) descending, ties in array order. Prefer enriched on directional ties. Take eight."
});
const example = fixed(rows.map(r => fixed(Array.from(r[4], Number))));
function rank(inputs) {
  if (!Array.isArray(inputs) || inputs.length !== rows.length) throw Error("Expected 15 pairs");
  return model.counts.map(({pair,counts},i) => {
    const v = inputs[i];
    if (!Array.isArray(v) || v.length !== 3 || ![0,1,2].every(j => [0,1,2].includes(v[j]))) throw Error("Expected three states per pair");
    const p = counts.map((n,j) => (6*((n+1)/143) + v.filter(x=>x===j).length)/9);
    return {pair,i,p,score:Math.max(p[0],p[1]),direction:Number(p[1]>=p[0])};
  }).sort((a,b)=>b.score-a.score || a.i-b.i);
}
const title = key => key.replace("_"," × ");
const percent = n => (n*100).toFixed(1)+"%";
function mount(container) {
  const inputs = example.map(v=>v.slice());
  container.innerHTML = `<details>
    <summary>Try the 45-count model <span>15 pairs · 8 review slots</span></summary>
    <p><strong>In-sample demonstration only.</strong> The example uses three regions from CRC case P18, with 35_A left out of the inputs. The frozen counts include all 140 regions, including this case. This is the Dirichlet ablation.</p>
    <div class="pk-tools"><button type="button">Reset example</button><button type="button">Download counts ↓ JSON</button></div>
    <div class="pk-layout"><div>
      <div class="pk-row pk-head"><span>Cell pair</span><span>Field 1</span><span>Field 2</span><span>Field 3</span></div>
      <div class="pk-inputs"></div>
      <p>Change a field to test a scenario. A minus means depleted, a plus means enriched, and ? means uncheckable. Fewer than five expected links or a zero log ratio gives ?.</p>
    </div><div class="pk-results">
      <strong>Review first</strong>
      <p>Estimated chance the fourth field is checkable and matches the direction shown.</p>
      <ol></ol>
      <div class="pk-focus" role="status"></div>
    </div></div>
    <p><strong>How it works</strong> · Add one to each of the three historical counts and divide by 143. Give that distribution six votes, add the three visible votes and divide by nine. Rank by the larger of the depleted and enriched probabilities. The remaining probability is uncheckable.</p>
  </details>`;
  const find = s=>container.querySelector(s);
  const controls = find(".pk-inputs");
  const selects = [];
  model.counts.forEach(({pair},i)=>{
    const r = document.createElement("div");
    r.className="pk-row";
    const name = document.createElement("span");
    name.textContent=title(pair);
    r.append(name);
    for (let j=0;j<3;j++){
      const select = document.createElement("select");
      select.setAttribute("aria-label",title(pair)+", field "+(j+1));
      labels.forEach((label,k)=>{
        const option=document.createElement("option");
        option.textContent=["−","+","?"][k];
        option.setAttribute("aria-label",label);
        option.title=label;
        select.append(option);
      });
      select.addEventListener("change",()=>{
        inputs[i][j]=select.selectedIndex;
        render(i);
      });
      select.addEventListener("focus",()=>render(i));
      selects.push(select);
      r.append(select);
    }
    controls.append(r);
  });
  function render(active){
    const order=rank(inputs);
    const items=order.slice(0,8).map(({pair,i,direction,score})=>{
      const li=document.createElement("li");
      li.classList.toggle("pk-active",i===active);
      li.innerHTML=`<span>${title(pair)}</span><span>${labels[direction]}</span><b>${percent(score)}</b>`;
      li.style.setProperty("--chance",percent(score));
      li.dataset.state=direction;
      return li;
    });
    find("ol").replaceChildren(...items);
    selects.forEach((s,k)=>{
      const state=inputs[Math.floor(k/3)][k%3];
      s.selectedIndex=state;
      s.dataset.state=state;
      s.title=labels[state];
    });
    const idx=order.findIndex(d=>d.i===active);
    const {pair,p}=order[idx];
    find(".pk-focus").innerHTML=`<strong>${title(pair)} · rank ${idx+1} / 15</strong>
      <div>Historical counts → updated probability</div>
      ${labels.map((l,k)=>`<div><span>${l}</span><b>${model.counts[active].counts[k]} → ${percent(p[k])}</b></div>`).join("")}`;
  }
  const [reset,download]=container.querySelectorAll(".pk-tools button");
  reset.onclick=()=>{
    example.forEach((v,i)=>inputs[i]=v.slice());
    render(2);
  };
  download.onclick=()=>{
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([JSON.stringify(model,null,2)+"\n"],{type:"application/json"}));
    link.download="fourth-core-45-counts.json";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  render(2);
}
globalThis.FourthPocket=fixed({model,example,rank,mount});
})();
