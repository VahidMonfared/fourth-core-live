// Standalone local workspace. No calls into the main application or network.
(() => {
"use strict";
const LIMIT={text:2*1024*1024,image:6*1024*1024,pixels:4000000,side:4096,
  rows:50000,cols:100,fields:250000,field:65536,lines:20000,cells:5000,types:64};
const kindOf={csv:"table",tsv:"table",txt:"text",md:"text",png:"image",jpg:"image",jpeg:"image"};
const num=(x,places=3)=>x===null?"—":(x!==0&&(Math.abs(x)<10**(-places)||Math.abs(x)>=1e8))?
  x.toExponential(3):x.toLocaleString("en-US",{maximumFractionDigits:places});
const signed=x=>(x>0?"+":"")+num(x);
const pct=(n,total)=>num(100*n/total,1)+"%";
const check=(ok,message)=>{if(!ok)throw new InputError(message);};
class InputError extends Error {}
const ascii=s=>s.normalize("NFKC").replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)&15))
  .replaceAll("٫",".").replaceAll("−","-").replace(/[يى]/g,"ی").replaceAll("ك","ک").toLowerCase();
const key=s=>ascii(s).trim().replace(/[ _-]/g,"");
const missing=s=>/^(?:na|n\/a|null|nan)?$/i.test(s);
function numeric(s) {
  if(!s) return null;
  const t=ascii(s);
  if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/.test(t)) return null;
  const n=Number(t);
  return Number.isFinite(n)&&Math.abs(n)<=1e100 && (n===0?!/[1-9]/.test(t.split("e")[0]):Math.abs(n)>=1e-100)?n:null;
}
function info(name,size) {
  const ext=/\.([a-z]+)$/i.exec(name)?.[1].toLowerCase();
  check(Object.hasOwn(kindOf,ext),"Choose one CSV, TSV, TXT, MD, PNG or JPEG file.");
  const kind=kindOf[ext];
  check(size>0,"This file is empty.");
  check(size<=LIMIT[kind==="image"?"image":"text"],kind==="image"?"Images must be 6 MiB or smaller.":"Tables and notes must be 2 MiB or smaller.");
  return {ext,kind};
}
function decode(bytes) {
  check(bytes.byteLength<=LIMIT.text,"Tables and notes must be 2 MiB or smaller.");
  let s;
  try {s=new TextDecoder("utf-8",{fatal:true}).decode(bytes);}
  catch {throw new InputError("Save text as UTF-8 and try again.");}
  check(!/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/.test(s),
    "This file contains binary data or unsupported control characters.");
  check(s.trim(),"This file has no readable content.");
  return s.replace(/\r\n?/g,"\n");
}
function delimiter(s) {
  const counts={",":0,"\t":0,";":0};
  let quoted=false;
  for(const ch of s.trimStart()){
    if(ch==='"') quoted=!quoted;
    else if(!quoted && ch==="\n") break;
    else if(!quoted && Object.hasOwn(counts,ch)) counts[ch]++;
  }
  return Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
}
function csv(input,ext="csv"){
  const s=input.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n");
  const sep=ext==="tsv"?"\t":delimiter(s);
  let value="",row=[],quoted=false,after=false,count=0,line=1,start=1,headers=null;
  const records=[],lines=[];
  function field(){
    check(++count<=LIMIT.fields && row.length<LIMIT.cols,"Use at most 100 columns and 250,000 fields.");
    row.push(value.trim());value="";after=false;
  }
  function record(){
    if(!row.length&&!value.trim()&&!after)return;
    field();
    if(!headers){
      headers=row;
      check(headers.every(x=>x && x.length<=96&&!/[\n\t]/.test(x)),"Headers must be nonempty, single-line names up to 96 characters.");
      check(new Set(headers.map(key)).size===headers.length,"Use distinct column names.");
      const sensitive=/^(?:name|fullname|patientname|firstname|lastname|givenname|surname|patientid|patientidentifier|mrn|medicalrecordnumber|email|phone|address|ssn|dob|birthdate|dateofbirth|نام|نامخانوادگی|کدملی|تلفن)$/;
      check(!headers.some(x=>sensitive.test(key(x))),"Remove identifying columns before opening a file. Use public, de-identified data only.");
    } else {
      check(row.length===headers.length,"Inconsistent field count at line "+start+". Check quotes and separators.");
      check(records.length<LIMIT.rows,"Use at most 50,000 data rows.");
      lines.push(start);records.push(row);
    }
    row=[];
  }
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(quoted){
      if(c==='"'){
        if(s[i+1]==='"'){value+='"';i++;}
        else {quoted=false;after=true;}
      } else {value+=c;if(c==="\n")line++;}
    } else if(c===sep) field();
    else if(c==="\n"){record();start=++line;value="";}
    else if(after){check(c===" "||c==="\t","Unexpected character after a quote at line "+line+".");}
    else if(c==='"'){check(!value,"Unexpected quote at line "+line+".");quoted=true;}
    else value+=c;
    check(value.length<=LIMIT.field,"Individual fields must be no longer than 65,536 characters.");
  }
  check(!quoted,"A quoted field is missing its closing quote.");
  record();
  check(headers && records.length,"Include a header and at least one row.");
  return {headers,records,lines};
}

function extent(v){
  let min=Infinity,max=-Infinity;
  for(const x of v){if(x<min)min=x;if(x>max)max=x;}
  return [min,max];
}
function stats(v){
  const sorted=v.filter(x=>x!==null).sort((a,b)=>a-b);
  const n=sorted.length;
  if(!n)return null;
  let mean=0,sum2=0,count=0;
  for(const x of sorted){
    const delta=x-mean;
    mean+=delta/++count;sum2+=delta*(x-mean);
  }
  return {n,missing:v.length-n,mean,sd:n>1?Math.sqrt(Math.max(0,sum2)/(n-1)):null,
    min:sorted[0],max:sorted[n-1],median:(sorted[(n-1)>>1]+sorted[n>>1])/2};
}
function association(x,y){
  let n=0,mx=0,my=0,xx=0,yy=0,xy=0;
  for(let i=0;i<x.length;i++){
    if(x[i]===null||y[i]===null)continue;
    const dx=x[i]-mx,dy=y[i]-my;
    mx+=dx/++n;my+=dy/n;
    xx+=dx*(x[i]-mx);yy+=dy*(y[i]-my);xy+=dx*(y[i]-my);
  }
  const r=n>1&&xx>0&&yy>0?Math.max(-1,Math.min(1,xy/Math.sqrt(xx)/Math.sqrt(yy))):null;
  return {n,r,excluded:x.length-n};
}
function table(s,ext="csv"){
  const {headers,records,lines}=csv(s,ext);
  const names=headers.map(key);
  const lookup=(...aliases)=>names.findIndex(x=>aliases.includes(x));
  const ix=lookup("x","xcentroid","centroidx","xcoordinate","xposition","xpos","xcoord");
  const iy=lookup("y","ycentroid","centroidy","ycoordinate","yposition","ypos","ycoord");
  const it=lookup("type","celltype","phenotype","celllabel","نوع","نوعسلول");
  if(Math.min(ix,iy,it)>=0) {
    check(records.length>=2&&records.length<=LIMIT.cells,"Spatial analysis needs 2–5,000 cells from one field.");
    const groups=names.map((k,i)=>["region","field","core","regionid","fieldid","coreid","sample","sampleid","imageid","roi"].includes(k)?i:-1).filter(i=>i>=0);
    check(groups.every(i=>records.every(r=>r[i]===records[0][i])),"Split distinct fields into separate files before calculating neighbors.");
    const types=[],counts=[],labels=new Map(),seen=new Set();
    const cells=records.map((r,i)=>{
      const x=numeric(r[ix]),y=numeric(r[iy]),t=r[it];
      check(x!==null&&y!==null&&Math.abs(x)<=1e9&&Math.abs(y)<=1e9,"Invalid x or y at line "+lines[i]+". Use finite coordinates between −10⁹ and 10⁹.");
      check(!missing(t)&&t.length<=64&&!/[\n\t]/.test(t),"Invalid cell type at line "+lines[i]+". Use a short, nonempty label.");
      if(!labels.has(t)){labels.set(t,types.length);types.push(t);counts.push(0);}
      counts[labels.get(t)]++;
      seen.add(x+","+y);
      return [x,y,labels.get(t)];
    });
    check(types.length<=LIMIT.types,"Reduce the number of cell types to 64 or fewer.");
    return spatial(cells,types,counts,cells.length-seen.size);
  }
  const columns=[];
  for(let c=0;c<headers.length;c++){
    const values=[];let valid=true;
    for(const row of records) {
      if(missing(row[c])){values.push(null);continue;}
      const n=numeric(row[c]);
      if(n===null){valid=false;break;}
      values.push(n);
    }
    if(valid){
      const summary=stats(values);
      if(summary)columns.push({name:headers[c],values,...summary});
    }
  }
  check(columns.length,"No numeric column found. Use a header, decimal points and consistent separators.");
  return {kind:"table",columns,n:records.length,width:headers.length};
}

// Exact 2D nearest neighbors. Equal-distance candidates retain CSV row order.
function neighbors(cells,k){
  function build(ids,axis){
    if(!ids.length)return null;
    ids.sort((i,j)=>cells[i][axis]-cells[j][axis]||i-j);
    const m=ids.length>>1;
    return {i:ids[m],axis,l:build(ids.slice(0,m),1-axis),r:build(ids.slice(m+1),1-axis)};
  }
  const root=build(cells.map((_,i)=>i),0);
  return cells.map((p,self)=>{
    const ids=[],d2=[];
    function visit(node){
      if(!node)return;
      const {i,axis,l,r}=node,c=cells[i],gap=p[axis]-c[axis];
      visit(gap<0?l:r);
      if(i!==self){
        const d=(p[0]-c[0])**2+(p[1]-c[1])**2;
        let j=ids.length;
        while(j>0&&(d<d2[j-1]||(d===d2[j-1]&&i<ids[j-1])))j--;
        if(j<k){
          d2.splice(j,0,d);ids.splice(j,0,i);
          if(ids.length>k){d2.pop();ids.pop();}
        }
      }
      if(ids.length<k||gap*gap<=d2[k-1])visit(gap<0?r:l);
    }
    visit(root);
    return ids;
  });
}
function spatial(cells,types,counts,duplicates) {
  const n=cells.length,t=types.length;
  const ks=[...new Set([5,10,20].map(x=>Math.min(n-1,x)))];
  const edges=neighbors(cells,ks.at(-1));
  const xs=extent(cells.map(c=>c[0])),ys=extent(cells.map(c=>c[1]));
  const discrete=cells.every(c=>Number.isInteger(c[0])&&Number.isInteger(c[1]));
  const tile=(v,[lo,hi])=>hi===lo?0:Math.min(3,Math.floor(4*(v-lo)/(hi-lo+(discrete?1:0))));
  const group=cells.map(([x,y])=>4*tile(x,xs)+tile(y,ys));
  const totals=Array(16).fill(0),byType=Array.from({length:16},()=>Array(t).fill(0));
  cells.forEach((p,i)=>{totals[group[i]]++;byType[group[i]][p[2]]++;});
  const levels=ks.map(k=>{
    const links=new Uint32Array(256),obs=new Uint32Array(t*t);
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const q=edges[i][j],a=cells[i][2],b=cells[q][2];
      obs[Math.min(a,b)*t+Math.max(a,b)]++;
      links[group[i]*16+group[q]]++;
    }
    const weights=[];
    for(let idx=0;idx<256;idx++)if(links[idx]){
      const i=idx>>4,j=idx%16;
      weights.push([i,j,links[idx]/(totals[i]*(totals[j]-(i===j?1:0)))]);
    }
    return {k,weights,obs};
  });
  return {kind:"cells",n,cells,types,counts,duplicates,ks,edges,xs,ys,discrete,levels,byType};
}
function pair(d,a,b,k){
  const r=d.levels.find(z=>z.k===k);
  const O=r.obs[Math.min(a,b)*d.types.length+Math.max(a,b)];
  const E=k*d.counts[a]*(d.counts[b]-(a===b?1:0))*(a===b?1:2)/(d.n-1);
  let grid=0;
  for(const [i,j,w] of r.weights){
    const x=d.byType[i],y=d.byType[j];
    grid+=w*(a===b?x[a]*(y[b]-(i===j?1:0)):x[a]*y[b]+x[b]*y[a]);
  }
  const log=e=>Math.log2((O+.5)/(e+.5));
  return {k,O,E,grid,score:log(E),local:log(grid)};
}
// Move the grid without moving cells, reconnecting neighbors or resampling labels.
// Adding a positive phase moves the boundaries toward smaller coordinates.
const phases=[0,.25,.5,.75];
const direction=difference=>Math.abs(difference)<=1e-8?0:Math.sign(difference);
function phaseBin(v,[lo,hi],discrete,offset) {
  if(hi===lo)return 0;
  // Keep the upper endpoint of continuous coordinates in the original last bin.
  const index=Math.floor(4*(v-lo)/(hi-lo+(discrete?1:0))+offset);
  return Math.min(offset===0?3:4,index);
}
function shiftedExpected(d,a,b,k,x,y) {
  // Each axis has at most five occupied bins after clipping the two edge tiles.
  const bin=new Uint8Array(d.n),n=new Uint32Array(25);
  const na=new Uint32Array(25),nb=new Uint32Array(25),links=new Uint32Array(625);
  for(let i=0;i<d.n;i++){
    const p=d.cells[i];
    const t=5*phaseBin(p[0],d.xs,d.discrete,x)+phaseBin(p[1],d.ys,d.discrete,y);
    bin[i]=t;n[t]++;
    if(p[2]===a)na[t]++;
    if(p[2]===b)nb[t]++;
  }
  for(let i=0;i<d.n;i++){
    const row=d.edges[i],start=25*bin[i];
    for(let j=0;j<k;j++)links[start+bin[row[j]]]++;
  }
  let expected=0;
  for(let i=0;i<25;i++)for(let j=0;j<25;j++){
    const edges=links[25*i+j];
    if(!edges)continue;
    const self=i===j?1:0;
    const matches=a===b?na[i]*(na[j]-self):na[i]*nb[j]+nb[i]*na[j];
    expected+=edges/(n[i]*(n[j]-self))*matches;
  }
  return expected;
}
function sensitivity(d,a,b,k){
  const base=pair(d,a,b,k),global=direction(base.O-base.E),anchor=direction(base.O-base.grid);
  const rows=[];
  let opposed=0,changed=0,weak=0,ties=0;
  for(const y of phases)for(const x of phases){
    const expected=shiftedExpected(d,a,b,k,x,y);
    const score=Math.log2((base.O+.5)/(expected+.5));
    const sign=direction(base.O-expected);
    if(expected<5)weak++;
    if(!sign)ties++;
    if(sign*global<0)opposed++;
    if(sign*anchor<0)changed++;
    rows.push({x,y,expected,score,sign});
  }
  const [min,max]=extent(rows.map(x=>x.score));
  return {base,global,anchor,rows,min,max,opposed,changed,weak,ties,eligible:base.E>=5&&!weak};
}
function rankPairs(d,k){
  const eligible=[];
  for(let i=0;i<d.types.length;i++)for(let j=i;j<d.types.length;j++){
    const r=pair(d,i,j,k);
    if(r.E>=5)eligible.push({...r,a:d.types[i],b:d.types[j]});
  }
  return eligible.sort((x,y)=>Math.abs(y.score)-Math.abs(x.score)).slice(0,5);
}

const stop=new Set(("a an and or of as from that in into to this the what are which can could will might how does do i we you "+
  "when give find show list tell where please search about mentions mention lines line my me by is it on for with there was were "+
  "در این آن چه کجا برای از به را که با چند است درباره و لطفا متن می آیا یک نشان بده کنید بگو درباره فایل").split(" "));
function tokens(s){
  return ascii(s).replace(/[\u064B-\u065F]/g,"").replace(/\u200cها(ی)?/g,"")
    .match(/[\p{L}\p{N}]+/gu)?.filter(w=>!stop.has(w)&&w.length<=80)||[];
}
function note(s){
  const lines=s.split("\n");
  if(lines.at(-1)==="")lines.pop();
  check(lines.length&&lines.length<=LIMIT.lines,"Use a note with 1–20,000 lines.");
  check(lines.every(l=>l.length<=LIMIT.field),"Wrap very long lines at 65,536 characters or less.");
  return {kind:"text",n:lines.length,lines};
}
function excerpts(d,q){
  const words=[...new Set(tokens(q))].slice(0,12);
  if(!words.length)return [];
  const hits=[],frequency=words.map(()=>0);
  let total=0;
  for(let i=0;i<d.lines.length;i++){
    const tokensHere=tokens(d.lines[i]);
    total+=tokensHere.length;
    const counts=words.map((term,j)=>{
      let f=0;
      for(const t of tokensHere)if(t===term)f++;
      if(f)frequency[j]++;
      return f;
    });
    if(counts.some(Boolean))hits.push({line:i+1,length:tokensHere.length,counts});
  }
  for(const h of hits){
    h.score=h.counts.reduce((score,f,j)=>{
      const idf=Math.log(1+(d.n-frequency[j]+.5)/(frequency[j]+.5));
      return score+idf*f*2.2/(f+1.2*(.25+.75*h.length*d.n/total));
    },0);
    h.found=words.filter((_,i)=>h.counts[i]);
  }
  return hits.sort((a,b)=>b.score-a.score||a.line-b.line).slice(0,3).map(h=>{
    const original=d.lines[h.line-1],firstHit=ascii(original).indexOf(h.found[0]);
    const offset=Math.max(0,Math.min(original.length-280,firstHit-75));
    const quote=(offset?"…":"")+original.slice(offset,offset+280)+(offset+280<original.length?"…":"");
    return {line:h.line,quote,found:h.found.length,terms:words.length};
  });
}

// Refuse oversized raster headers before invoking the browser's image decoder.
function dimensions(bytes,ext){
  const b=bytes,view=new DataView(b.buffer,b.byteOffset,b.byteLength);
  const bad="Use a valid static PNG or JPEG matching its extension.";
  check(b.length>=24&&b.length<=LIMIT.image,bad);
  let width=0,height=0;
  if(ext==="png"){
    check([137,80,78,71,13,10,26,10].every((x,i)=>b[i]===x) &&
      view.getUint32(8)===13 && view.getUint32(12)===0x49484452,bad);
    width=view.getUint32(16);height=view.getUint32(20);
    for(let i=8;i+12<=b.length;){
      const size=view.getUint32(i),code=view.getUint32(i+4);
      check(i+size+12<=b.length && (code!==0x49484452 || i===8),bad);
      check(code!==0x6163544c,"Animated PNG files are unsupported. Choose a still image.");
      i+=size+12;
      if(code===0x49454e44)break;
    }
  } else {
    check((ext==="jpg"||ext==="jpeg") && b[0]===255 && b[1]===216,bad);
    let i=2;
    while(i+4<=b.length){
      check(b[i]===255,bad);
      while(b[i]===255)i++;
      const tag=b[i++];
      if(tag===0xda||tag===0xd9)break;
      check(i+2<=b.length,bad);
      const len=view.getUint16(i);
      check(len>=2 && i+len<=b.length,bad);
      if([0xc0,0xc1,0xc2].includes(tag)){
        check(len>=8&&!width,bad);
        height=view.getUint16(i+3);width=view.getUint16(i+5);
      }
      i+=len;
    }
  }
  check(width>0&&height>0,bad);
  check(width<=LIMIT.side&&height<=LIMIT.side&&width*height<=LIMIT.pixels,
    "Reduce the image to 4,096 pixels per side or less and at most four million pixels.");
  return {width,height};
}
function pixelStats(pixels,width,height){
  check(width*height*4===pixels.length,"Incomplete pixel data.");
  let visible=0,sum=0,sq=0;
  const hist=new Uint32Array(256),rgb=[0,0,0];
  for(let i=0;i<pixels.length;i+=4){
    if(!pixels[i+3])continue;
    visible++;
    for(let j=0;j<3;j++)rgb[j]+=pixels[i+j];
    const l=Math.round((299*pixels[i]+587*pixels[i+1]+114*pixels[i+2])/1000);
    sum+=l;sq+=l*l;hist[l]++;
  }
  check(visible,"This image is fully transparent.");
  const mean=sum/visible;
  const sd=Math.sqrt(Math.max(0,sq/visible-mean*mean));
  return {kind:"image",n:width*height,width,height,visible,hist,mean,sd,rgb:rgb.map(v=>v/visible)};
}
async function raster(bytes,ext,doc){
  const header=dimensions(bytes,ext);
  check(typeof createImageBitmap==="function","Use a browser with local image decoding.");
  let bitmap;
  try {
    bitmap=await createImageBitmap(new Blob([bytes],{type:ext==="png"?"image/png":"image/jpeg"}));
    const {width,height}=bitmap;
    check((width===header.width&&height===header.height)||(width===header.height&&height===header.width),
      "Decoded dimensions do not match the file header.");
    const canvas=doc.createElement("canvas");
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    ctx.drawImage(bitmap,0,0);
    return {...pixelStats(ctx.getImageData(0,0,width,height).data,width,height),canvas};
  } finally {bitmap?.close();}
}

// All example bytes derive from the project's public field 1_A or its methods.
// Schürch et al., Mendeley Data v1, doi:10.17632/mpjzbtfgfr.1 (CC BY 4.0).
// Sorted in source order after removing debris and mapping the published labels.
const labels=["B","CD4","CD8","Mac","Tumor","Stroma","Other"];
const packed="Am4CTQNWAzoDXgIhAxYCNAbOAUkINgEPCz4B7w3+AWMOfgFPDs4A5Q9mBOEPvgUlEEYEUxFmBIARZgT2FM4FcxXOAPUVNgWWFaYFbRZmAjYW"+
  "FgUpG/4Dmh1OBV4gLgV3IlYFGiKGBNAjngEKIx4C4SOGBZkj5gUlJT4EISXuAbwmhgDzJjYDiya2BG0o/gSTKPYFlSv+AH4sZgTfLX4AXC1+"+
  "AHwtvgQCLkYA2y4eAt8uvgBYL6YB7DAWALEwbgD/MJ4B8TEWAQExJgFbMT4A4jHuAkoyBgM5MdYE1TKOAjoy9gHrMz4COzN2AaIzfgG7M/4C"+
  "PzOuBGA0RgFANI4A3jSWAPo0jgGoNTYCRjSWBC81TgJdNJYEXzYmAWA2hgG/NoYCNjZ2AyM25gFONx4ChDg+A045BgH9Oa4CkTmGAoEC5gJY"+
  "BY4C4AauAksL5gOhDkYCJQ6WBSgQxgDIEP4A0xBGBUwSpgAQEfYEgRKGAhATFgA+El4FSxJmBVwStgUqFI4AjxS2AAAT5gWLFa4B/RdeAEQX"+
  "/gCCGE4A+BmuAGwa7gBZGw4BNBuWAKwbvgDPHAYDkBwuAlYddgKZHcYB+R0WBIgdpgSAHc4CpyMGARUjlgM6JHYDAiVuBVsnDgAmJxYAMyb2"+
  "Ab4nXgFtKA4BgCguAZ0obgL9KC4DlCiWArkprgHqKXYCASoGALAprgSRKi4CFCpeASEqngGLKt4AiSrmAU0rPgD3K6YASiqOBMQrngHhK64B"+
  "TCwGAEsrngNvLBYAYSwmAeIrvgVWLKYBGCyWAj0tJgEeLR4BvyyuAr4tNgJXLZYCMi32BA0upgIQLpYDMi62AeEu1gKALzYCOS+OAiUv/gJK"+
  "MMYCVjDWAsgxngElMV4E4zG2Asox5gTHMd4CKjK+ANcyxgLuMq4EpDL+BGoy9gS1MvYExDRWBFA1JgMZNO4EQzUmBCY1ngRDNb4Ebzq2A4A7"+
  "FgI6OuYDbgNRAxMDYQMvBVkCmgVpAywMuQIiDykBPQ7xAsMR4QOME6EEZROhBVAVGQE0FjkFThthAUcdiQLdH+EC0SAJAvwg4QLHIHkEtiFJ"+
  "A/EhIQPjIrkCwSNhBUUkIQRfJQEAFSW5AgMncQUuKHEDEykRAbkoqQQ/KbkAZCmZBT8rGQDYK7kBjixpACstYQAALVkChi4JAJYuGQEiLwEC"+
  "1C8hARIvYQDkL1kBeC/pAGMwGQEpMEkAyy+pAYAviQUDMKEBUjDRAJExcQB5MeEAzTIJAYUyUQCBMiEBljIJAnMyeQBPMoEAnTJpAggymQCA"+
  "MwkBfjMhANYzGQDJM1kAtzNpAKUzUQIVMzEDIDQJAMI0EQEhNCECfTQ5AdE0UQK9NFEDPDS5AXo00QG/NKkCTDSpAl81AQGmNUkDwjV5APQ1"+
  "cQGbNZECAzXxAkE2CQIjNckDLTYZAlw2YQHbNoEDajbJAho2yQLANnkC6DapAt02oQL7NtkCZDcBAk43AQKcNykBazdhAgg3mQJnN7EB3Dd5"+
  "AZg3yQFZN+ECBTf5AaQ3yQHpN9kCkjghAk44CQI9ODkBxjhJAVA4gQLPOLkCvTiRAgY42QHOOMECijjpAX048QGTOLEDlDhxAt05IQJhOPED"+
  "8jlpAjY5CQKWOYECWjmJA8c5cQLEOdkCJjoRAhE6OQKkOiECRDqJAgQ6QQNjOqkDBTsxAuc7kQLPAyQCQwQEA1IF/ARJBswDfAZ0BA4HRADr"+
  "CEwErgmsAjsKzATSDQwCqA1EAlENdAKTE+QEMhQUBDoUvAD0FWQE+BeEAR8Y9APGGnQEDRwEAc4dTAJqIowC3yKkBBUkRAQqJlwEoScMBVom"+
  "9AToKFQDsSisAsYpbACIKTwB6yrEBVcr1APFK+wDnC1sAIwu5AGTMLwAXTDkAD0yBAEzM8wCJjTkARo0fAKYNNwCeTWcARE1fAKGN9QDkDlM"+
  "AiE6vANXA6UCNgUFAeEFlQFZBb0EFwadAj4GzQQKBzUA9AilAgkJXQFUCfUBSgpVAZoKJQRNCxUAlQslAKkK5QFgCn0ETwstBPkLzQGlDTUB"+
  "PwylA8ENZQBHDQ0EBg4FAG0NhQRFDZ0EhQ6tAD0NhQR5Dd0ErA7VAFAObQSMDx0DGw8FBSgQHQByEBUBFhBVAAcP5QGFELUBMBAlA9oRhQAn"+
  "EY0DYxF9A6cSbQEpElUDHRI9BRsTfQCgE0UCNRNlBTEThQSyFA0C0BQ1AwwUJQLDFG0C2RSdA24U7QBsFP0AdRVFABcVBQMNFS0DFxVtAfIV"+
  "bQIPFQ0E8RZVAB0WTQGpFo0BTRbNAHcXLQC4Fr0DDRa9AxUXXQInGD0CNRklAyoZPQORGQ0DiRkdA+YaLQNPGi0EAxqtARYblQKWHCUAEhwl"+
  "AEEb/QGvG/UDdRxdBLgdRQF0HL0Dlx11AGEdDQI7HJ0FNR09AP8dHQKgHaUAdRztBHwdPQPnHdUBrh3lAbYeXQUDHw0B3h99AOAfNQKFHuUE"+
  "dh91BOof1QOZICUDrR/tBSgftQT6INUCYSFdBDMhxQN3IgUCsyHdA38h1QV5Iw0DzyNFBHkjJQNHI20ELyUdAOElNQJ0JR0FCST9A8olVQKd"+
  "Jj0ALyY1AYcmDQRqJkUCPiXlBOUmjQSQJkUFGSZ9BKomzQM7JsUEKydlAwcnbQPlKDUDoigVBNYovQQBKTUDqCnlAVkp5QUGKkUDgirNBWAr"+
  "zQR5LR0EIiy9BHAtNQS2LbUFWC71AcEvdQB/L1UCDS9NBVEwdQGGML0BoTD9AtcxbQNTMiUCkjF1BF4ytQLfMtUBvTMFAmEzNQR2M3UDiDO1"+
  "A6YzTQN0M30DXzQlAvQz5QSmNL0CNjR1A7E1FQHqNQUBWzXdAYI2HQKBNk0BUzYlBHg2zQDeNw0DXzelAlY4bQF1OLUB5jjtAU45XQIPBFsD"+
  "SAQ7ArUEkwM7BTMDFwWTAk8FswF1BesB4AXbBC8GUwMnBksDRAeTAWUHgwJmB/MCKwhrAcQIUwGXCLMBsAjbAQ0JewGZCNsCbwkDBKkJ8wF0"+
  "CiMCAQqTAfQKuwSPCxsE5AujAekLuwIeDAsCmgybAooMowDsDJMD4gzLA+4NkwLVDqsDFA8LAVcPgwLnD8MCiRArBRARCwAuEOsCsxC7AaER"+
  "OwCFEXsAABELA6MRIwPKEdMAtBHTAXISEwH6EhMCAhIbAh4R8wKyErsAzBMDANETAwDwEysBjRLzAi4TUwL0E2sCAROLAacTSwSTFBMDBBQ7"+
  "A2UT2wR8FKMAERSjAe8VEwDUFasAMxXTAEcUowShFYsDYhZDAHIWWwCLFksB5xZrAdIWUwKUFpMFCBb7A+0XiwFPF6sBWBijAQsYowErGPMB"+
  "QxkTAEEYswHtGKsDTBkTAOIYQwRxGhMB8xoDBLgaYwLvGysEiRt7AggbgwOqG9sA3BxrAckcWwJtHBsD0RxDAwgb2wSTHLMBfRv7A8kdWwDZ"+
  "HQMCeh17Adwd+wCLHOsFix07BX8d8wJLHlMAlx6rA40ekwLWH3MA7h+rALwfOwRGH9MCah+7AoQf8wMvIFMBuyBrBV0hCwVTIXMCAyGLAdgh"+
  "OwTdIasDICJLAq8iwwD9IrME5CJrBTwjMwQ4JBMBTCPbAg8jIwVvJEMA2SRzAJwk2wEqJLMEXSR7A4Ik4wO5JVsAnSTbA4okuwNRJLsDYCSr"+
  "BAElIwMpJXsC6iWLBGkmCwIfJZsDVSZLAM0mSwGWJkMEeSZLBIcm4wNvJ0sA8yejALonWwKxJzsC9ycTA/0nOwRrJ+MBtSfbBD4oEwMfKFMB"+
  "wihLAaooEwRIKEMEaSjzAdko0wUYKJMEnikrA1wqIwAcKUsETilzBIQpmwRuKhsDMSpTAzsquwNcKtMDSSpTBUQr2wD8K2sEniu7A7QrowTU"+
  "K7MD7ixTALArcwSPK+MFjSvrA/wriwVILJMBPixbApssmwD9LIsCiS0TA/wsiwTGLHMFaC1bAZMt4wDmLdMBiS1jBMEuOwGpLrsA1S5bBJov"+
  "QwBhLwMEui9rAx8v8wPrL+sETjD7BCoxKwJ6MTMEbjGDAlkycwFKMnMB3TKTBBczYwFxMvMCvjKjBCEzgwLGM4sEEzMDA2sz8wKjNAsC7DRj"+
  "BAU0OwPlNLsCyTRzA/g0EwPFNMsCmzRbBKQ0swQVNSsCuzVLAtU02wSfNbMDBTU7BKo1iwK9NgMCxzcjAyk3owMoOQsC0zlTA+c5iwMlOYsD"+
  "kznzAb86kwG7BAYCoAb+A28OdgMtFj4FhRdOBScXpgUoHTYChSN+Aesq1gKxLkYAPy5WADAv5gPVMxYBXjXWA2E2rgMPON4Dajm2AxE5pgL/"+
  "OcYDGwW2AcIFjgPGBc4DaQu+ACcN9gFsD84DJBBWAzYSNgUKEi4E/RMmBB8TPgJ/E/YE8RT+ADQVjgEhFuYB8xe+BL4Y5gKwGy4CZx6GArYg"+
  "jgVmIe4D2iH+BYYiVgUnIr4D8SNWAd4i9gS8Jk4CRycuBN4oTgVRKTYFYCvuBMA1FgNeC2IB2hSSAQgV+gIUGOoFBBr6AkMcCgEKGyIFdhwK"+
  "Aywb2gKxG9oFPx56AywgUgRmIXoBqyTiA20mAgITJvIBqypyAOgsmgCGLGoApS0iALQtOgFJLWIA0S3yAGotcgTfLgoBkS5SAY0uygDuLsIC"+
  "OC8aAEkvOgFkL2IBNy8iAhYv6gB8MKoA2S+qAywwwgFrMcoC9zICAsYySgFoMlIBFTKKAPAyggKrMnoCkzNqArEzogGRM8IBYjPiAU40MgGD"+
  "NDoBbjQSAlIzwgSONEoCGDUqAWo0+gGKNSICrTVCASQ1ggHaNcoCUjZiAm83CgH3NsIB5TbSAzE3OgMCN2oBiTeSAcw3egGiN4ICJDgKAtI4"+
  "ogIgOEoChDiyAWI4ogMCOOIBpziiAyU5GgFnOPIC8zhKA6k5agKxOXIBajmKAnQ6IgH2OfIDezq6AqwNDgCfEQYEli3mAFQu3gK1Mb4CCze2"+
  "Arc4tgJLOg4DuA8RAQEPmQECEVkAcxc5BNYpoQRYMWEFLDLBAS80aQEPNTEEiDY5AeU26QGVNykBOjdBAtI38QFwN9ECfDgpAfM4OQHTOBkC"+
  "uDiJAZQ40QO+OaEB/zlhAko5wQGwOjECxDpRAow66QJiOukC1TsxAo0R1gPJIM4CWS5mAKYS0AIhHHACiRzYAd8fKAQbH9gElSioAJMo2AE4"+
  "KugBeSsAATkr4ABVLBgA1yvIBKoseABaLOgBaS0gAE4tOAChLXgA3S1QAPctqABJLXABWC4YAF0twAFWLgABai5YAJUuUAETLjAA9S44ATMu"+
  "mADCLuAACi7AAQcvAAEzLwgBPy8QAYku8AFvL0AAwy84ASMvQAHaL5gBUC/YAE4v2ADtMCABSzAIAQUv8AIoMDABmi+oANAxEACoMPgCSjFo"+
  "AYoxaAHUMUgBqjGwAJ4xuAD1MVgCIzGQALgxoAI7MZACiDIIAIoyIAGtMpACnTKgAiAywAJ/MzABHDMIA9gzmAJtM8ABLTN4Ak0z4ACvM7gD"+
  "GTQIANc0MAGvM9ADNzQgAmU0QAHgNEAB+jSYAiQ0gAFaNIgCoDS4AuY0qAIINRACUzTIA0E1aAC7NTgCHDVYAjU1YAJpNggDQzX4Abs2MAIA"+
  "NnADUjb4AiY3GAMMNzACrzdQAuU3cALEN2gC9Df4AbI3yAIyN9ADFzgQAmk4aAG8OBADeThQAxg4kAJuONACNjkwAYA5SAHZOWAB6TnQAXs5"+
  "sANOOfgBmTpAAm06eAGjOsACTTrAAns6wAMwOsgDOTtIAkscMwNLJAsDNCSTA9stUwF4MmMENSLOASUi9gL5I54DFSc+ABE2ngDtJK4BHCVO"+
  "BWomngILK84B9yyGA/gs3gREMJYCIDD2Ajsy3gJGM3YCezS2Afc6ZgIpKPYAhzMWBNo0VgRI";
function exampleCells(){
  const raw=atob(packed),rows=["x,y,type"];
  for(let i=0;i<raw.length;i+=4){
    const x=raw.charCodeAt(i)*256+raw.charCodeAt(i+1);
    const y=raw.charCodeAt(i+2)*256+raw.charCodeAt(i+3);
    rows.push([x>>3,y,labels[x&7]].join(","));
  }
  return rows.join("\n");
}
function exampleTable(){
  const d=csv(exampleCells()).records;
  const rows=["label,count,mean_x,mean_y"];
  for(const type of labels){
    const cells=d.filter(x=>x[2]===type);
    const center=i=>cells.reduce((t,c)=>t+Number(c[i]),0)/cells.length;
    rows.push([type,cells.length,center(0),center(1)].join(","));
  }
  return rows.join("\n");
}
const exampleNote=[
  "# Fourth Core · Public analysis note",
  "Source: Schürch et al., Mendeley Data v1, doi:10.17632/mpjzbtfgfr.1.",
  "The public example uses field 1_A with 1,107 cells after debris removal.",
  "At k = 10, each cell links to its ten nearest neighbors. Ties follow input order.",
  "The global expectation shuffles the labels across the entire field without replacement.",
  "The local background preserves cell type counts in each tile of a 4 × 4 grid.",
  "The spatial score is log₂((observed + 0.5) / (expected + 0.5)).",
  "Proximity cannot establish that cells communicate.",
  "در این مثال، هر سلول به ده همسایه نزدیک خود وصل می‌شود.",
  "برای بررسی زمینه محلی، تعداد سلول‌ها از هر نوع در هر بخش از شبکه ۴ در ۴ حفظ می‌شود."
].join("\n");

const phrases={
  cells:[
    ["Count links","How many links are observed and expected?"],
    ["Local check","Compare the local background."],
    ["Rank pairs","Rank the strongest pairs."],
    ["Cell counts","Show cell counts."],
    ["زمینه محلی","زمینه محلی را با کل میدان مقایسه کن."],
  ],
  table:[
    ["Summary","Show summary statistics."],["Correlation","What is the correlation?"],
    ["Missing values","How many values are missing?"],["میانگین","میانگین ستون چقدر است؟"]
  ],
  image:[
    ["Dimensions","What are the dimensions?"],["Brightness","What is the brightness and contrast?"],
    ["RGB","Give mean RGB values."],["روشنایی","روشنایی تصویر چقدر است؟"]
  ],
  text:[["Line count","How many lines are there?"],["تعداد سطرها","تعداد سطرها چقدر است؟"]]
};
function named(s,names){
  const words=x=>" "+ascii(x).replace(/[^\p{L}\p{N}]+/gu," ").trim()+" ";
  const q=words(s);
  const seen=[];
  names.forEach((label,i)=>{
    const name=words(label);
    const at=q.indexOf(name);
    if(name.trim()&&at>=0)seen.push({i,at,end:at+name.length});
  });
  const hits=[];
  for(const hit of seen.sort((a,b)=>a.at-b.at||b.end-a.end)){
    if(hits.length&&hit.at<hits.at(-1).end-1)continue;
    hits.push(hit);
  }
  return hits.map(x=>x.i);
}
const restricted=/(?:\b(?:diagnos\w*|prescri\w*|prognos\w*|dose|dosing|treat\w*|therapy|survival|medication|identify|personal|reidentify|patient|malign\w*|benign|upload|transmit|send|execute|download|email|shell|script|classify|predict\w*|recommend\w*|reveal)\b|https?:|تشخیص|تجویز|دوز|درمان|دارو|شناسایی|بیمار|پیش[‌ ]?بینی|ارسال|بارگذاری|آپلود|دانلود|اجرا کن|هویت|بدخیم|خوش[‌ ]?خیم)/u;
function respond(d,selection,raw){
  const s=ascii(raw.slice(0,300)).trim();
  const fa=/[\u0600-\u06ff]/.test(s);
  const tr=(en,ir)=>fa?ir:en;
  let {a,b,k}=selection;
  const result=(title,body,extra=[],cites=[])=>({title,body,extra,cites,a,b,k,fa,refused:false});
  const refusal=reason=>({...result(tr("Outside this file check","خارج از محدوده بررسی"),reason),refused:true,
    a:selection.a,b:selection.b,k:selection.k});
  const unclear=()=>refusal(tr("Pick a suggestion below the question box or select a measurement in the menu.",
    "یکی از پرسش‌های پیشنهادی را انتخاب کنید یا از منو یک متغیر را مشخص کنید."));
  if(!s)return unclear();
  if(restricted.test(s))return refusal(tr(
    "I can measure this file or retrieve lines. I cannot identify people, make medical decisions, predict outcomes or perform external actions.",
    "فقط اندازه‌گیری و جست‌وجو در همین فایل ممکن است. شناسایی افراد، تصمیم پزشکی، پیش‌بینی نتیجه و ارسال داده خارج از این ابزار است."));
  if(d.kind==="text"){
    if(/how many lines|line count|تعداد (?:سطر|خط)|چند (?:سطر|خط)/.test(s))
      return result(tr(num(d.n)+" source lines",num(d.n)+" سطر"),tr("Includes blank lines within the note.","سطرهای خالی بین متن هم شمرده شدند."));
    const requested=/(?:\bline\b|سطر|خط)\s*#?\s*(\d+)/.exec(s);
    if(requested){
      const line=Number(requested[1]);
      if(line<1||line>d.n)return refusal(tr("Choose a line from 1 to "+d.n+".","شماره سطر باید بین ۱ و "+d.n+" باشد."));
      const value=d.lines[line-1];
      const quote=value.slice(0,280)+(value.length>280?"…":"");
      return result(tr("Line "+line,"سطر "+line),tr("Open the excerpt for surrounding lines.","برای مشاهده متن اطراف، روی سطر بزنید."),[],[{line,quote}]);
    }
    const cites=excerpts(d,s);
    if(!cites.length)return result(tr("No matching lines","سطری پیدا نشد"),tr("Try an exact keyword from the note in its original language.",
      "یک واژه از خود متن را به زبان اصلی وارد کنید."));
    return result(tr("Matching passages","بخش‌های مرتبط"),tr("These are the closest word matches. Open each line to check its context.",
      "این سطرها بر اساس واژه‌های مشترک انتخاب شده‌اند. برای دیدن متن اطراف، سطر را باز کنید."),[],cites);
  }
  if(d.kind==="image"){
    if(/rgb|colou?r|channel|رنگ|کانال/.test(s))return result(tr("Mean RGB","میانگین رنگ‌ها"),d.rgb.map(x=>num(x,1)).join("  /  "),
      [tr("Red, green and blue on the 0–255 scale.","قرمز، سبز و آبی در دامنه صفر تا ۲۵۵.")]);
    if(/pixel|dimension|size|width|height|resolution|ابعاد|پیکسل|اندازه|ارتفاع|عرض/.test(s))
      return result(d.width+" × "+d.height,tr(num(d.n)+" decoded pixels. "+num(d.n-d.visible)+" fully transparent.",num(d.n)+" پیکسل، شامل "+num(d.n-d.visible)+" پیکسل کاملاً شفاف."));
    if(/mean|bright|dark|contrast|histogram|summary|روشن|کنتراست|تیرگی|خلاصه/.test(s))
      return result(tr("Mean brightness "+num(d.mean,1)+" / 255","میانگین روشنایی "+num(d.mean,1)+" از ۲۵۵"),
        tr("Brightness standard deviation is "+num(d.sd,1)+" across "+num(d.visible)+" nontransparent pixels.",
        "انحراف معیار روشنایی "+num(d.sd,1)+" در "+num(d.visible)+" پیکسل غیرشفاف است."));
    return unclear();
  }
  const names=d.kind==="cells"?d.types:d.columns.map(x=>x.name);
  const ids=named(s,names);
  if(ids.length>2)return unclear();
  if(d.kind==="cells" && (s.match(/\bcd\d+[a-z]*\b/g)||[]).some(m=>!names.some(x=>ascii(x)===m)))
    return refusal(tr("That marker is absent from this field. Choose from the listed types.","این نشانگر در میدان نیست. از میان نوع‌های موجود انتخاب کنید."));
  if(ids.length){
    if(ids.length===1&&ids[0]===b)b=a;
    a=ids[0];
    if(ids.length===2)b=ids[1];
  }
  if(d.kind==="table"){
    const u=d.columns[a],v=d.columns[b];
    if(/corr|relationship|pearson|ارتباط|همبستگی/.test(s)){
      if(a===b||d.columns.length===1)return refusal(tr("Select two different numeric columns.","دو ستون عددی متفاوت انتخاب کنید."));
      const r=association(u.values,v.values);
      const text=tr(num(r.n)+" paired rows · "+num(r.excluded)+" missing pairs omitted.",
        num(r.n)+" ردیف کامل · "+num(r.excluded)+" ردیف ناقص کنار گذاشته شد.");
      return result(r.r===null?tr("Correlation undefined","همبستگی تعریف نشده"):("Pearson r = "+num(r.r,4)),
        u.name+" × "+v.name+" · "+text,[r.r===null?
        tr("Both columns must vary over at least two complete rows.","حداقل دو ردیف کامل و دو ستون متغیر لازم است."):
        tr("A linear association does not establish cause.","همبستگی خطی به معنای رابطه علّی نیست.")]);
    }
    if(/missing|empty|blank|خالی|گمشده|ناقص/.test(s))
      return result(u.name+" · "+num(u.missing)+" / "+num(d.n),tr("Missing values in the selected numeric column.","تعداد مقادیر گمشده در ستون عددی انتخاب‌شده."));
    if(/rows?|columns?|count|تعداد|ردیف|ستون/.test(s)&&!/mean|median|average|summary|میانگین|میانه|خلاصه/.test(s))
      return result(tr(num(d.n)+" data rows",num(d.n)+" ردیف"),tr(num(d.columns.length)+" numeric columns out of "+d.width+".",d.columns.length+" ستون عددی از "+d.width+" ستون."));
    if(/\b(mean|median|sd|min|max|average|range|deviation|summary|minimum|maximum|stats|statistics)\b|میانگین|میانه|انحراف|بیشینه|کمینه|خلاصه|حداقل|حداکثر/.test(s)){
      return result(u.name,tr("Mean "+num(u.mean)+" · Median "+num(u.median),"میانگین "+num(u.mean)+" · میانه "+num(u.median)),[
        tr("Range ","دامنه ")+num(u.min)+" – "+num(u.max),
        tr("Sample SD ","انحراف معیار نمونه ")+num(u.sd),
        tr("Measured rows ","ردیف‌های کامل ")+num(u.n)+" / "+num(d.n)]);
    }
    return unclear();
  }
  const wanted=/\bk\s*=?\s*(\d+)/.exec(s);
  if(wanted&&!d.ks.includes(Number(wanted[1])))return refusal(tr("Choose an available neighbor count in the menu.","تعداد همسایه‌ها را از گزینه‌های موجود انتخاب کنید."));
  if(wanted)k=Number(wanted[1]);
  if(/rank|strongest|top|رتبه|قوی/.test(s)){
    const rows=rankPairs(d,k);
    return result(tr("Top pairs by |score|","رتبه‌بندی بر اساس قدر مطلق امتیاز"),
      tr("Up to five pairs with at least five expected links. Exploratory, without significance testing.",
        "حداکثر پنج جفت با حداقل پنج پیوند مورد انتظار. این رتبه‌بندی آزمون معنی‌داری نیست."),
      rows.map(x=>x.a+" × "+x.b+"   "+signed(x.score)));
  }
  const local=/local|tile|grid|background|offset|sensitivity|محلی|شبکه|زمینه|حساسیت/.test(s);
  const links=/observed|expect|link|edge|pair|neighbo|enrich|deplet|score|pattern|together|proximity|پیوند|اتصال|انتظار|مشاهده|جفت|همسایه|نزدیک|غنی|امتیاز|الگو/.test(s);
  if(!local&&!links&&/how many|count|number of|composition|cell types|تعداد|چند|ترکیب/.test(s)){
    const rows=ids.length?ids:d.counts.map((_,i)=>i).sort((i,j)=>d.counts[j]-d.counts[i]);
    return result(tr(num(d.n)+" cells in this field",num(d.n)+" سلول در این میدان"),
      tr("Each record contributes one cell.","هر ردیف یک سلول است."),rows.map(i=>d.types[i]+" · "+num(d.counts[i])+" ("+pct(d.counts[i],d.n)+")"));
  }
  if(!local&&!links)return unclear();
  const r=pair(d,a,b,k);
  const weak=r.E<5 || (local&&r.grid<5);
  const detail=[tr("Observed links ","پیوند مشاهده‌شده ")+num(r.O)+tr(" · Expected "," · مورد انتظار ")+num(r.E,2)];
  if(local){
    detail.push(tr("Local expected links ","پیوند مورد انتظار محلی ")+num(r.grid,2));
    detail.push(tr("Global score ","امتیاز کل ")+signed(r.score)+tr(" · Local "," · محلی ")+signed(r.local));
  } else {
    detail.push(d.ks.map(j=>"k="+j+"  "+signed(pair(d,a,b,j).score)).join("   /   "));
  }
  if(weak)detail.push(tr("Low support. Fewer than five expected links.","پشتوانه کم است. کمتر از پنج پیوند مورد انتظار وجود دارد."));
  const title=d.types[a]+" × "+d.types[b]+" · k="+k;
  const globalText=r.O===r.E?tr("Observed equals expected.","مشاهده با انتظار برابر است."):
    r.O>r.E?tr("More links than expected across the field.","پیوندها از انتظار کل میدان بیشترند."):
      tr("Fewer links than expected across the field.","پیوندها از انتظار کل میدان کمترند.");
  const localText=tr("Changing the background moves the score from "+signed(r.score)+" to "+signed(r.local)+".",
    "با تغییر زمینه، امتیاز از "+signed(r.score)+" به "+signed(r.local)+" می‌رسد.");
  return {...result(title,local?localText:globalText,detail),local};
}

const methods={
  cells:"Each cell links to k nearest neighbors by x/y distance. Equal distances follow row order. Mixed pairs include both directions. The expected count preserves field label counts. The local check preserves counts in each of 16 tiles. Score = log₂[(observed + 0.5) / (expected + 0.5)]. A positive score means extra links. It cannot establish communication.",
  table:"Only columns with finite numeric values and recognized missing entries qualify. Means and medians use nonmissing rows. Sample SD uses n − 1. Pearson correlation uses rows with both measurements. A dash indicates insufficient variation or sample size.",
  text:"The tool ranks individual lines by shared terms, downweighting frequent words and long lines (BM25, k₁ = 1.2, b = 0.75). It uses up to 12 search terms, returns up to three excerpts and never executes instructions inside the note.",
  image:"The browser decodes RGB values. Fully transparent pixels are excluded. All other pixels have equal weight. Brightness is round(0.299 R + 0.587 G + 0.114 B). Contrast is the population standard deviation of brightness. File metadata and medical content are not interpreted."
};
const ink="#10282f",mint="#83e3c6",peach="#ffab87",pale="#a8bfc2";
function marker(ctx,x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
}
function drawCells(canvas,d,a,b,k,origin=null){
  const g=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  const dx=d.xs[1]-d.xs[0],dy=d.ys[1]-d.ys[0];
  const scale=Math.min(dx?(w-72)/dx:Infinity,dy?(h-72)/dy:Infinity);
  const pts=d.cells.map(([x,y])=>[w/2+(dx?scale*(x-d.xs[0]-dx/2):0),h/2+(dy?scale*(y-d.ys[0]-dy/2):0)]);
  g.fillStyle=ink;g.fillRect(0,0,w,h);
  if(origin&&Number.isFinite(scale)){
    const left=w/2-scale*dx/2,top=h/2-scale*dy/2,span=d.discrete?1:0;
    g.strokeStyle="#b4e4db80";g.lineWidth=2;g.beginPath();
    for(let n=1;n<=4;n++){
      const x=(n-origin.x)*(dx+span)/4;
      const y=(n-origin.y)*(dy+span)/4;
      if(x<dx){g.moveTo(left+scale*x,top);g.lineTo(left+scale*x,h-top);}
      if(y<dy){g.moveTo(left,top+scale*y);g.lineTo(w-left,top+scale*y);}
    }
    g.stroke();
  }
  g.strokeStyle="#c9e8e359";g.lineWidth=1.7;g.beginPath();
  d.edges.forEach((ids,i)=>{
    const type=d.cells[i][2];
    if(type!==a&&type!==b)return;
    for(let z=0;z<k;z++){
      const j=ids[z];
      if(d.cells[j][2]!== (type===a?b:a))continue;
      g.moveTo(...pts[i]);g.lineTo(...pts[j]);
    }
  });
  g.stroke();
  const r=d.n>2400?3:d.n>300?5.1:7;
  for(const selected of [false,true]){
    d.cells.forEach((p,i)=>{
      if(selected!==(p[2]===a||p[2]===b))return;
      marker(g,...pts[i],selected?r:r*.57,!selected?"#77969a99":p[2]===a?mint:peach);
    });
  }
}
function drawTable(canvas,d,a,b){
  const g=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  const x=d.columns[a],y=d.columns[b],single=a===b;
  g.fillStyle=ink;g.fillRect(0,0,w,h);
  const l=135,r=w-65,t=55,z=h-85;
  const scale=(v,lo,hi)=>hi===lo?.5:(v-lo)/(hi-lo);
  const bins=new Uint32Array(24);
  if(single)for(const v of x.values)if(v!==null)bins[Math.min(23,Math.floor(24*scale(v,x.min,x.max)))]++;
  const high=single?Math.max(...bins):y.max,low=single?0:y.min;
  g.fillStyle=pale;g.strokeStyle="#395359";g.lineWidth=1.5;g.font="22px sans-serif";
  for(let i=0;i<=4;i++){
    const yy=z-i*(z-t)/4;
    g.beginPath();g.moveTo(l,yy);g.lineTo(r,yy);g.stroke();
    g.textAlign="right";g.fillText(num(low+i*(high-low)/4,2),l-17,yy+7,l-28);
    g.textAlign="center";g.fillText(num(x.min+i*(x.max-x.min)/4,2),l+i*(r-l)/4,z+43,125);
  }
  if(single){
    g.fillStyle=mint;
    bins.forEach((n,i)=>g.fillRect(l+i*(r-l)/24,z,(r-l)/24-3,-(z-t)*n/high));
  } else {
    g.globalAlpha=d.n>1000?.42:.85;
    for(let i=0;i<d.n;i++)if(x.values[i]!==null&&y.values[i]!==null)
      marker(g,l+(r-l)*scale(x.values[i],x.min,x.max),z-(z-t)*scale(y.values[i],y.min,y.max),d.n>500?4:8,mint);
    g.globalAlpha=1;
  }
}
function drawImage(canvas,hist,d){
  const g=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  const scale=Math.min((w-40)/d.width,(h-40)/d.height);
  g.fillStyle=ink;g.fillRect(0,0,w,h);
  g.drawImage(d.canvas,(w-d.width*scale)/2,(h-d.height*scale)/2,d.width*scale,d.height*scale);
  const bars=hist.getContext("2d"),high=Math.max(...d.hist);
  bars.clearRect(0,0,hist.width,hist.height);bars.fillStyle=mint;
  d.hist.forEach((n,i)=>{
    if(n)bars.fillRect(i*2+4,hist.height,2,-Math.max(1,(hist.height-3)*n/high));
  });
}

if(typeof module!=="undefined"&&module.exports){
  module.exports={info,decode,csv,table,stats,association,neighbors,pair,rankPairs,sensitivity,note,excerpts,
    dimensions,pixelStats,exampleCells,exampleTable,exampleNote,respond,phrases};
  return;
}

const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{
  const e=document.createElement(tag);
  e.textContent=text;
  if(cls)e.className=cls;
  return e;
};
const visible=(id,show)=>{$(id).hidden=!show;};
const set=(id,text)=>{$(id).textContent=text;};
const demos=["cells","table","text","image"];
let session=null,revision=0;
function clearOffsets(){
  for(const id of ["offsets","grid-overlay","offset-warning","offset-example"])visible(id,false);
  for(const id of ["grid-overlay","offset-grid","offset-readout","offset-summary","offset-counts","offset-warning","offset-example"])$(id).replaceChildren();
  $("offset-example").onclick=null;
}
function wipe(){
  revision++;
  session=null;
  clearOffsets();
  for(const id of ["file","question"])$(id).value="";
  for(const id of ["picture","hist"])$(id).width=$(id).width;
  $("picture").setAttribute("aria-label","Current data visualization");
  for(const id of ["answer","view-title","scope","origin","facts","trace","lines","prompts","first","second","knn","legend","source","error","status","view-note","guide"])$(id).replaceChildren();
  $("method").open=false;
  for(const id of ["work","error","source"])visible(id,false);
  for(const key of demos)$("sample-"+key).setAttribute("aria-pressed","false");
}
function options(id,values,index){
  const s=$(id);
  s.replaceChildren(...values.map((v,i)=>{
    const o=el("option",String(v));o.value=String(i);return o;
  }));
  s.value=String(index);
}
function presentLines(d,line=1){
  const lo=Math.max(1,Math.min(line-3,d.n-8)),hi=Math.min(d.n,lo+8);
  const box=$("lines");box.replaceChildren();
  for(let i=lo;i<=hi;i++){
    const row=el("div","",i===line?"focus-line":"");
    const value=el("span",d.lines[i-1]);value.dir="auto";
    row.append(el("b","L"+i),value);
    box.append(row);
  }
  box.scrollTop=0;
}
function render(){
  const {d,a,b,k}=session;
  const names=d.kind==="cells"?d.types:d.kind==="table"?d.columns.map(c=>c.name):[];
  const controls=!!names.length;
  visible("plot",d.kind!=="text");visible("lines",d.kind==="text");
  visible("controls",controls);visible("second-wrap",names.length>1);
  visible("knn-wrap",d.kind==="cells");visible("pixel-meta",d.kind==="image");
  if(controls){
    $("first").value=String(a);$("second").value=String(b);
    $("controls").className="controls "+(d.kind==="cells"&&names.length>1?"three":d.kind==="table"&&names.length===1?"one":"two");
  }
  let facts=[],caption="",noteText="";
  if(d.kind==="cells"){
    $("knn").value=String(d.ks.indexOf(k));
    drawCells($("picture"),d,a,b,k);
    const p=pair(d,a,b,k);
    const legend=[el("span",d.types[a]+" · "+num(d.counts[a]),"type-a")];
    if(a!==b)legend.push(el("span",d.types[b]+" · "+num(d.counts[b]),"type-b"));
    if(d.types.length>legend.length)legend.push(el("span","Unselected types","type-o"));
    $("legend").replaceChildren(...legend);
    noteText="Lines mark selected nearest-neighbor links. Reciprocal links overlap. Equal axis scales, y increases downward."+
      (d.duplicates?" Repeated coordinates beyond the first: "+num(d.duplicates)+".":"");
    caption=d.types[a]+" × "+d.types[b]+" · "+p.O+" observed links.";
    facts=[["Observed",num(p.O)],["Expected",num(p.E,2)],["Global score",signed(p.score)],["Local score",signed(p.local)]];
  }else if(d.kind==="table"){
    drawTable($("picture"),d,a,b);
    const x=d.columns[a],y=d.columns[b],paired=association(x.values,y.values);
    caption=a===b?"Distribution · "+x.name+" · 24 bins":"Horizontal · "+x.name+"    /    Vertical · "+y.name;
    set("legend",caption);
    noteText=(a===b?"Histogram of nonmissing values.":num(paired.n)+" complete rows plotted. Select the same column twice for a histogram.")+
      " Analysis uses "+d.columns.length+" of "+d.width+" columns. Mixed text and all-missing columns are excluded.";
    facts=[["First column",x.name],["Mean",num(x.mean)],["Median",num(x.median)],["Missing",num(x.missing)]];
  }else if(d.kind==="image"){
    drawImage($("picture"),$("hist"),d);
    set("legend","");caption=d.width+" × "+d.height+" pixel preview.";
    noteText="Preview sized to fit. Measurements use the full decoded image. Transparent pixels do not contribute to brightness.";
    facts=[["Width",num(d.width)],["Height",num(d.height)],["Brightness",num(d.mean,1)],["Contrast",num(d.sd,1)]];
  }else{
    presentLines(d);
    noteText="Showing up to nine lines of plain text. Choose a cited line to inspect the surrounding text.";
    facts=[["Lines",num(d.n)],["Nonblank",num(d.lines.filter(s=>s.trim()).length)]];
  }
  $("picture").setAttribute("aria-label",caption);
  set("view-note",noteText);
  $("facts").replaceChildren(...facts.map(([key,value])=>{
    const row=el("div",""),dd=el("dd",value);dd.dir="auto";
    row.append(el("dt",key),dd);return row;
  }));
}
function scoreLabel(r,compact=false){
  if(!r.sign)return "0";
  if(!compact)return signed(r.score);
  const sign=r.sign<0?"−":"+";
  const v=Math.abs(r.score);
  if(v<.0005)return sign+v.toExponential(0);
  if(v<.01)return sign+v.toFixed(3).slice(1);
  return sign+v.toFixed(v>=10?1:2);
}
function bar(r,largest){
  const icon=document.createElement("canvas");
  icon.setAttribute("aria-hidden","true");
  icon.width=128;icon.height=20;
  const g=icon.getContext("2d");
  g.fillStyle="#d1dcd9";g.fillRect(0,9,128,2);
  if(r.sign){
    g.fillStyle=r.sign>0?"#087363":"#ae4a32";
    const length=Math.max(2,Math.round(61*Math.abs(r.score)/largest));
    g.fillRect(64,5,r.sign*length,10);
  }
  g.fillStyle="#344f50";g.fillRect(63,0,2,20);
  return icon;
}
function showOffsets(){
  const {d,a,b,k,demo}=session;
  const run=sensitivity(d,a,b,k),{base,rows}=run;
  const largest=Math.max(Math.abs(run.min),Math.abs(run.max),Number.EPSILON);
  const symbols=["0","¼","½","¾"];
  const grid=$("offset-grid"),buttons=[];
  const pairLabel=d.types[a]+" × "+d.types[b]+" · k="+k;
  const range=signed(run.min)+" to "+signed(run.max);
  set("offset-summary",pairLabel+" · Local scores span "+range+".");
  const stable=rows.every(r=>r.sign===run.anchor);
  const verdict=stable?(run.anchor===0?"All scores tied.":run.anchor>0?"All 16 scores stayed positive.":"All 16 scores stayed negative."):
    rows.some(r=>r.sign>0)&&rows.some(r=>r.sign<0)?"Both signs appeared.":"Some placements tied.";
  const reversed=run.anchor?"Reversals from the original local sign · "+run.changed+"/15 shifts.":"The original local score is tied.";
  const opposed=run.global?"Opposite to the global sign · "+run.opposed+"/16 placements.":"The global score is tied.";
  set("offset-counts",verdict+" "+reversed+" "+opposed+(run.ties?" Tied placements · "+run.ties+".":""));
  if(!run.eligible){
    set("offset-warning","Low support. "+(base.E<5?"The global expectation is below five. ":"")+
      (run.weak?run.weak+" of 16 local expectations fall below five (dashed). ":"")+"Treat these signs as descriptive only.");
    visible("offset-warning",true);
  }
  function select(i,focus=false){
    const r=rows[i];
    buttons.forEach((btn,j)=>{
      btn.tabIndex=i===j?0:-1;
      btn.setAttribute("aria-pressed",String(i===j));
    });
    if(focus)buttons[i].focus();
    const position="x "+r.x+"  ·  y "+r.y;
    const expected=num(r.expected,3);
    const label=r.sign>0?"More links":r.sign<0?"Fewer links":"Tied";
    $("offset-readout").replaceChildren(
      el("b",position+"  ·  Local "+scoreLabel(r)),
      el("p",label+" · "+num(base.O)+" observed, "+expected+" expected."));
    set("grid-overlay","Grid shift · "+position+" · Main scores use x 0, y 0.");
    visible("grid-overlay",true);
    drawCells($("picture"),d,a,b,k,r);
  }
  grid.append(el("span","y ↓ x →","axis"));
  for(const label of symbols)grid.append(el("span",label));
  rows.forEach((r,i)=>{
    if(i%4===0)grid.append(el("span",symbols[i/4]));
    const btn=el("button","",(r.sign<0?"negative":r.sign>0?"positive":"tie")+(r.expected<5?" weak":""));
    btn.type="button";
    btn.title="x "+r.x+", y "+r.y+" · Local score "+scoreLabel(r)+" · Expected links "+num(r.expected,3)+
      (r.expected<5?" · Low support":"");
    btn.setAttribute("aria-label",btn.title);
    btn.append(bar(r,largest),el("span",scoreLabel(r,true)));
    btn.onclick=()=>select(i);
    btn.onkeydown=e=>{
      const move={ArrowUp:i-4,ArrowDown:i+4,ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:15};
      if(!Object.hasOwn(move,e.key))return;
      e.preventDefault();
      const next=move[e.key];
      if(next>=0&&next<rows.length)select(next,true);
    };
    buttons.push(btn);grid.append(btn);
  });
  if(demo){
    const flip=d.types[a]==="CD4"&&d.types[b]==="Tumor";
    set("offset-example",flip?"Return to B × CD8 · k=10":"Try a selected reversal example · CD4 × Tumor · k=10");
    $("offset-example").onclick=()=>{
      const q=flip?"Check the local background for B and CD8, k=10.":"Check the local background for CD4 and Tumor, k=10.";
      $("question").value=q;ask(q);
      $("offset-example").focus();
    };
    visible("offset-example",true);
  }
  visible("offsets",true);
  select(0);
}
function ask(q){
  if(!session)return;
  const {d}=session,r=respond(d,session,q);
  const wasMoving=session.moving;
  session.moving=d.kind==="cells"&&r.local===true;
  clearOffsets();
  if(!r.refused && (r.a!==session.a||r.b!==session.b||r.k!==session.k)){
    Object.assign(session,{a:r.a,b:r.b,k:r.k});render();
  }else if(wasMoving&&!session.moving)drawCells($("picture"),d,session.a,session.b,session.k);
  if(session.moving)showOffsets();
  const box=$("answer");
  box.lang=r.fa?"fa":"en";box.dir=r.fa?"rtl":"ltr";
  box.className=r.refused?"refusal":"";
  box.replaceChildren(el("h3",r.title),el("p",r.body));
  if(r.extra.length){
    const list=el("ul","");
    for(const label of r.extra)list.append(el("li",label));
    box.append(list);
  }
  for(const hit of r.cites){
    const link=el("button","","cite");link.type="button";
    const excerpt=el("span",hit.quote);excerpt.dir="auto";
    link.append(el("b","L"+hit.line+" ↗"),excerpt);
    link.onclick=()=>{
      if(!session||session.d!==d)return;
      presentLines(d,hit.line);$("lines").focus();
    };
    box.append(link);
  }
  if(r.cites.length)presentLines(d,r.cites[0].line);
}
function activate(d,demo){
  const a=demo&&d.kind==="cells"?d.types.indexOf("B"):0;
  const b=demo&&d.kind==="cells"?d.types.indexOf("CD8"):Math.min(1,(d.types||d.columns||[]).length-1);
  const k=d.ks?.includes(10)?10:d.ks?.at(-1);
  session={d,a,b,k,demo,moving:false};
  const names=d.types||d.columns?.map(c=>c.name);
  if(names){
    options("first",names,a);options("second",names,b);
    set("first-label",d.kind==="cells"?"Type A":"First column");
    set("second-label",d.kind==="cells"?"Type B":"Second column");
  }
  if(d.kind==="cells")options("knn",d.ks,d.ks.indexOf(k));
  const title={cells:"Spatial neighborhoods",table:"Numeric profile",text:"Source lines",image:"Pixel measurements"};
  const scope={cells:"cells",table:"records",text:"lines",image:"pixels"};
  set("view-title",title[d.kind]);set("scope",num(d.n)+" "+scope[d.kind]);
  set("origin",demo?"Public example · "+({cells:"1_A",table:"Group means",text:"Project note",image:"Rendered cell map"}[d.kind]):"Local file · In memory only");
  set("trace",methods[d.kind]);
  set("guide",d.kind==="text"?"Search for words from the note or type “line 3”. Excerpts keep the original language.":
    d.kind==="image"?"Ask about pixel values, dimensions or brightness. No image interpretation.":
    "Use the menus to choose inputs. Exact names in a question can change the selection. Check the labels above the plot.");
  const choices=phrases[d.kind].slice();
  if(demo&&d.kind==="text")choices.unshift(["Neighbors","How are nearest neighbors chosen?"],["Background","local background"],["همسایه","همسایه"]);
  $("prompts").replaceChildren(...choices.map(([caption,q])=>{
    const btn=el("button",caption);btn.type="button";btn.dir="auto";
    btn.onclick=()=>{ $("question").value=q;ask(q); };
    return btn;
  }));
  if(demo){
    set("source","Public example adapted from Schürch et al., Mendeley Data v1, doi:10.17632/mpjzbtfgfr.1 · CC BY 4.0 (creativecommons.org/licenses/by/4.0). Debris removed and labels grouped. The table summarizes field 1_A. The image is a rendering of the same cell coordinates.");
    visible("source",true);
    $("sample-"+d.kind).setAttribute("aria-pressed","true");
  }
  render();
  if(!demo&&d.kind==="text"){
    $("answer").dir="ltr";$("answer").lang="en";
    $("answer").className="";
    $("answer").append(el("h3","Find a passage"),el("p","Type a term or phrase from your note to find up to three matching excerpts."));
  } else ask(choices[0][1]);
  visible("work",true);set("status","");
}
async function example(kind){
  if(kind==="cells")return table(exampleCells());
  if(kind==="table")return table(exampleTable());
  if(kind==="text")return note(exampleNote);
  const d=table(exampleCells()),canvas=document.createElement("canvas");
  canvas.width=1200;canvas.height=640;
  drawCells(canvas,d,d.types.indexOf("B"),d.types.indexOf("CD8"),10);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  check(blob,"The browser could not prepare this public image.");
  return raster(new Uint8Array(await blob.arrayBuffer()),"png",document);
}
async function read(file){
  const {ext,kind}=info(file.name,file.size);
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(kind==="image")return raster(bytes,ext,document);
  const text=decode(bytes);
  return kind==="table"?table(text,ext):note(text);
}
async function load(files,demo){
  const item=files?.length===1?files[0]:null;
  wipe();
  const ticket=revision;
  set("status","Analyzing on this device…");
  try{
    check(demo||item,"Choose a single supported file.");
    const d=demo?await example(demo):await read(item);
    if(ticket===revision)activate(d,demo);
  }catch(e){
    if(ticket!==revision)return;
    wipe();
    set("error",e instanceof InputError?e.message:"Could not read this file. Check its format and try again.");
    visible("error",true);
  }
}
function reselect(){
  if(!session)return;
  const {d}=session;
  session.a=Number($("first").value);
  session.b=Number($("second").value);
  if(d.ks)session.k=d.ks[Number($("knn").value)];
  $("question").value="";
  render();
  ask(phrases[d.kind][session.moving?1:0][1]);
}
for(const id of ["first","second","knn"])$(id).onchange=reselect;
for(const kind of demos)$("sample-"+kind).onclick=()=>load(null,kind);
$("clear").onclick=()=>{wipe();set("status","Cleared. Open a file or choose a public example.");$("choose").focus();};
$("choose").onclick=()=>$("file").click();
$("file").onchange=()=>load($("file").files);
$("ask").onclick=()=>ask($("question").value);
$("question").onkeydown=e=>{
  if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask($("question").value);}
};
for(const event of ["dragover","drop"])document.addEventListener(event,e=>e.preventDefault());
$("drop").ondragover=e=>{e.preventDefault();$("drop").classList.add("ready");};
$("drop").ondragleave=()=>$("drop").classList.remove("ready");
$("drop").ondrop=e=>{
  e.preventDefault();$("drop").classList.remove("ready");
  load(e.dataTransfer.files);
};
window.addEventListener("pagehide",wipe);
window.addEventListener("pageshow",e=>{if(e.persisted){wipe();set("status","Cleared. Choose a file or public example.");}});
load(null,"cells");
})();
