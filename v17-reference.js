// Derived from the V14 coordinate sweep by scripts/v17_site.py.
(()=>{
"use strict";
const ratio = (o,e)=>Math.log2((o+0.5)/(e+0.5));

// Independent reference. Sweep outward on sorted x, excluding the center.
// Stop only if every unseen point is strictly farther than the 20th.
// Break ties on original row number. Retain no source summary scores.
function reference(cells,types) {
  const n=cells.length, byX=Array.from(cells.keys()).sort((i,j)=>cells[i][0]-cells[j][0]);
  const b0=byX[0], x0=cells[b0][0], span=cells[byX[n-1]][0]-x0+1;
  const ys=cells.map(p=>p[1]), y0=Math.min(...ys), height=Math.max(...ys)-y0+1;
  const totals=Array(types.length).fill(0), buckets=Array.from({length:16},()=>Array(types.length).fill(0));
  const tiles=cells.map(([x,y,c])=>{
    const t=Math.floor((x-x0)*4/span)+4*Math.floor((y-y0)*4/height);
    totals[c]++; buckets[t][c]++; return t;
  });
  const size=buckets.map(count=>count.reduce((a,b)=>a+b));
  const links=Array.from({length:16},()=>Array(16).fill(0)), counts=new Map();
  const code=(i,j)=>Math.min(i,j)*types.length+Math.max(i,j);
  for(let s=0;s<n;s++){
    const i=byX[s], [x,y,c]=cells[i], best=[];
    let lo=s-1, hi=s+1;
    while(lo>=0 || hi<n) {
      const l=lo>=0?x-cells[byX[lo]][0]:Infinity;
      const h=hi<n?cells[byX[hi]][0]-x:Infinity;
      const dx=Math.min(l,h);
      if(best.length===20 && dx*dx>best[19].d) break;
      const j=byX[l<h?lo--:hi++], dy=cells[j][1]-y, d=dx*dx+dy*dy;
      let a=0,b=best.length;
      while(a<b) {
        const m=(a+b)>>1, z=best[m];
        if(z.d<d || (z.d===d && z.j<j)) a=m+1; else b=m;
      }
      if(a<20) {best.splice(a,0,{j,d});if(best.length>20)best.pop();}
    }
    best.forEach(({j},k)=>{
      if(k<10) links[tiles[i]][tiles[j]]++;
      const p=code(c,cells[j][2]);
      if(!counts.has(p))counts.set(p,[0,0,0]);
      const o=counts.get(p);
      if(k<5)o[0]++; if(k<10)o[1]++; o[2]++;
    });
  }
  return pair=>{
    const [a,b]=pair.split("_").map(x=>types.indexOf(x));
    const [k5,O,k20]=counts.get(code(a,b))||[0,0,0];
    const E=10*totals[a]*(a===b?totals[a]-1:2*totals[b])/(n-1);
    let localE=0;
    links.forEach((row,u)=>row.forEach((qty,v)=>{
      if(!qty)return;
      const term=(x,y)=>buckets[u][x]/size[u]*(buckets[v][y]-Number(u===v&&x===y))/(size[v]-Number(u===v));
      localE+=qty*(term(a,b)+(a===b?0:term(b,a)));
    }));
    return {cells:n,O,E,L5:ratio(k5,E/2),score:ratio(O,E),L20:ratio(k20,2*E),local:ratio(O,localE),localE};
  };
}
globalThis.FourthReference17=reference;
})();
