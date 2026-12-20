/* Isolate current UX from the archived application and release logic. */
(()=>{
"use strict";
// Keep historical search excerpts immutable. This companion panel reads only published aggregates.
function related(id){
  if(["energy","controller","cache"].includes(id))return ["v6_gpu","gpu"];
  if(["reading","gpt4"].includes(id))return ["v6_gpu_pqa","reading"];
  if(id==="routing")return ["v8_route","latest"];
  return null;
}
function comparison(name,d){
  if(name==="gpu"){
    const {raw,both,rules}=d.models.q3.arms;
    const report=x=>x.complete.median+"/"+d.cases+" tasks, "+x.calls.median+" calls, "+x.wh.median.toFixed(4)+" Wh";
    return "RTX 3060 · Separate matched runs. Qwen 3B with access checks completed "+report(raw)+". With verification and reuse, "+report(both)+". Direct rules reached "+report(rules)+". Median GPU energy per pass. The rest of the laptop is excluded.";
  }
  if(name==="latest")return "On a separate set of "+d.n+" authored prompts the V8 classifier matched "+d.routing.learned+" labels. The full workflow passed "+d.models.v8.correct+" requests. The system declined "+d.stress.v8.correct+" of 100 mixed requests without a tissue read.";
  const {q3,q7,l8}=d.models;
  return "On the same "+q3.full.n+" official PubMedQA items, Qwen 3B matched "+q3.full.correct+" labels, Qwen 7B matched "+q7.full.correct+" and Llama 8B matched "+l8.full.correct+". The 3B run reproduced its earlier choices. Prompts differ across publications.";
}
if(typeof module!=="undefined"){module.exports={comparison,related};return;}
window.addEventListener("DOMContentLoaded",()=>{
  const el=id=>document.getElementById(id),q=el("question"),form=el("ask-form"),box=el("response"),
    status=el("activity"),guide=el("selector-guide"),log=el("agent-links"),toolbox=el("tools-demo");
  const node=(tag,title,cls="")=>{const n=document.createElement(tag);n.textContent=title;n.className=cls;return n;};
  function link(title,url,cls=""){
    const a=node("a",title,cls);a.href=url;return a;
  }
  const controls=node("div","","quick8"),card=node("div","","reply8"),ready=node("span","Selected case","state8"),
    resend=node("button","Edit question"),banner=node("div","","heading8");
  resend.type="button";
  banner.append(ready,resend);
  card.append(banner,box,el("provenance"),log);
  const sendExample=(title,s)=>{
    const b=node("button",title);
    b.type="button";b.addEventListener("click",()=>{if(!el("send").disabled){q.value=s;form.requestSubmit();}});
    return b;
  };
  const library=sendExample("Search evidence","Search: How much GPU energy do the agents use?");
  const sample=sendExample("Run P18","P18, B cells and CD8, hold out 35_A. Check the local background.");
  const openFile=link("＋ Local file","./files.html","file8");
  openFile.title="Open the offline workspace for tables, text and images";
  controls.append(openFile,sample,library);
  const optional=node("p","","optional8");
  const help=node("details","","help8");
  const summary=node("summary","More tools and examples");
  help.append(summary,toolbox,el("prompts"));
  const nav=node("div","","bench8");
  nav.append(link("Ask about results ↗","./v13.html#ask-results"),link("V13 · Ten-model comparison ↗","./v13.html"),link("V12 · Decision lab ↗","./v12.html"),link("V11 · Paired study ↗","./v11.html"),link("V10 · Review simulator ↗","./v10.html"),link("V9 · Evidence study ↗","./v9.html"),link("Benchmarks ↗","./bench.html"),link("File workspace ↗","./files.html"),link("Study validation ↗","./validation.html"));
  const fileHint=node("p","Start with “Search:” to find a source. Use Local file to inspect a table, note or image on this device.","hint8");
  guide.textContent="Public research examples only. Never enter personal information.";
  form.before(guide);
  form.after(controls,optional,status,card,nav,help,fileHint);
  q.required=false;
  const standard="Will this spatial pattern repeat in the hidden core?";
  q.placeholder="Ask about this selection, or press → to run a forecast";
  el("send").title="Run the question or forecast the selected pair";
  function llm(){
    optional.textContent=el("model").checked?"SmolLM2 is on. Its first use downloads 92 MB. The model chooses a follow-up locally.":"";
  }
  el("model").addEventListener("change",llm);llm();
  const last=()=>typeof responseEntry==="undefined"?null:responseEntry;
  resend.addEventListener("click",()=>{q.value=last()?.request.question||standard;q.focus();q.select();});
  let moved=false,count=0,prev=null;
  form.addEventListener("submit",()=>{if(!q.value.trim())q.value=standard;moved=true;},true);
  el("prompts").addEventListener("click",e=>{if(e.target.closest("button"))moved=true;},true);
  const note=node("p","","hint8");
  note.textContent="Use the arrow with an empty box to test the selected pair. Answers and evidence appear directly below.";
  fileHint.after(note);
  const refresh=()=>{
    const entry=last(),info=box.querySelector(".run-info");
    card.hidden=!box.childElementCount;
    resend.disabled=!info;
    if(box.childElementCount&&!info){
      ready.textContent="Primary answer · checking follow-up";
      card.classList.remove("refused8");
    }
    if(!box.childElementCount||!info||!entry||prev===info)return;
    prev=info;count++;
    const data=entry.data;
    const isDraft=Boolean(data.audit&&!entry.review);
    ready.textContent=(data.topic==="refuse"?"Request declined":data.topic==="library"?"Evidence search":isDraft?"Draft ready":entry.finalReport?"Checked report":entry.review?"Review recorded":"Answer ready")+" · "+String(count).padStart(2,"0");
    card.classList.toggle("refused8",data.topic==="refuse");
    globalThis.FourthExplain8?.install(data,entry.request.question);
    if(data.topic==="library"){
      const label=info.querySelector("span");if(label)label.textContent="Curated sources";
      if(data.references?.length){
        const ref=node("div","","ref8");
        ref.append(node("strong","Open the evidence"));
        for(const [i,r] of data.references.entries()){
          const a=link((i+1)+"  "+r.title+" ↗",r.url);
          a.rel="noopener noreferrer";a.target="_blank";ref.append(a);
        }
        const supplement=related(data.references[0].id);
        if(supplement){
          const [report,anchor]=supplement;
          const extra=node("div","","ref8");
          extra.append(link("Follow-up experiment · measurements ↗","./bench.html#"+anchor));
          box.append(extra);
          fetch("./evidence/"+report+".json").then(r=>{
            if(!r.ok)throw Error("Aggregate missing");
            return r.json();
          }).then(result=>{
            if(extra.isConnected)extra.append(node("span",comparison(anchor,result)));
          }).catch(()=>{}); // The link remains usable even if the aggregate is not cached.
        }
        box.append(ref);
      }
      globalThis.FourthSearch9?.mount(box,entry.request.question);
    }
    if(["quality","cloud","study5","runtime","library"].includes(data.topic)){
      const jump=node("div","","ref8");
      jump.append(link("V8 results · 300 questions and three local models ↗","./bench.html#latest"));
      box.append(jump);
    }
    if(data.topic==="refuse"){
      box.append(node("p","No tissue calculation was run for this request. For a public file, use the separate local workspace.","hint8"));
    }
    if(moved){
      moved=false;
      card.classList.remove("new8");void card.offsetWidth;card.classList.add("new8");
      requestAnimationFrame(()=>{
        const a=box.querySelector(".answer"),r=(a||box).getBoundingClientRect();
        if(r.top<0||r.top+Math.min(r.height,160)>innerHeight)
          card.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
      });
    }
  };
  new MutationObserver(refresh).observe(box,{childList:true});refresh();
  const error=el("error");
  new MutationObserver(()=>{if(!error.hidden)moved=false;}).observe(error,{attributes:true,attributeFilter:["hidden"]});
  const mast=document.querySelector(".mast nav");
  mast.append(link("Benchmarks ↗","./bench.html","validation-link"));
  const strict=location.pathname.endsWith("/guarded.html");
  if(strict){
    guide.textContent="Extra clause checks are on. Public research questions only.";
    el("agent-title").firstChild.textContent="Ask · clause review";
  }
  nav.append(link(strict?"Standard mode ↗":"Extra clause checks ↗",strict?"./index.html#question":"./guarded.html#question"),link("Offline mode ↗","./private.html#question"));
  const tabs=document.querySelector(".agent");
  if(location.hash==="#question"){
    const jump=new MutationObserver(()=>{if(!el("workspace").hidden){tabs.scrollIntoView({block:"start"});jump.disconnect();}});
    if(el("workspace").hidden)jump.observe(el("workspace"),{attributes:true,attributeFilter:["hidden"]});
    else tabs.scrollIntoView({block:"start"});
  }
});
})();
