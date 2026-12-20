/* An optional, constrained tool selector. Only fetch static weights and runtime.
   No question, answer, patient selection or review note leaves the tab via the LM. */
const weights = "https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/resolve/09816acd5d99df7be770d85ea30822623dab342c/SmolLM2-135M-Instruct-Q4_0.gguf";
const digest = "bcc3af2849ad6095af57e9b5cd43775256efdc66e306acb529172f92d0c04b03";
const size = 91893088;
let loading;
async function fetchWeights(progress) {
  const cache = await globalThis.caches?.open("fourth-core-model-v1").catch(()=>null);
  const hit = await cache?.match(weights);
  let blob;
  if (hit) {
    progress("Checking local SmolLM2 weights…");
    blob = await hit.blob();
  } else {
    progress("Downloading SmolLM2 · 92 MB · keep this tab open…");
    const r = await fetch(weights,{credentials:"omit", referrerPolicy:"no-referrer", signal:AbortSignal.timeout(145000)});
    if (!r.ok) throw Error("Model host returned " + r.status);
    const reader = r.body.getReader();
    const parts = [];
    let total=0, last=0;
    for (;;) {
      const {value,done} = await reader.read();
      if (done) break;
      total+=value.length;
      if (total>size) {await reader.cancel();throw Error("Unexpected size");}
      parts.push(value);
      if(total-last>1e6) {progress("SmolLM2 · "+Math.floor(total/1e6)+" of 92 MB");last=total;}
    }
    blob = new Blob(parts);
  }
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await blob.arrayBuffer())),n=>n.toString(16).padStart(2,"0")).join("");
  if(blob.size!==size || hash!==digest) {
    await cache?.delete(weights);
    throw Error("Model integrity check failed");
  }
  if (!hit && cache) await cache.put(weights,new Response(blob)).catch(()=>{});
  return blob;
}
async function init(progress) {
  const {Wllama}=await import("./vendor/wllama.mjs");
  const file=await fetchWeights(progress);
  progress("Starting SmolLM2 on this device…");
  const lm=new Wllama({"single-thread/wllama.wasm":new URL("./vendor/wllama.wasm",import.meta.url).href},{suppressNativeLog:true});
  await lm.loadModel([file],{seed:17,n_ctx:768,n_batch:128,n_threads:1});
  return lm;
}
export async function select(question,evidence,options,progress) {
  if (!loading) loading=init(progress).catch(e=>{loading=null;throw e;});
  const lm=await loading;
  progress("SmolLM2 is selecting a second evidence check…");
  const letters=["A","B","C"];
  const clean=t=>t.replace(/[<>|]/g," ").slice(0,148);
  const prompt="<|im_start|>system\nSelect the most useful follow-up analysis. Answer only A, B or C.<|im_end|>\n<|im_start|>user\nQuestion: "+clean(question)+"\nEvidence: "+clean(evidence)+"\n"+options.map((o,i)=>letters[i]+". "+o[1]).join("\n")+"\nWhich tool should I use next?<|im_end|>\n<|im_start|>assistant\n";
  const start=performance.now();
  const result=await lm.createCompletion(prompt,{nPredict:2, sampling:{temp:0.01,top_k:1,grammar:'root ::= "A" | "B" | "C"'},useCache:false});
  const index=letters.indexOf(result.trim());
  if(index<0) throw Error("No valid tool was selected");
  return {key:options[index][0],label:options[index][1],choice:letters[index],options,sha256:digest,ms:Math.round(performance.now()-start)};
}
