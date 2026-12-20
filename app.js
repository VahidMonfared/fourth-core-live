"use strict";

const publicLab = globalThis.BrowserAgent;
const $ = id => document.getElementById(id);
const all = selector => Array.from(document.querySelectorAll(selector));
const questions = {
  audit: "Will this spatial pattern repeat in the hidden core?",
  quality:"How do you check for hallucinations in agent answers?",
  cloud:"Compare edge vs cloud routing and refusals.",
  study5:"How well did V5 transfer to other studies?",
  compare: "Compare the models",
  explain: "Explain the decision tree",
  sources: "Show data sources",
  rank: "Rank the top 8 spatial pairs",
  budget: "Compare model yield at a fixed budget",
  external:"Does this rule transfer to the TONIC breast cancer cohort?",
  stack:"How does the nested ensemble handle the cost of errors?",
  world:"How did the models perform on PUCH?",
  attribution:"Explain this case with SHAP and check each visible field.",
  reliability:"How reliable was the V4 model on Tietscher?",
  grid:"What changes under a local background?",
  features:"Which features drove this estimate?",
  neuron:"What happened when neurons were switched off?",
  phenotype:"What changes if we sample only two cores?",
  support:"How many observed and expected links are there?",
  runtime:"How much GPU memory did training need?"
};
const intents = {
  quality:"Answer checks",cloud:"Edge vs cloud",study5:"V5 results",audit: "Spatial audit", compare: "Model comparison", explain: "Decision tree",
  sources: "Provenance", refuse: "Outside scope", rank: "Pair ranking", budget: "Fixed budget",
  external:"External test", stack:"V2 ensemble", grid:"Local check", features:"Features",
  world:"Three studies",
  attribution:"SHAP team",reliability:"Reliability",
  support:"Link counts", phenotype:"Sampling", neuron:"Ablation", runtime:"Hardware"
};
const historyList = [];
let catalog, activeAudit, responseEntry, busy = false;
const fmt = value => Number(value).toLocaleString("en-US");
const pairFor = id => catalog.pairs.find(pair => pair.id === id);
const selection = () => ({patient: $("patient").value, pair: $("pair").value, hidden: $("hidden-core").value});
const matches = (a, b) => ["patient", "pair", "hidden"].every(key => a[key] === b[key]);
const pending = entry => Boolean(entry?.data.audit && !entry.review);
const isNumeric = v => typeof v === "number" && Number.isFinite(v);

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const use = document.createElementNS(ns, "use");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  use.setAttribute("href", "#i-" + name);
  svg.append(use);
  return svg;
}

function button(label, action, className = "") {
  const node = element("button", className, label);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

function link(title, href) {
  const anchor = element("a", "", title);
  const url = new URL(href, location.href);
  if (url.protocol === "https:" || url.origin === location.origin) {
    anchor.href = url.href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
  }
  return anchor;
}

function exportLink(entry) {
  const file = "run-" + encodeURIComponent(entry.data.run) + ".json";
  const anchor = link("Run JSON", "/api/runs/" + encodeURIComponent(entry.data.run));
  if(publicLab){
    anchor.removeAttribute("target");
    anchor.href="#";
    anchor.addEventListener("click",()=>{
      const record=publicLab.record(entry.data.run);
      if(entry.counts) record.coordinate_check=entry.counts;
      if(entry.data.audit && globalThis.FourthReview)record.release={
        stage:entry.finalReport?"final":entry.review?.action==="reject"?"rejected":entry.review?"withheld":"draft",
        receipt:entry.receipt||null,report:entry.finalReport||null};
      if(entry.order) record.displayed_ranking={method:entry.order,rows:entry.order==="live"?entry.data.audit.ranked:publicLab.rank(entry.request,entry.order)};
      const blob = new Blob([JSON.stringify(record,null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob);
      anchor.href=url;
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    });
  }
  anchor.download = file;
  anchor.prepend(icon("download"));
  return anchor;
}

function setOptions(id, items, getKey, getLabel) {
  $(id).replaceChildren(...items.map((item, i) => new Option(getLabel(item, i), getKey(item, i))));
}

function updateCores() {
  const patient = catalog.patients.find(p => p.id === $("patient").value);
  setOptions("hidden-core", patient.cores, id => id, id => id);
  $("hidden-core").value = patient.cores.at(-1);
}

function loadCase(c) {
  $("patient").value = c.patient;
  updateCores();
  $("pair").value = c.pair;
  $("hidden-core").value = c.hidden;
  syncExample();
}

function syncExample() {
  const index = catalog.examples.findIndex(e => matches(e, selection()));
  $("example").value = index < 0 ? "" : String(index);
}

function showTab(id) {
  for (const node of all("[data-tab]")) {
    const current = node.dataset.tab === id;
    if (current) node.setAttribute("aria-current", "page");
    else node.removeAttribute("aria-current");
    $(node.dataset.tab).hidden = !current;
  }
  if (id === "runs") renderHistory();
  window.scrollTo(0, 0);
}

async function api(path, body, shortcut) {
  if (publicLab) {
    if(path==="ask") return publicLab.ask(body,shortcut,msg=>$("activity").textContent=msg,data=>{
      if (data.audit) {
        activeAudit={data,request:body};
        renderMaps();
        $("atlas-content").hidden=false;
        $("review-box").hidden=true;
      }
      $("response").replaceChildren(element("h3","",body.question),element("p","answer",data.answer));
      $("agent-links").replaceChildren();
      $("provenance").hidden=true;
    });
    if(path==="review") return publicLab.review(body);
    if(path==="catalog") return publicLab.catalog();
    throw Error("Unknown action");
  }
  const options = body ? {
    method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)
  } : {};
  const result = await fetch("/api/" + path, {...options, cache: "no-store"});
  if (!result.ok) {
    const payload = await result.json().catch(() => ({}));
    throw new Error(typeof payload.detail === "string" ? payload.detail : "The server returned " + result.status + ".");
  }
  return result.json();
}

function showError(error, retry) {
  $("error").hidden = false;
  $("error-text").textContent = error instanceof TypeError
    ? "Unable to load the analysis. Check the connection and try again." : error.message;
  $("retry").hidden = !retry;
  $("retry").onclick = retry;
  $("error").scrollIntoView({block: "nearest"});
}

function setBusy(value, message = "") {
  busy = value;
  if (value) $("error").hidden = true;
  $("activity").textContent = message;
  $("workspace").setAttribute("aria-busy", String(value));
  for (const node of all("#example, #case-selector, #question, #send, #prompts button, #review-form button, #note, #history button, .ranking button, #try-query, #rank-mode")) {
    node.disabled = value;
  }
  $("model").disabled = value || !catalog?.edge;
  if(publicLab && globalThis.FourthReview)syncRelease();
}

function signed(value) {
  if (!isNumeric(value)) return "n/a";
  if (value === 0) return "0.00";
  const magnitude = Math.abs(value);
  return (value > 0 ? "+" : "−") + (magnitude < .005 ? magnitude.toPrecision(2) : magnitude.toFixed(2));
}

function legend(pair, showAll = false) {
  const node = element("div", "legend");
  const labels = [[pair.a, "primary-type"]];
  if (pair.b !== pair.a) labels.push([pair.b, "secondary-type"]);
  if (showAll || !$("isolate").checked) labels.push(["Other cells", "other-type"]);
  for (const [label, id] of labels) {
    const item = element("span", "", label);
    item.prepend(element("i", "swatch " + id));
    node.append(item);
  }
  return node;
}

const cellColors = ["#75939f", "#58ead8", "#ff9977"];
function layer(cell, pair) {
  const type = catalog.types[cell[2]];
  return type === pair.a ? 1 : type === pair.b ? 2 : 0;
}

// Fit all cells before filtering, so toggling the pair never moves a point.
function projection(cells, size) {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const [x, y] of cells) {
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x);
    bottom = Math.max(bottom, y);
  }
  const extent = Math.max(right - left, bottom - top, 1);
  const scale = size * .945 / extent;
  return {scale, x0: (size - (right + left) * scale) / 2, y0: (size - (top + bottom) * scale) / 2};
}

function plot(core, pair, enlarged = false) {
  const canvas = element("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = canvas.height = enlarged ? 1600 : 640;
  const ctx = canvas.getContext("2d");
  const layers = [[], [], []];
  for (const cell of core.cells) layers[layer(cell, pair)].push(cell);
  const {scale, x0, y0} = projection(core.cells, canvas.width);
  for (const [i, points] of layers.entries()) {
    if (i === 0 && !enlarged && $("isolate").checked) continue;
    const radius = canvas.width * (i === 0 ? .0051 : .0084) * (enlarged ? .68 : 1);
    ctx.fillStyle = cellColors[i];
    ctx.globalAlpha = i === 0 ? .61 : .98;
    ctx.beginPath();
    for (const [x, y] of points) {
      const u = x * scale + x0, v = y * scale + y0;
      ctx.moveTo(u + radius, v);
      ctx.arc(u, v, radius, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  return canvas;
}

// Iterate in source order. At tied distances earlier rows remain first.
function nearest(cells, x, y, limit, skip = -1) {
  const out = [];
  for (let i = 0; i < cells.length; i++) {
    if (i === skip) continue;
    const d = (cells[i][0] - x) ** 2 + (cells[i][1] - y) ** 2;
    if (out.length === limit && d >= out[limit - 1].d) continue;
    let p = out.length;
    while (p > 0 && d < out[p - 1].d) p--;
    out.splice(p, 0, {i, d});
    if (out.length > limit) out.pop();
  }
  return out;
}

function pairLink(center, neighbor, pair, types = catalog.types) {
  const a = types[center[2]], b = types[neighbor[2]];
  return (a === pair.a && b === pair.b) || (a === pair.b && b === pair.a);
}

// Rebuild the directed graph by exhaustive distances. The study was prepared
// with a separate Python KD-tree implementation. This has no model inputs.
function rebuildGraph(cells,types){
  const n=cells.length, t=types.length;
  const count=new Int32Array(t);
  const edges=[5,10,20].map(()=>new Int32Array(t*t));
  const grid=new Int32Array(16*16), tileCount=new Int32Array(16*t), sizes=new Int32Array(16);
  const xs=cells.map(c=>c[0]), ys=cells.map(c=>c[1]);
  const x0=Math.min(...xs), y0=Math.min(...ys), dx=Math.max(...xs)-x0+1,dy=Math.max(...ys)-y0+1;
  const tile=cells.map(([x,y,c])=>{
    const b=Math.floor(4*(x-x0)/dx)+4*Math.floor(4*(y-y0)/dy);
    sizes[b]++; tileCount[b*t+c]++;count[c]++;
    return b;
  });
  cells.forEach(([x,y,c],i)=>{
    const near=nearest(cells,x,y,20,i);
    near.forEach(({i:j},rank)=>{
      const link=c*t+cells[j][2];
      edges[2][link]++;
      if(rank<10) {edges[1][link]++;grid[16*tile[i]+tile[j]]++;}
      if(rank<5) edges[0][link]++;
    });
  });
  return pair=>{
    const a=types.indexOf(pair.a),b=types.indexOf(pair.b);
    const observed=edges.map(m=>m[a*t+b]+(a===b?0:m[b*t+a]));
    const E=10*count[a]*(count[b]-Number(a===b))*(a===b?1:2)/(n-1);
    const scores=observed.map((o,i)=>Math.log2((o+.5)/(E*[.5,1,2][i]+.5)));
    let expected=0;
    for(let k=0;k<256;k++){
      if(!grid[k]) continue;
      const u=Math.floor(k/16),v=k%16;
      const term=(i,j)=>tileCount[u*t+i]*(tileCount[v*t+j]-Number(u===v&&i===j));
      expected+=grid[k]*(term(a,b)+(a===b?0:term(b,a)))/(sizes[u]*(sizes[v]-Number(u===v)));
    }
    return {O:observed[1],E,L5:scores[0],score:scores[1],L20:scores[2],local:Math.log2((observed[1]+.5)/(expected+.5))};
  };
}

function renderCheck(entry){
  $("check-coordinates").hidden=!publicLab;
  if(!publicLab) return;
  const out=$("recount-output");
  out.replaceChildren();
  if(!entry.counts) return;
  const ok=entry.counts.every(x=>x.matches);
  const message=ok?"Reproduced "+entry.counts.length*4+" scores from "+fmt(entry.counts.reduce((s,x)=>s+x.cells,0))+" cells.":"Mismatch. Check the source files before using these results.";
  out.append(element("strong",ok?"":"problem",message));
  for(const row of entry.counts){
    out.append(element("p","",row.id+"  ·  "+row.O+" links vs "+row.E.toFixed(2)+" expected  ·  "+signed(row.score)));
  }
  out.append(element("p","detail","Rebuilt 5, 10 and 20-neighbor scores plus the local reference. Counts shown at k = 10. This verifies arithmetic. A forecast can still be wrong."));
}

function syncRelease(){
  const entry=activeAudit, box=$("approval"), check=$("approval-check");
  if(!entry?.data?.audit || !globalThis.FourthReview || !publicLab || entry.review){
    box.hidden=true;check.checked=false;return;
  }
  box.hidden=false;
  const draft=FourthReview.preflight(entry);
  const unlocked=draft && JSON.stringify(draft)===entry.reviewSnapshot;
  check.disabled=busy||!unlocked;
  check.checked=!!unlocked && entry.confirmed===true;
  $("reveal").disabled=busy||!unlocked||!check.checked;
  $("approval-state").textContent=unlocked?"18 numerical values checked against the three visible cell maps. Review the rule and source, then confirm or reject.":entry.counts?"Mismatch found. Reject the draft or repeat verification.":"Run “Verify from cell coordinates” below. No held-out result has been requested.";
}
async function verifyMaps(){
  if (busy||!activeAudit) return;
  const entry=activeAudit, audit=entry.data.audit, pair=pairFor(audit.pair);
  if(!entry.review){entry.confirmed=false;delete entry.reviewSnapshot;delete entry.counts;}
  const maps=audit.cores.slice();
  if(entry.review?.core) maps.push(entry.review.core);
  const rows=[];
  setBusy(true,"Rebuilding cell neighborhoods…");
  $("recount").disabled=true;
  try {
    for(const core of maps){
      $("recount-output").textContent="Checking "+core.id+" from "+fmt(core.cells.length)+" cells…";
      await new Promise(resolve=>setTimeout(resolve,20));
      const values=rebuildGraph(core.cells,catalog.types)(pair);
      const matches=Object.entries(values).every(([key,v])=>Math.abs(core[key]-v)<1e-9);
      rows.push({id:core.id,cells:core.cells.length,...values,matches});
    }
    entry.counts=rows;
    if(globalThis.FourthReview && !entry.review){
      const ready=FourthReview.preflight(entry);
      if(ready)entry.reviewSnapshot=JSON.stringify(ready);
      syncRelease();
    }
    renderCheck(entry);
  } catch(error) {
    $("recount-output").textContent="Could not verify these cells.";
    showError(error);
  } finally {
    $("recount").disabled=false;
    setBusy(false);
  }
}

function drawNeighbors(canvas, cells, index, pair, k) {
  const ctx = canvas.getContext("2d");
  const center = cells[index], [x, y] = center;
  const edges = nearest(cells, x, y, k, index);
  const mid = canvas.width / 2;
  const scale = mid * .83 / Math.sqrt(Math.max(edges.at(-1).d, 1));
  const xOf = cell => mid + (cell[0] - x) * scale;
  const yOf = cell => mid + (cell[1] - y) * scale;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  let count = 0;
  for (const edge of edges) {
    const cell = cells[edge.i];
    const matches = pairLink(center, cell, pair);
    if (matches) count++;
    ctx.beginPath();
    ctx.moveTo(mid, mid);
    ctx.lineTo(xOf(cell), yOf(cell));
    ctx.strokeStyle = matches ? "#ffe286" : "#496872";
    ctx.lineWidth = matches ? 7 : 3;
    ctx.stroke();
  }
  for (const {i} of [...edges, {i: index}]) {
    const cell = cells[i];
    ctx.beginPath();
    ctx.arc(xOf(cell), yOf(cell), i === index ? 25 : 19, 0, Math.PI * 2);
    ctx.fillStyle = cellColors[layer(cell, pair)];
    ctx.fill();
    ctx.strokeStyle = i === index ? "#fff" : "#10282f";
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  return count;
}

function zoomCore(core, pair) {
  const {cells} = core;
  const counts = [...new Set([pair.a, pair.b])].map(type => {
    const count = cells.filter(cell => catalog.types[cell[2]] === type).length;
    return fmt(count) + " " + type;
  });
  const panel = element("div", "scope");
  const field = element("div", "field");
  const canvas = plot(core, pair, true);
  const marker = element("canvas", "marker");
  marker.width = marker.height = canvas.width;
  const {x0, y0, scale} = projection(cells, canvas.width);
  const side = element("div", "scope-info");
  const levels = element("div", "levels");
  const lens = element("canvas", "lens");
  lens.width = lens.height = 600;
  const selection = element("strong");
  const local = element("span");
  const overall = element("p", "full-score");
  const pick = element("input");
  pick.type = "range";
  pick.min = "1";
  pick.max = String(cells.length);
  pick.setAttribute("aria-label", "Selected cell in source order");
  let k = 10;
  let index = cells.findIndex(cell => layer(cell, pair) === 1);
  if (index < 0) index = 0;
  function draw() {
    const [x, y, type] = cells[index];
    const ctx = marker.getContext("2d");
    ctx.clearRect(0, 0, marker.width, marker.height);
    ctx.beginPath();
    ctx.arc(x * scale + x0, y * scale + y0, 33, 0, Math.PI * 2);
    ctx.strokeStyle = "#09212b";
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 6;
    ctx.stroke();
    const count = drawNeighbors(lens, cells, index, pair, k);
    selection.textContent = "Cell " + fmt(index + 1) + "  ·  " + catalog.types[type];
    local.textContent = count + " of " + k + " links match this pair";
    pick.value = String(index + 1);
    pick.setAttribute("aria-valuetext", selection.textContent + ". " + local.textContent);
    for (const control of levels.children) control.setAttribute("aria-pressed", String(Number(control.value) === k));
    const score = k === 10 ? core.score : core["L" + k];
    overall.textContent = "Whole-core score at k = " + k + "   " + signed(score);
  }
  function choose(event) {
    const rect = marker.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * marker.width / rect.width - x0) / scale;
    const y = ((event.clientY - rect.top) * marker.height / rect.height - y0) / scale;
    index = nearest(cells, x, y, 1)[0].i;
    draw();
  }
  marker.addEventListener("pointerdown", choose);
  marker.addEventListener("pointermove", e => { if (e.buttons === 1) choose(e); });
  pick.addEventListener("input", () => {
    index = Number(pick.value) - 1;
    draw();
  });
  for (const level of [5, 10, 20]) {
    const change = button("k = " + level, () => {
      k = level;
      draw();
    });
    change.value = level;
    levels.append(change);
  }
  field.append(canvas, marker);
  side.append(selection, pick, levels, lens, local, overall);
  panel.append(field, side);
  const details = [fmt(core.n) + " cells", ...counts];
  if (isNumeric(core.O)) details.push(fmt(core.O) + " observed links");
  if (isNumeric(core.E)) details.push(core.E.toFixed(2) + " expected links");
  if (isNumeric(core.local)) details.push("4 × 4 grid score " + signed(core.local));
  $("zoom-title").textContent = pair.label + " · Core " + core.id;
  $("zoom-body").className = "map";
  $("zoom-body").replaceChildren(legend(pair, true),
    element("p", "", "Select a cell on the map or move the slider. Gold lines connect this cell to neighbors that match the selected pair."),
    panel, element("p", "", "At k = 10   ·   " + details.join("  ·  ")));
  if (isNumeric(core.local)) {
    $("zoom-body").append(element("p", "grid-note", "The grid score keeps cell counts fixed in each of 16 tiles when estimating expected links."));
  }
  draw();
  $("zoom").showModal();
}

function tile(core, pair, heldOut) {
  const node = button("", () => zoomCore(core, pair), "tile" + (heldOut ? " revealed" : ""));
  node.setAttribute("aria-label", "Enlarge core " + core.id + ", " + fmt(core.n) + " cells, score " + signed(core.score));
  node.title = "Enlarge " + core.id + " · " + fmt(core.n) + " cells";
  const header = element("span", "row", core.id);
  header.append(icon("expand"));
  const footer = element("span", "row");
  footer.append(element("small", "", heldOut ? "Held out" : "Score"), element("span", "score", signed(core.score)));
  node.append(header, plot(core, pair), footer);
  return node;
}

function maskedTile(id, rejected) {
  const node = element("div", "tile sealed");
  const locked = element("div", "masked");
  locked.append(icon("lock"), element("span", "", rejected ? "Rejected" : "Held out"));
  const footer = element("span", "row");
  footer.append(element("small", "", "Score"), element("span", "score", "—"));
  node.append(element("span", "row", id), locked, footer);
  return node;
}

function renderMaps() {
  const audit = activeAudit?.data.audit;
  if (!audit) return;
  const pair = pairFor(audit.pair);
  const tiles = audit.cores.map(core => tile(core, pair, false));
  const review = activeAudit.review;
  tiles.push(review?.core ? tile(review.core, pair, true) : maskedTile(audit.hidden, review?.action === "reject"));
  $("maps").replaceChildren(...tiles);
  $("legend").replaceChildren(legend(pair));
}

function renderSecond(second) {
  $("second").hidden = !second;
  if (!second) return;
  const forecast = second.decision === "report" ? second.direction : "defer to review";
  $("second-outcome").textContent = "Fusion forecast · " + forecast;
  const rows = [
    ["Fusion logistic", second.probability], ["Pair prior", second.prior], ["Distilled tree", second.student]
  ];
  $("ensemble").hidden=!second.v2;
  if(second.v2){
    const v=second.v2;
    rows.push(["V2 ensemble",v.probability]);
    $("ensemble").textContent="Archived V2 · "+(v.qc*100).toFixed(1)+"% predicted checkability. Rank "+v.rank8+" of 21 by expected yield, "+v.averse+" of 21 with a higher error penalty. Training excluded this patient.";
  }
  const scoreRow = ([key, value]) => {
    const row = element("div");
    const percent = isNumeric(value) ? (value * 100).toFixed(1) + "%" : "Unavailable";
    const score = element("dd", "", percent);
    if (isNumeric(value)) score.title = String(value);
    row.append(element("dt", "", key), score);
    return row;
  };
  $("probabilities").replaceChildren(...rows.map(scoreRow));
  $("joint").hidden = !(isNumeric(second.qc) && isNumeric(second.joint));
  if (!$("joint").hidden) {
    $("joint-scores").replaceChildren(
      scoreRow(["Enough evidence to check", second.qc]),
      scoreRow(["Correct and checkable", second.joint])
    );
  }
}

function renderReview() {
  const audit = activeAudit?.data.audit;
  $("atlas-content").hidden = !audit;
  $("review-box").hidden = !audit;
  if (!audit) return;
  renderMaps();
  const review = activeAudit.review;
  $("review-title").textContent = review ? (activeAudit.finalReport?"Final research report":review.action==="reject"?"Rejected":"Reviewed") : "Human review";
  $("review-status").className = "label " + audit.decision;
  $("review-status").textContent = audit.decision === "report" ? "Report · " + audit.direction : "Defer to review";
  $("decision").textContent = audit.reason;
  $("extra-candidate")?.remove();
  const candidate=audit.supplemental;
  if(candidate){
    const advisory=element("div","follow");
    advisory.append(element("strong","","Extra review candidate · exploratory"),
      element("p","","The original rule defers. V2 suggests "+candidate.direction+" proximity, with "+(candidate.confidence*100).toFixed(1)+"% sign confidence and "+(candidate.qc*100).toFixed(1)+"% estimated checkability. The reviewer decides whether to inspect this additional case."));
    $("decision").after(advisory);
    advisory.id="extra-candidate";
  }
  const cores=audit.cores;
  const allSigns=cores.every(c=>c.score>0)||cores.every(c=>c.score<0);
  const alternate=["L5","L20"].every(k=>cores.filter(c=>audit.direction==="enriched"?c[k]>0:c[k]<0).length>=2);
  const steps=[["Support ≥ 5",cores.every(c=>c.E>=5)],["Signs agree",allSigns],["Scale stable",alternate]];
  $("pathway").hidden=!cores.every(c=>isNumeric(c.E)&&isNumeric(c.L5)&&isNumeric(c.L20));
  $("pathway").replaceChildren(...steps.map(([label,pass])=>element("span",pass?"ok":"stop",(pass?"✓ ":"× ")+label)));
  renderSecond(audit.second);
  $("note").value = activeAudit.draft || "";
  $("review-form").hidden = Boolean(review);
  $("review-response").textContent = activeAudit.finalReport?.text || review?.answer || "";
  if(publicLab && globalThis.FourthReview)syncRelease();
  if(candidate && review?.core && review.core.E>=5 && review.core.score!==0) {
    const same=(review.core.score>0)===(candidate.direction==="enriched");
    $("review-response").append(element("p","","The separate V2 suggestion "+(same?"agreed":"disagreed")+" with this observation."));
  }
  renderCheck(activeAudit);
  $("review-links").replaceChildren();
  if(publicLab && globalThis.FourthReview){
    $("review-links").append(link("Original cell data ↗","https://doi.org/10.17632/mpjzbtfgfr.1"));
    if(activeAudit.finalReport)$("review-links").append(exportLink(activeAudit));
  }
  if (activeAudit !== responseEntry) {
    $("review-links").append(button("View audit trace", () => {
      renderAnswer(activeAudit);
      $("provenance").open = true;
      $("provenance").scrollIntoView({block: "nearest"});
    }), exportLink(activeAudit));
  }
}

function renderRanking(entry) {
  const list = element("ol", "ranking");
  let items=entry.data.audit.ranked;
  if(publicLab){
    const choice=element("select");
    choice.id="rank-mode";
    choice.setAttribute("aria-label","Ranking method");
    choice.append(new Option("Live logistic · expected yield","live"),new Option("V2 ensemble · expected yield","v2"),new Option("V2 ensemble · higher error cost","averse"));
    choice.value=entry.order||"live";
    choice.addEventListener("change",()=>{entry.order=choice.value;renderAnswer(entry);});
    if(choice.value!=="live") items=publicLab.rank(entry.request,choice.value);
    $("response").append(choice);
  }
  for (const item of items) {
    const pair = pairFor(item.pair);
    if (!pair || !isNumeric(item.joint)) continue;
    const row = element("li");
    const choose = button("", () => {
      if (busy) return;
      loadCase({...entry.request, pair: pair.id});
      ask(questions.audit, true);
      $("case-selector").scrollIntoView({block: "nearest"});
    });
    const percent = (item.joint * 100).toFixed(1) + "%";
    choose.title = "Run the audit for " + pair.label;
    choose.setAttribute("aria-label", choose.title + ", joint estimate " + percent);
    const bar = element("meter");
    bar.setAttribute("aria-hidden", "true");
    bar.value = item.joint;
    choose.append(element("span", "", pair.label), bar, element("span", "", percent), icon("arrow"));
    row.append(choose);
    list.append(row);
  }
  $("response").append(list, element("p", "rank-caption", "Select a pair to audit it. Percentages estimate correct, checkable forecasts. "+(entry.order==="averse"?"The order also penalizes the risk of a wrong call.":"")));
}

function renderAnswer(entry) {
  responseEntry = entry;
  const {data, request, review} = entry;
  const topic = data.topic || (data.audit?.ranked?.length ? "rank" :
    data.intent === "compare" && request.question === questions.budget ? "budget" : data.intent);
  const info = element("div", "run-info");
  info.append(element("span", "mini", intents[topic] || data.intent), element("span", "", data.engine));
  const question = element("h3", "", request.question);
  question.dir = "auto";
  $("response").replaceChildren(info, question, element("p", "answer", data.answer));
  if(publicLab && data.audit && globalThis.FourthReview){
    const badge=element("div","draft-status",entry.finalReport?"Completed · original draft":review?.action==="reject"?"Rejected · draft retained for audit":review?"Unverified · release blocked":"Draft · waiting for human review");
    info.after(badge);
    if(entry.finalReport)$("response").append(element("p","review-final",entry.finalReport.text));
  }
  if (data.audit?.ranked?.length) renderRanking(entry);
  if(data.team)FourthTeam.show($("response"),data.team);
  if(data.follow){
    const panel=element("div","follow");
    panel.append(element("div","mini","SmolLM2 chose a follow-up"),element("strong","",data.follow.label),element("p","answer",data.follow.answer));
    $("response").append(panel);
  }
  if(data.warning) $("response").append(element("p","model-warning",data.warning));
  if (data.intent === "sources") {
    const copy = $("sources").cloneNode(true);
    copy.removeAttribute("id");
    $("response").append(copy);
  }
  for (const prompt of all("[data-intent]")) {
    prompt.setAttribute("aria-pressed", String(prompt.dataset.intent === topic));
  }
  const trace = [...(data.trace || []), ...(review?.trace || [])];
  $("trace-count").textContent = trace.length;
  $("trace").replaceChildren(...trace.map(item => {
    const row = element("li");
    row.append(element("strong", "", item.tool), element("span", "", item.detail));
    return row;
  }));
  $("provenance").hidden = !trace.length;
  $("agent-links").replaceChildren(exportLink(entry), button("Study figures", () => showTab("study")));
  if(publicLab && data.audit && !entry.review && globalThis.FourthReview)$("agent-links").prepend(button("Review draft",()=>{$("review-box").scrollIntoView({block:"center"});}));
  if(["quality","cloud","study5"].includes(topic)){
    $("agent-links").prepend(link("Inspect results ↗","./validation.html"+(topic==="quality"?"#quality":topic==="cloud"?"#platform":"")));
    $("agent-links").append(link("Published protocol ↗",publicLab.repo+"/blob/main/evidence/v5_results.md"));
  }
  if(topic==="world") $("agent-links").prepend(button("Explore all 15 methods",()=>openChallenge(data.panel)));
  if(data.team||topic==="reliability") $("agent-links").prepend(button("Open reliability lab",()=>{showTab("study");$("reliability").scrollIntoView({block:"start"});}));
  renderReview();
}

function renderHistory() {
  const count = historyList.filter(pending).length;
  $("pending").textContent = count;
  $("pending").hidden = !count;
  $("pending").setAttribute("aria-label", count + " pending reviews");
  const selected = $("queue").value === "pending" ? historyList.filter(pending) : historyList;
  $("history").replaceChildren();
  if (!selected.length) $("history").append(element("p", "", "No runs in this view."));
  for (const entry of selected) {
    const {request, data, review} = entry;
    const row = element("article", "run");
    const main = element("div");
    const context = [request.patient, pairFor(request.pair).label, "Hold out " + request.hidden, data.engine].join("  ·  ");
    main.append(element("div", "run-id", data.run), element("p", "", request.question), element("small", "", context));
    const badge = review ? (review.action === "reject" ? "Rejected" : "Revealed") : pending(entry) ? "Pending review" : intents[data.intent];
    const links = element("div", "links");
    const open = button(pending(entry) ? "Review" : "Open", () => {
      if (busy) return;
      loadCase(request);
      activeAudit = data.audit ? entry : entry.context;
      renderAnswer(entry);
      showTab("workspace");
    }, "secondary");
    open.disabled = busy;
    links.append(exportLink(entry), open);
    row.append(main, element("span", "label " + (review?.action || data.intent), badge), links);
    $("history").append(row);
  }
}

function showFigure(figure) {
  const img = element("img");
  img.src = figure.url;
  img.alt = figure.title;
  $("zoom-body").className = "";
  const actions = element("div", "links");
  actions.append(link("Open full resolution ↗", figure.url));
  $("zoom-body").replaceChildren(img, element("p", "", figure.detail), actions);
  $("zoom-title").textContent = figure.title;
  $("zoom").showModal();
}

function renderCapacity() {
  const n=Number($("slots").value);
  $("slot-number").textContent=n+" of 21";
  $("slot-summary").textContent=fmt(140*n)+" slots across 140 held-out cores. Read each row as correct / wrong / uncheckable.";
  const rows=publicLab.curve(n);
  $("trade").replaceChildren(...rows.map(([method,...counts])=>{
    const row=element("div");
    const bar=element("div","bar");
    counts.forEach(c=>{const segment=element("i");segment.style.width=(c*100/(140*n))+"%";bar.append(segment);});
    row.append(element("span","",method),bar,element("code","",counts.map(fmt).join(" / ")));
    return row;
  }));
  const change=(a,b)=>a===b?"the same number of":fmt(Math.abs(a-b))+(a>b?" more":" fewer");
  const first=rows[0], second=rows[1];
  $("cost-story").textContent="At this budget, increasing the cost of errors in V2 yields "+change(second[2],first[2])+" wrong calls and "+change(second[3],first[3])+" uncheckable calls. The forecasts stay fixed. Only the priority order changes.";
}
function openChallenge(panel){
  showTab("study");
  if(panel) FourthChallenge.select(panel);
  $("challenge").scrollIntoView({block:"start"});
}
function renderStudy() {
  if(publicLab) {
    FourthChallenge.mount(publicLab.world());
    FourthPocket.mount($("pocket"));
    FourthReliability.mount(publicLab.world());
    $("evidence-lab").hidden=false;
    FourthEvidence.mount($("evidence-lab"));
  }
  if(publicLab){$("capacity").hidden=false;renderCapacity();}
  const total = catalog.patients.reduce((sum, p) => sum + p.cores.length, 0);
  $("cohort").textContent = [fmt(catalog.patients.length) + " patients", fmt(total) + " tissue cores",
    fmt(catalog.n_cells) + " cells", "Retrospective study"].join("  ·  ");
  $("metrics").replaceChildren(...catalog.metrics.map(metric => {
    const group = element("div");
    const value = element("dd");
    value.append(element("strong", "", metric.value), element("span", "", metric.detail));
    group.append(element("dt", "", metric.label), value);
    return group;
  }));
  $("figures").replaceChildren(...catalog.figures.map(figure => {
    const node = element("figure");
    const caption = element("figcaption");
    const img = element("img");
    img.src = figure.url;
    img.loading = "lazy";
    img.alt = figure.title;
    const expand = button("", () => showFigure(figure));
    expand.setAttribute("aria-label", "Enlarge " + figure.title);
    expand.append(img);
    const links = element("div", "links");
    links.append(link("Open full resolution ↗", figure.url));
    caption.append(element("h2", "", figure.title), element("p", "", figure.detail), links);
    node.append(expand, caption);
    return node;
  }));
  $("sources").replaceChildren(...catalog.sources.map(source => {
    const row = element("li");
    row.append(link(source.title, source.url));
    return row;
  }));
}

async function ask(question, preset = false) {
  if (busy || !question.trim()) return;
  if(publicLab&&!preset){
    try {loadCase(publicLab.resolve(question,selection()));}
    catch(error){showError(error);return;}
  }
  const request = {...selection(), question: question.trim(), use_llm: (Boolean(publicLab)||!preset) && $("model").checked};
  if (!activeAudit || !matches(activeAudit.request, request)) {
    activeAudit = null;
    renderReview();
    $("response").replaceChildren();
    $("agent-links").replaceChildren();
    $("provenance").hidden = true;
  }
  setBusy(true, request.use_llm ? "Routing the question locally…" : "Checking the evidence…");
  try {
    const data = await api("ask", request,preset ? Object.keys(questions).find(k=>questions[k]===question):undefined);
    if (data.audit && (!matches(data.audit, request) || data.audit.cores.length !== 3 ||
        data.audit.cores.some(core => core.id === request.hidden))) {
      throw new Error("The returned cores do not match the selection. Review is unavailable.");
    }
    const entry = {request, data, context: data.audit ? null : activeAudit};
    if (data.audit) activeAudit = entry;
    historyList.unshift(entry);
    if (!preset && $("question").value.trim() === request.question) $("question").value = "";
    renderAnswer(entry);
    renderHistory();
  } catch (error) {
    showError(error, () => ask(question, preset));
  } finally {
    setBusy(false);
  }
}

async function reviewAudit(action) {
  if (busy || !pending(activeAudit) || !["reject", "reveal"].includes(action)) return;
  const {data} = activeAudit;
  const body = {run: data.run, action, note: $("note").value.trim()};
  setBusy(true, action === "reject" ? "Recording rejection…" : "Checking the held-out core…");
  try {
    const receipt=(publicLab && globalThis.FourthReview && action==="reveal")?FourthReview.authorize(activeAudit,activeAudit.confirmed):null;
    const review = await api("review", body);
    if (action === "reveal" && review.core?.id !== data.audit.hidden) {
      throw new Error("The held-out core could not be verified. Check this run’s JSON record.");
    }
    activeAudit.review = {...review, action, core: action === "reveal" ? review.core : null};
    if(receipt){
      activeAudit.receipt=receipt;
      try{
        const values=rebuildGraph(review.core.cells,catalog.types)(pairFor(data.audit.pair));
        activeAudit.finalReport=FourthReview.finish(receipt,review.core,values);
        activeAudit.review.trace=[...(review.trace||[]),{tool:"Release check",detail:"18 visible values verified before approval. Six held-out values verified after approval."}];
      }catch(error){
        activeAudit.review.core=null;
        activeAudit.review.answer="Evidence mismatch after approval. Final report withheld.";
        activeAudit.review.trace=[{tool:"Release blocked",detail:"Held-out evidence failed verification."}];
      }
    }
    if(action==="reveal") delete activeAudit.counts;
    activeAudit.draft = "";
    renderAnswer(activeAudit);
    renderHistory();
    $("review-response").scrollIntoView({block: "nearest"});
  } catch (error) {
    showError(error);
  } finally {
    setBusy(false);
  }
}

function wireEvents() {
  if(publicLab){
    $("recount").addEventListener("click",verifyMaps);
    if(globalThis.FourthReview){
      $("reveal").textContent="Confirm & check";
      $("approval-check").addEventListener("change",event=>{if(activeAudit){activeAudit.confirmed=event.target.checked;syncRelease();}});
      const anchor=element("a","validation-link","Validation ↗");anchor.href="./validation.html";
      document.querySelector(".mast nav").append(anchor);
    }
    $("slots").addEventListener("input",renderCapacity);
    $("validation").hidden=false;
    $("tools-demo").hidden=false;
    $("selector-guide").textContent="Use the selection or type a patient, pair and core. Public study questions only. Never enter personal data.";
    $("try-query").addEventListener("click",()=>{
      $("question").value="P18, B cells and CD8, hold out 35_A. Check the local background.";
      $("question").focus();
    });
    for(const key of ["quality","attribution","study5","cloud","reliability","world","external","stack","features","neuron","support","grid","phenotype","runtime"]){
      const item=element("button","",intents[key]);item.type="button";item.dataset.intent=key;
      $("prompts").append(item);
    }
    $("model").addEventListener("change",()=>{
      $("llm-info").textContent=$("model").checked?"SmolLM2 runs on your next question or shortcut. First use downloads 92 MB from Hugging Face.":"Optional SmolLM2 chooses a second evidence check locally. First use downloads 92 MB from Hugging Face.";
    });
    $("question").placeholder="Will CD8 and tumor cells stay close in P01, hold out 1_A?";
    document.querySelector("footer").append(link("Code & methods ↗",publicLab.repo));
  }
  for (const tab of all("[data-tab]")) tab.addEventListener("click", () => showTab(tab.dataset.tab));
  $("example").addEventListener("change", () => {
    if (!$("example").value) return;
    loadCase(catalog.examples[Number($("example").value)]);
    ask(questions.audit, true);
  });
  $("case-selector").addEventListener("change", event => {
    if (event.target.id === "patient") updateCores();
    syncExample();
    ask(questions.audit, true);
  });
  $("isolate").addEventListener("change", renderMaps);
  $("queue").addEventListener("change", renderHistory);
  for (const prompt of all("[data-intent]")) {
    prompt.title = questions[prompt.dataset.intent];
    prompt.addEventListener("click", () => ask(prompt.title, true));
  }
  $("ask-form").addEventListener("submit", event => {
    event.preventDefault();
    ask($("question").value);
  });
  $("question").addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      $("ask-form").requestSubmit();
    }
  });
  $("note").addEventListener("input", () => {
    if (activeAudit) activeAudit.draft = $("note").value;
  });
  $("note").addEventListener("keydown", event => {
    if (event.key === "Enter") event.preventDefault();
  });
  $("review-form").addEventListener("submit", event => {
    event.preventDefault();
    reviewAudit(event.submitter?.value);
  });
  $("close").addEventListener("click", () => $("zoom").close());
  $("zoom").addEventListener("click", event => {
    if (event.target === $("zoom")) $("zoom").close();
  });
  $("zoom").addEventListener("close", () => $("zoom-body").replaceChildren());
}

async function init() {
  $("loading").hidden = false;
  $("error").hidden = true;
  try {
    catalog = await api("catalog");
    setOptions("patient", catalog.patients, p => p.id, p => p.id);
    setOptions("pair", catalog.pairs, p => p.id, p => p.label);
    setOptions("example", catalog.examples, (_, i) => i, e => e.title);
    const custom = new Option("Custom selection", "");
    custom.disabled = true;
    $("example").prepend(custom);
    $("example-menu").hidden = !catalog.examples.length;
    const example=publicLab ? new URLSearchParams(location.search).get("case"):"";
    const demoIndex=example==="extra"?5:example==="reversal"?4:example==="miss"?2:example==="mixed"?1:0;
    if (example==="shap"||example==="review")loadCase({patient:"P01",pair:"CD8_Stroma",hidden:"1_A"});
    else if (catalog.examples.length) loadCase(catalog.examples[demoIndex]||catalog.examples[0]);
    else updateCores();
    $("model").checked = !publicLab && Boolean(catalog.edge);
    $("model-label").textContent = publicLab?"SmolLM2":catalog.edge ? "Local LLM" : "Rules only";
    $("model").title = publicLab?"Let the language model choose a follow-up tool on this device.":catalog.edge
      ? "Use the local language model for typed questions. Shortcuts run their tools directly."
      : "The language model is unavailable. The agent uses local rules.";
    renderStudy();
    $("workspace").hidden = false;
    await ask(example==="quality"?questions.quality:example==="shap"?questions.attribution:example==="reversal"?questions.grid:example==="rank"?questions.rank:questions.audit, true);
    if(example==="review"){
      $("review-box").scrollIntoView({block:"center"});
    } else if(example==="shap"||example==="quality"){
      $("response").scrollIntoView({block:"center"});
    } else if(example==="reliability"||example==="triangle"){
      showTab("study");
      $(example==="triangle"?"evidence-lab":"reliability").scrollIntoView({block:"start"});
    } else if (example==="challenge") {
      openChallenge();
    } else if (example==="transfer") {
      showTab("study");
      $("validation").scrollIntoView({block:"start"});
    } else if (example==="budget") {
      showTab("study");
      $("capacity").scrollIntoView({block:"start"});
    }
  } catch (error) {
    showError(error, init);
  } finally {
    $("loading").hidden = true;
  }
}

if (typeof document !== "undefined") {
  wireEvents();
  init();
} else if (typeof module !== "undefined") {
  module.exports = {nearest, pairLink, rebuildGraph};
}
