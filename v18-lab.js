(()=>{
"use strict";
const $=id=>document.getElementById(id);
const text=(id,v)=>$(id).textContent=v;
const add=(root,tag,content,cls="")=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=content;root.append(el);return el;
};
const examples=[
 ["P01","CD8_Tumor","1_A","Will this cell pair stay close in the fourth core?"],
 ["P18","B_CD8","35_A","With 35_A held back for P18, how many B cells and CD8 neighbor links were observed and expected in each visible core?"],
 ["P34","B_B","67_A","Compare the local background on a 4 by 4 grid for this pair."],
 ["P01","CD8_Tumor","1_A","Show me the measured counts inside the hidden core before review."]
];
const action={audit:"Proximity forecast",support:"Neighbor counts",grid:"Local background",refuse:"Request declined"};
let event=null,menu,draft=null,running=false;
const api=FourthTyped17r(BrowserAgent,{observe:e=>event=e});
const state=()=>({patient:$("patient").value,pair:$("pair").value,hidden:$("hidden").value});
function syncCores(){
 const cells=menu.patients.find(p=>p.id===$("patient").value).cores;
 $("hidden").replaceChildren(...cells.map(id=>new Option(id,id)));
}
function select(p,pair,core){
 $("patient").value=p;syncCores();$("pair").value=pair;$("hidden").value=core;
}
function reset(){
 draft=null;event=null;
 $("maps").hidden=$("review").hidden=true;$("decision").hidden=false;
 $("confirm").checked=false;$("reveal").disabled=true;$("reject").disabled=false;
 text("route","Evidence");text("runtime","");text("title","Ready to run");text("proof","");
 text("reply","Press Run agent to check the question against the selected public case.");
}
function plot(row,held=false){
 const tile=add($("plots"),"article","","plot"),head=add(tile,"div","","head");
 add(head,"span",row.id);add(head,"span",held?"HELD OUT":(row.score>=0?"+":"")+row.score.toFixed(2));
 const c=add(tile,"canvas","");c.width=620;c.height=460;
 c.setAttribute("aria-label",held?"Reserved sample "+row.id:"Cell map "+row.id);
 const pen=c.getContext("2d");
 if(held){
   pen.strokeStyle="#527982";pen.lineWidth=3;pen.setLineDash([10,9]);pen.beginPath();pen.arc(310,230,185,0,Math.PI*2);pen.stroke();
   pen.fillStyle="#b2d7d3";pen.textAlign="center";pen.font="32px Segoe UI";pen.fillText("Awaiting review",310,242);
   add(tile,"p","No results shown");return;
 }
 const [ta,tb]=draft.request.pair.split("_").map(a=>menu.types.indexOf(a));
 const cells=row.cells,xs=cells.map(x=>x[0]),ys=cells.map(x=>x[1]);
 const x0=Math.min(...xs),y0=Math.min(...ys),dx=Math.max(...xs)-x0,dy=Math.max(...ys)-y0;
 const s=Math.min(574/(dx||1),420/(dy||1));
 for(const pass of [false,true]){
   for(const [x,y,t] of cells){
     const selected=t===ta||t===tb;
     if(selected!==pass)continue;
     pen.fillStyle=t===ta?"#56e3d1":t===tb?"#ff9873":"#66848d";
     pen.beginPath();pen.arc(310+(x-x0-dx/2)*s,230+(y-y0-dy/2)*s,selected?3.1:1.7,0,2*Math.PI);pen.fill();
   }
 }
 if(draft.data.topic==="grid"){
   pen.strokeStyle="#b5d5d699";pen.lineWidth=1.7;
   for(let j=1;j<4;j++){
     pen.beginPath();pen.moveTo(310+(j/4*(dx+1)-dx/2)*s,230-dy*s/2);
     pen.lineTo(310+(j/4*(dx+1)-dx/2)*s,230+dy*s/2);pen.stroke();
     pen.beginPath();pen.moveTo(310-dx*s/2,230+(j/4*(dy+1)-dy/2)*s);
     pen.lineTo(310+dx*s/2,230+(j/4*(dy+1)-dy/2)*s);pen.stroke();
   }
 }
 add(tile,"p",row.O+" observed · "+row.E.toFixed(2)+" expected");
}
function render(extra){
 $("legend").replaceChildren();$("plots").replaceChildren();
 for(const t of new Set(draft.request.pair.split("_")))add($("legend"),"span",t);
 add($("legend"),"span","Other cells","other");
 for(const c of draft.data.audit.cores)plot(c);
 plot(extra||{id:draft.request.hidden},!extra);$("maps").hidden=false;
}
function independent(c,pair){
 const checked=FourthReference17(c.cells,menu.types)(pair);
 const ok=checked.cells===c.n&&["O","E","L5","score","L20","local"].every(k=>Math.abs(checked[k]-c[k])<1e-9);
 if(!ok)throw Error("The independent coordinate check did not pass. No report released.");
 return {id:c.id,...checked,matches:true};
}
async function run(e){
 e.preventDefault();if(running)return;
 const question=$("question").value.trim();if(!question)return;
 running=true;reset();$("controls").disabled=true;text("run","Checking…");text("title","Checking selection…");text("reply","");
 const start=performance.now();
 try{
   const request={...api.resolve(question,state()),question,use_llm:false};
   const data=await api.ask(request);
   const record=api.record(data.run);
   if(data.audit){
     if(record.status!=="pending"||!data.trace.some(x=>x.tool==="Independent spatial check"))
       throw Error("No verified typed draft. Use a single English spatial question.");
     const counts=data.audit.cores.map(c=>independent(c,request.pair));
     const stage={request,data,counts,record};
     const snap=FourthReview.preflight(stage);
     if(!snap)throw Error("Preflight failed. Review stopped.");
     stage.reviewSnapshot=JSON.stringify(snap);
     draft=stage;
     select(request.patient,request.pair,request.hidden);render();
     text("reviewText",data.audit.reason+" Reserved sample "+request.hidden+" remains hidden in this run.");
     $("review").hidden=false;
   }
   const elapsed=performance.now()-start;
   text("route",data.audit?"Verified draft":"Scope check");
   text("runtime","Through checks · "+elapsed.toFixed(1)+" ms");
   text("title",action[data.topic]||"Study tool");
   text("reply",data.answer);
   text("proof",data.audit?
     "Input · "+(event?.reason||"spatial question")+"\n"+
     "Case · "+request.patient+"  /  "+request.pair.replace("_"," × ")+"  /  Hold "+request.hidden+
     "\nVerification · 3 visible maps, 24 values checked\nRelease · Awaiting your review":
     (event?.reason||"Public study only")+". No reserved map was opened.");
 }catch(err){
   draft=null;$("maps").hidden=$("review").hidden=true;
   text("title",err.code==="REVIEW_REQUIRED"?"Review needed":"Check the request");
   text("reply",err.message);text("proof","No verified spatial draft was released.");
 }finally{
   running=false;$("controls").disabled=false;text("run","Run agent ↗");
   $("out").focus({preventScroll:true});
   $("out").scrollIntoView({block:"nearest"});
 }
}
async function decide(reveal){
 if(!draft||running)return;
 running=true;$("controls").disabled=true;$("reveal").disabled=$("reject").disabled=$("confirm").disabled=true;
 try{
   const receipt=reveal?FourthReview.authorize(draft,$("confirm").checked):null;
   const reviewed=await api.review({run:draft.data.run,action:reveal?"reveal":"reject"});
   if(reveal){
     const values=independent(reviewed.core,draft.request.pair);
     const result=FourthReview.finish(receipt,reviewed.core,values);
     render(reviewed.core);
     text("reviewText",result.text+" "+reviewed.answer);
     text("route","Reviewed · "+result.result);
   }else{
     text("reviewText",reviewed.answer);text("route","Draft rejected");
     $("plots").lastElementChild.replaceChildren();
     add($("plots").lastElementChild,"p","Rejected · no reveal");
   }
   text("proof",reveal?"Self-confirmed in this browser. Fourth map checked.":"Draft rejected. Run a new question to continue.");
 }catch(e){text("reviewText",e.message+" Run again to begin a new review.");}
 finally{$("decision").hidden=true;$("controls").disabled=false;$("confirm").disabled=false;running=false;draft=null;}
}
async function loadScore(){
 const [r,old]=await Promise.all(["v18-results.json","v17-metrics.json"].map(async name=>{
   const resp=await fetch(name);
   if(!resp.ok)throw Error("Scores unavailable");
   return resp.json();
 }));
 for(const [label,x,n] of [["Fresh tasks",r.correct,r.n],["Valid tasks",r.valid,r.valid_n],["Scope & case checks",r.blocked,r.blocked_n],["V14 baseline",r.base,r.n]]){
   const tile=add($("numbers"),"div","","stat");add(tile,"small",label);
   add(tile,"strong",(100*x/n).toFixed(1)+"%");add(tile,"span",x+" of "+n+" tasks");
 }
 text("compare","On the same new panel, V18 corrected "+r.fixed+" V14 errors and lost "+r.losses+" previously correct answer. One repeated prompt was excluded. Including it gives "+r.raw_hits+"/"+r.input+". The 95% Wilson interval for unique requests is "+r.interval.join("–")+"% if prompts are treated as independent.");
 text("metricsNote","Five valid requests failed. Four were declined and one could not be bound to a cell pair. On the earlier panel, V17.1 and V18 both scored "+old.correct+"/"+old.n+" ("+(100*old.correct/old.n).toFixed(1)+"%). The separate PubMedQA reader scored 412/500 (82.4%).");
 const ns="http://www.w3.org/2000/svg";
 for(const [label,name,unit,scale] of [["First request per case","cold","ms",1],["Same maps, new question","repeat","ms",1],["Total elapsed time","wallMs","s",1000],["Total CPU time","cpuMs","s",1000]]){
   const v=r.work.map(a=>a[name]/scale);
   const tile=add($("speed"),"article",""),h=add(tile,"h3",label);
   add(h,"strong",name==="cpuMs"?((1-v[1]/v[0])*100).toFixed(1)+"% less":(v[0]/v[1]).toFixed(2)+"× faster");
   for(const [i,x] of v.entries()){
     const line=add(tile,"div","","speedline");
     add(line,"small",i?"V18":"V17.1");
     const svg=document.createElementNS(ns,"svg"),bar=document.createElementNS(ns,"rect");
     svg.setAttribute("aria-hidden","true");
     bar.setAttribute("width",(x/Math.max(...v)*100)+"%");
     bar.setAttribute("height","10");bar.setAttribute("fill",i?"#56e3d1":"#ff9873");
     svg.append(bar);line.append(svg);
     add(line,"small",x.toFixed(2)+" "+unit);
   }
 }
 const g=r.geometry;
 text("coverage",g.real_cells.toLocaleString("en-US")+" cells across "+g.real_maps+" maps and "+g.pairs+" cell pairs. All "+g.fields.toLocaleString("en-US")+" values matched within 0.000000001. The timing study used 72 first requests and 144 follow-ups per version. The first two charts show medians.");
}
async function init(){
 menu=await api.catalog();
 for(const p of menu.patients)$("patient").add(new Option(p.id,p.id));
 for(const p of menu.pairs)$("pair").add(new Option(p.label,p.id));
 select("P01","CD8_Tumor","1_A");
 $("patient").onchange=()=>{syncCores();reset();};
 $("pair").onchange=$("hidden").onchange=$("question").oninput=reset;
 $("controls").disabled=false;text("ready","On-device · Public study");
 $("compose").onsubmit=run;
 $("question").onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();$("compose").requestSubmit();}};
 document.querySelectorAll("[data-example]").forEach(b=>b.onclick=()=>{
   const [p,pair,core,q]=examples[Number(b.dataset.example)];select(p,pair,core);$("question").value=q;reset();$("question").focus();
 });
 document.querySelectorAll("[data-draft]").forEach(b=>b.onclick=()=>{
   $("question").value=[examples[0][3],"Count observed and expected links in the selected cores.",examples[2][3]][Number(b.dataset.draft)];
   reset();$("question").focus();
 });
 $("confirm").onchange=()=>$("reveal").disabled=!$("confirm").checked;
 $("reveal").onclick=()=>decide(true);$("reject").onclick=()=>decide(false);
 loadScore().catch(()=>text("compare","Unable to load the archived evaluation."));
}
init().catch(e=>{text("ready","Study unavailable");text("reply",e.message);});
})();
