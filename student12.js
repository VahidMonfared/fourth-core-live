/* Static, local decision explorer. No model execution or question-level inputs. */
(function () {
  'use strict';
  const CLASSES = ['yes', 'no', 'maybe'];
  const LABELS = {yes:'Yes', no:'No', maybe:'Maybe'};
  const COLORS = {yes:'#55e0bf', no:'#ff9875', maybe:'#c9b7f7'};
  const SYMBOLS = {'Y':'Yes score', 'N':'No score', 'M':'Maybe score',
    'Y - N':'Yes minus no', 'M - max(Y, N)':'Maybe minus the larger definite score',
    '3M - max(Y, N)':'Triple maybe minus the larger definite score'};
  const TESTS = {
    'Y':p=>p[0], 'N':p=>p[1], 'M':p=>p[2], 'Y - N':p=>p[0]-p[1],
    'M - max(Y, N)':p=>p[2]-Math.max(p[0],p[1]),
    '3M - max(Y, N)':p=>3*p[2]-Math.max(p[0],p[1])
  };
  const EXAMPLES = {
    split:[.46,.36,.18], shift:[.47,.35,.18], uncertain:[.38,.38,.24],
    boundary:[.4632881725,.3567118275,.18]
  };
  // Frozen test replay: changed by midpoint / uncertified / bytes with refinement.
  // Tests compare every value with evidence/v12_precision.json's source report.
  const REPLAY = {
    2:[[39,218,305],[0,0,250]], 4:[[3,32,508],[0,0,500]],
    6:[[1,12,753],[0,0,750]], 8:[[1,2,1001],[0,0,1000]],
    12:[[1,1,1501],[0,0,1500]], 16:[[0,0,2000],[0,0,2000]]
  };
  const NC=.3567118275, MC=.1910660529, DC=-.5629343432;
  // Median microseconds per row from the original cached development benchmark.
  // Columns: direct, fixed triple, learned bias, soft tree, hard tree, teacher formula.
  const TIMES = {1:[.751,.768,.810,2.324,2.132,7.321],500:[.477,.562,.780,2.038,1.921,6.480],
    5000:[.550,.557,.679,2.024,1.870,5.851],50000:[.571,.699,.664,2.206,2.084,7.355]};
  const TITLES = {direct:'Direct',triple:'Triple maybe',bias:'Learned bias',soft_tree:'Soft tree',
    hard_tree:'Hard tree',teacher:'Teacher formula'};

  function triple(p) {
    if (!Array.isArray(p) || p.length!==3 ||
        !p.every(x=>Number.isFinite(x) && x>=0 && x<=1) || Math.abs(p[0]+p[1]+p[2]-1)>1e-10) {
      throw new Error('Enter three probabilities between 0 and 1 that add up to 1.');
    }
    return p.slice();
  }
  function winner(p) {return CLASSES[p.indexOf(Math.max(...p))];}
  function validate(model) {
    function demand(ok) {if (!ok) throw new Error('Invalid tree export');}
    demand(model.depth===3 && model.n===500 && model.primary==='soft_tree');
    demand(model.classes.join('|')===CLASSES.join('|'));
    demand(model.bias.length===3 && model.bias.every(v=>Number.isFinite(v) && v>0));
    function check(node,d) {
      demand(d<=3 && Number.isInteger(node.n) && node.n>=model.min_leaf);
      demand(winner(triple(node.mean))===node.label);
      if (node.left || node.right || node.feature) {
        demand(d<3 && Object.hasOwn(TESTS,node.feature) && Number.isFinite(node.threshold));
        demand(node.left.n+node.right.n===node.n);
        check(node.left,d+1);
        check(node.right,d+1);
      }
    }
    for (const k of ['soft_tree','hard_tree']) {
      demand(model.trees[k].n===model.n);
      check(model.trees[k],0);
    }
    // The reduced two-score rule below is specific to the exported soft tree.
    const t=model.trees.soft_tree;
    const same=(n,label)=>n.left?same(n.left,label)&&same(n.right,label):n.label===label;
    demand(t.feature==='N' && t.threshold===NC && same(t.left,'yes'));
    demand(t.right.feature==='M - max(Y, N)' && t.right.threshold===DC && same(t.right.left,'no'));
    demand(t.right.right.feature==='M' && t.right.right.threshold===MC &&
      same(t.right.right.left,'no') && same(t.right.right.right,'maybe'));
    return model;
  }

  function walk(root,p) {
    triple(p);
    const steps=[];
    let branch='',node=root;
    while (node.left) {
      const value=TESTS[node.feature](p);
      const left=value<=node.threshold;
      steps.push({feature:node.feature,threshold:node.threshold,value,left});
      branch+=left?'L':'R';
      node=left?node.left:node.right;
    }
    return {label:node.label,steps,branch,count:node.n};
  }
  function evaluate(model,p) {
    triple(p);
    const soft_tree=walk(model.trees.soft_tree,p), hard_tree=walk(model.trees.hard_tree,p);
    return {soft_tree,hard_tree,answers:{soft_tree:soft_tree.label,hard_tree:hard_tree.label,
      direct:winner(p),triple:winner([p[0],p[1],p[2]*3]),
      bias:winner(p.map((v,i)=>v*model.bias[i]))}};
  }

  function slider(p,i,value) {
    triple(p);
    if (!Number.isInteger(i) || i<0 || i>2 || !Number.isFinite(value) || value<0 || value>1) {
      throw new Error('Invalid slider value');
    }
    const next=p.slice(),j=(i+1)%3,k=(i+2)%3;
    const weight=(p[j]+p[k])?p[j]/(p[j]+p[k]):.5;
    next[i]=value;
    next[j]=(1-value)*weight;
    next[k]=(1-value)-next[j];
    return triple(next);
  }

  // Barycentric coordinates. Clip first along Y=N so max(Y,N) is affine on
  // each half of the triangle. Every learned cut is linear inside each half.
  function xy(p) {return [250+140*(p[1]-p[2]),268-238*p[0]];}
  function fromXY(x,y) {
    const yes=(268-y)/238,diff=(x-250)/140;
    const a=[yes,(1-yes+diff)/2,(1-yes-diff)/2].map(v=>Math.max(0,v));
    const sum=a[0]+a[1]+a[2];
    return triple(a.map(v=>v/sum));
  }
  function clip(poly,feature,cut,left) {
    const result=[];
    const signed=p=>(TESTS[feature](p)-cut)*(left?1:-1);
    poly.forEach((b,i)=>{
      const a=poly[(i+poly.length-1)%poly.length];
      const ha=signed(a),hb=signed(b);
      if ((ha<=0)!==(hb<=0)) {
        const t=ha/(ha-hb);
        result.push(a.map((v,j)=>v+(b[j]-v)*t));
      }
      if (hb<=0) result.push(b);
    });
    return result;
  }
  function regions(root) {
    const triangle=[[1,0,0],[0,1,0],[0,0,1]],result=[];
    function traverse(node,poly,path) {
      if (poly.length<3) return;
      if (!node.left) {
        result.push({path,label:node.label,poly});
        return;
      }
      traverse(node.left,clip(poly,node.feature,node.threshold,true),path+'L');
      traverse(node.right,clip(poly,node.feature,node.threshold,false),path+'R');
    }
    for (const left of [true,false]) traverse(root,clip(triangle,'Y - N',0,left),'');
    return result;
  }
  function points(poly) {return poly.map(a=>xy(a).map(x=>x.toFixed(5)).join(',')).join(' ');}
  function surface(root) {
    const faces=regions(root).map(r=>'<polygon fill="'+COLORS[r.label]+'" points="'+points(r.poly)+'"/>').join('');
    let grid='';
    for (let i=0;i<3;i++) {
      for (let j=1;j<10;j++) {
        const a=[0,0,0],b=[0,0,0];
        a[i]=b[i]=j/10; a[(i+1)%3]=b[(i+2)%3]=1-j/10;
        grid+='<polyline points="'+points([a,b])+'"/>';
      }
    }
    return faces+'<g fill="none" stroke="#112f34" opacity=".21" stroke-width=".8">'+grid+'</g>'+
      '<path d="M250 30 L390 268 H110 Z" fill="none" stroke="#edf7ef" stroke-width="1.3"/>'+
      '<g font-size="16.5" fill="#f4fcf7" font-weight="550"><text x="250" y="18" text-anchor="middle">100% Yes</text>'+
      '<text x="110" y="294" text-anchor="middle">100% Maybe</text><text x="390" y="294" text-anchor="middle">100% No</text></g>';
  }
  function marker(p) {
    const [x,y]=xy(p);
    const guides=[0,1,2].map(i=>{
      const target=[0,0,0];
      target[i]=1;
      return '<polyline points="'+points([p,target])+'"/>';
    }).join('');
    return '<g fill="none" stroke="#112f34" stroke-opacity=".68" stroke-dasharray="4 5" stroke-width="1.3">'+guides+
      '</g><circle cx="'+x+'" cy="'+y+'" r="9.5" fill="#122f33" stroke="#fffefa" stroke-width="3"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="2.1" fill="white"/>';
  }

  function diagram(root,path) {
    const links=[],nodes=[];
    function draw(node,branch,d,i) {
      const x=(i+.5)*510/Math.pow(2,d),y=12+d*34;
      const on=path.startsWith(branch);
      if (d) {
        const parent=(Math.floor(i/2)+.5)*510/Math.pow(2,d-1);
        links.push('<path d="M'+parent+' '+(y-34)+' V'+(y-19)+' H'+x+' V'+y+
          '" stroke="'+(on?'#08685f':'#c2d1cc')+'" stroke-width="'+(on?'3':'1.4')+'"/>');
      }
      if (node.left) {
        nodes.push('<circle cx="'+x+'" cy="'+y+'" r="'+(on?9:5)+'" fill="'+(on?'#08685f':'#e0ebe8')+'" stroke="'+
          (on?'#08685f':'#9aafa9')+'"/>'+(on?'<text x="'+x+'" y="'+(y+4.2)+'" fill="white" font-size="12">'+(d+1)+'</text>':''));
        draw(node.left,branch+'L',d+1,2*i);
        draw(node.right,branch+'R',d+1,2*i+1);
      } else {
        nodes.push('<g><rect x="'+(x-29)+'" y="'+(y-12)+'" width="58" height="25" rx="7" fill="'+
          (on?COLORS[node.label]:'#edf1ec')+'" stroke="'+(on?'#122f33':'none')+'"/>'+
          '<text x="'+x+'" y="'+(y+4.7)+'" font-size="14" fill="'+(on?'#112f34':'#4a605e')+'">'+LABELS[node.label]+'</text></g>');
      }
    }
    draw(root,'',0,0);
    return '<g fill="none" stroke-linejoin="round">'+links.join('')+'</g><g text-anchor="middle" font-weight="600">'+nodes.join('')+'</g>';
  }

  function traceText(step) {
    const rounded=Number(step.value.toFixed(6));
    const raw=(rounded<=step.threshold)!==step.left || (rounded===step.threshold && step.value!==step.threshold);
    const display=raw?String(step.value):String(rounded);
    return display+(step.left?' ≤ ':' > ')+String(step.threshold);
  }
  function percentages(p) {
    const tenths=p.map(v=>Math.floor(v*1000));
    const order=[0,1,2].sort((i,j)=>(p[j]*1000-tenths[j])-(p[i]*1000-tenths[i]));
    for (let i=0,remaining=1000-tenths.reduce((a,b)=>a+b,0);i<remaining;i++) tenths[order[i]]++;
    return tenths;
  }

  // Positive binary64 successor, matching math.nextafter for open lower edges.
  const edgeBits=new DataView(new ArrayBuffer(8));
  function nextUp(x) {
    edgeBits.setFloat64(0,x);
    edgeBits.setBigUint64(0,edgeBits.getBigUint64(0)+1n);
    return edgeBits.getFloat64(0);
  }
  function interval(x,cut,bits,aligned) {
    const k=2**bits, j=Math.round(cut*k);
    const edge=a=>aligned && a===j?cut:a/k;
    let i=Math.max(0,Math.ceil(x*k)-1);
    if (aligned && (i===j-1 || i===j)) i=x<=cut?j-1:j;
    const left=edge(i), hi=edge(i+1), lo=i?nextUp(left):0;
    // Display each occupied interval alongside its immediate neighbors.
    return {x,cut,left,lo,hi,mid:(left+hi)/2,
      start:edge(Math.max(0,i-1)),end:edge(Math.min(k,i+2))};
  }
  function compression(p,bits,aligned,refine) {
    triple(p);
    if (!Number.isInteger(bits) || !Object.hasOwn(REPLAY,bits)) throw new Error('Invalid bit width');
    const n=interval(p[1],NC,bits,aligned), m=interval(p[2],MC,bits,aligned);
    // When N and M exceed their cuts, M-Y >= 2M+N-1 > DC.
    const rule=(a,b)=>a<=NC?'yes':b<=MC || b-a<=DC?'no':'maybe';
    const exact=rule(n.x,m.x),mid=rule(n.mid,m.mid);
    let certificate=null;
    if (n.hi<=NC) certificate='yes';
    else if (n.lo>NC) {
      if (m.hi<=MC || m.hi-n.lo<=DC) certificate='no';
      else if (m.lo>MC && m.lo-n.hi>DC) certificate='maybe';
    }
    const extra=certificate || !refine?0:aligned?1:2;
    let delivered=certificate || mid;
    if (extra===1) delivered=m.x-n.x>DC?'maybe':'no';
    if (extra===2) delivered=exact;
    return {n,m,exact,mid,certificate,extra,delivered};
  }
  function strip(name,c) {
    const x=v=>10+(v-c.start)*440/(c.end-c.start);
    const fmt=v=>Number((100*v).toFixed(5))+'%';
    const bounds=(c.left?'(':'[')+fmt(c.left)+', '+fmt(c.hi)+']';
    const cut=c.cut>=c.start && c.cut<=c.end?
      '<path d="M'+x(c.cut)+' 0v36" stroke="#a33e1f" stroke-width="2.5" stroke-dasharray="4 2"/>':'';
    return '<div class="cell-caption"><b>'+name+' · '+fmt(c.x)+'</b><code>'+bounds+'</code></div>'+
      '<svg viewBox="0 0 460 36" preserveAspectRatio="none" role="img" aria-label="'+name+
      ' score in interval '+bounds+', midpoint '+fmt(c.mid)+', cutoff '+fmt(c.cut)+'">'+
      '<rect x="10" y="11" width="440" height="14" rx="3" fill="#e6ede7"/>'+
      '<rect x="'+x(c.left)+'" y="10" width="'+(x(c.hi)-x(c.left))+'" height="16" rx="2" fill="#a2e3d1"/>'+
      cut+'<path d="M'+x(c.mid)+' 10l8 8-8 8-8-8Z" fill="#fffefa" stroke="#08685f" stroke-width="2.5"/>'+
      '<circle cx="'+x(c.x)+'" cy="18" r="5" fill="#122f33"/></svg>';
  }

  function mount(model,doc) {
    const el=id=>doc.getElementById(id);
    const ranges=['y','n','m'];
    let active='soft_tree',p=EXAMPLES.split.slice(),example='split',lastSurface='',aligned=false;
    function compare() {
      const bits=Number(el('bits').value), c=compression(p,bits,aligned,el('refine').checked);
      el('uniform').setAttribute('aria-pressed',String(!aligned));
      el('aligned').setAttribute('aria-pressed',String(aligned));
      el('intervals').innerHTML=strip('No',c.n)+strip('Maybe',c.m);
      el('verdict').textContent=c.certificate?'Decision guaranteed':c.extra?'Exact fallback':'No guarantee';
      el('verdict').dataset.warn=String(!c.certificate);
      el('packet').textContent=2*bits+(c.extra?' + '+c.extra:'')+' bits';
      el('flow').innerHTML=[['Original',c.exact],['Midpoint',c.mid],['Delivered',c.delivered]]
        .map(([title,label])=>'<span>'+title+'<b data-answer="'+label+'">'+LABELS[label]+'</b></span>')
        .join('<span aria-hidden="true">→</span>');
      const note=c.exact===c.mid?'The midpoint happens to agree. ':'The midpoint changes the decision. ';
      el('reason').textContent=c.certificate?
        'Every score pair in these intervals leads to the same soft-tree answer. No extra bits are needed.':
        note+(c.extra===1?'One extra bit records whether maybe minus no exceeds −0.5629343432.':
          c.extra===2?'Two extra bits carry the original label because the intervals span more than one decision.':
          'The intervals leave the decision uncertain. Turn on exact fallback to preserve the original label.');
      el('depth-note').textContent=bits+' bits per score';
      el('replay').innerHTML=REPLAY[bits].map((row,i)=>
        '<tr class="'+(i===Number(aligned)?'current':'')+'"><th scope="row">'+(i?'Aligned':'Uniform')+
        '</th>'+row.map(count=>'<td>'+count.toLocaleString('en-US')+'</td>').join('')+'</tr>').join('');
    }
    const details={soft_tree:'Mean teacher scores',hard_tree:'Winning teacher labels',direct:'Y, N, M',
      triple:'Y, N, 3M',bias:'Y, '+model.bias[1].toFixed(3)+'N, '+model.bias[2].toFixed(3)+'M'};
    function update(next,chosen='') {
      p=triple(next);
      example=chosen;
      const result=evaluate(model,p),trace=result[active];
      const root=model.trees[active];
      const display=percentages(p);
      ranges.forEach((key,i)=>{
        const pct=String(display[i]/10)+'%';
        el(key).value=String(display[i]);
        el(key).setAttribute('aria-valuetext',pct);
        el(key+'-value').textContent=pct;
        el('e'+key).value=String(Number(p[i].toFixed(13)));
      });
      el('validation').textContent='Enter three numbers from 0 to 1 that sum to 1.';
      el('validation').dataset.invalid='false';
      for (const key of Object.keys(EXAMPLES)) el(key).setAttribute('aria-pressed',String(key===example));
      el('soft').setAttribute('aria-pressed',String(active==='soft_tree'));
      el('hard').setAttribute('aria-pressed',String(active==='hard_tree'));
      if (lastSurface!==active) {
        el('surface').innerHTML=surface(root);
        lastSurface=active;
      }
      el('marker').innerHTML=marker(p);
      el('mode').textContent=active==='soft_tree'?'Soft targets':'Hard targets';
      el('diagram').innerHTML=diagram(root,trace.branch);
      el('answer').dataset.answer=trace.label;
      el('answer').textContent=LABELS[trace.label];
      el('leaf').textContent=trace.count+' of '+model.n+' development rows reached this leaf.';
      el('steps').innerHTML=trace.steps.map((s,i)=>'<li><div><b>'+s.feature+'</b><code>'+
        traceText(s)+'</code></div><span>'+(s.left?'← Left':'Right →')+'</span></li>').join('');
      const first=trace.steps[0];
      let explanation=SYMBOLS[first.feature]+' '+(first.left?'is at or below':'is above')+
        ' the first cutoff. Equal values always go left. ';
      if (example==='boundary' && active==='soft_tree') explanation='N equals the first cutoff exactly. The tree takes the left branch. ';
      if (example==='shift' && active==='soft_tree') explanation='Moving one percentage point from no to yes crosses the first cutoff. ';
      el('explanation').textContent=explanation+'Here max(Y, N) means the larger of yes and no.';
      const same=Object.values(result.answers).filter(x=>x===trace.label).length;
      el('agreement').textContent=same+' of 5 choose '+trace.label;
      el('decisions').innerHTML=Object.entries(result.answers).map(([key,label])=>
        '<div class="'+(active===key?'active':'')+'"><b>'+TITLES[key]+'</b><strong data-answer="'+label+'">'+LABELS[label]+
        '</strong><small>'+details[key]+'</small></div>').join('');
      compare();
    }
    function timing() {
      const data=TIMES[el('batch').value];
      el('times').innerHTML=Object.entries(TITLES).map(([key,label],i)=>
        '<div class="'+(key===active?'selected':key)+'">'+label+'<span><i style="width:'+(100*data[i]/8).toFixed(3)+
        '%"></i></span><strong>'+data[i].toFixed(3)+' µs</strong></div>').join('');
      el('timing-note').textContent='The direct rule took '+data[0].toFixed(3)+' µs per row. The selected '+
        TITLES[active].toLowerCase()+' took '+data[active==='soft_tree'?3:4].toFixed(3)+' µs.';
    }
    for (const name of Object.keys(EXAMPLES)) el(name).addEventListener('click',()=>update(EXAMPLES[name],name));
    for (const name of ['soft','hard']) el(name).addEventListener('click',()=>{
      active=name+'_tree';update(p,example);timing();
    });
    ranges.forEach((key,i)=>el(key).addEventListener('input',()=>update(slider(p,i,Number(el(key).value)/1000))));
    el('manual').addEventListener('submit',event=>{
      event.preventDefault();
      let value;
      try {
        value=triple(ranges.map(key=>{
          const s=el('e'+key).value.trim();
          return s===''?NaN:Number(s);
        }));
      } catch (err) {
        el('validation').dataset.invalid='true';
        el('validation').textContent=err.message+' The previous result is still displayed.';
        return;
      }
      update(value);
      el('validation').textContent='Applied. The map and decision path have updated.';
    });
    const map=el('simplex');
    function move(event) {
      const pt=map.createSVGPoint();pt.x=event.clientX;pt.y=event.clientY;
      const svg=pt.matrixTransform(map.getScreenCTM().inverse());
      update(fromXY(svg.x,svg.y));
    }
    map.addEventListener('pointerdown',e=>{
      if (e.button!==0) return;
      map.setPointerCapture(e.pointerId);move(e);
    });
    map.addEventListener('pointermove',e=>{if (map.hasPointerCapture(e.pointerId)) move(e);});
    el('batch').addEventListener('change',timing);
    el('bits').value='2';
    el('refine').checked=true;
    for (const id of ['bits','refine']) el(id).addEventListener('change',compare);
    for (const id of ['aligned','uniform']) el(id).addEventListener('click',()=>{
      aligned=id==='aligned';compare();
    });
    for (const id of ['flip','residual']) el(id).addEventListener('click',()=>{
      aligned=id==='residual';
      el('bits').value='2';
      el('refine').checked=aligned;
      if (aligned) update([.001,.8,.199]);
      else update(EXAMPLES.shift,'shift');
    });
    update(p,example);
    timing();
    el('app').hidden=false;
    el('loading').hidden=true;
    if (typeof location !== 'undefined' && location.hash && typeof document !== 'undefined') {
      const anchor = document.getElementById(location.hash.slice(1));
      if (anchor && anchor.scrollIntoView) anchor.scrollIntoView({block: 'start'});
    }
  }

  if (typeof module!=='undefined' && module.exports) {
    module.exports={validate,walk,evaluate,slider,triple,regions,fromXY,xy,percentages,traceText,
      surface,marker,diagram,mount,EXAMPLES,TIMES,compression,REPLAY};
    return;
  }
  fetch('./evidence/v12_student_tree.json',{credentials:'omit',mode:'same-origin',referrerPolicy:'no-referrer'})
    .then(response=>{if (!response.ok) throw new Error('Unavailable');return response.json();})
    .then(validate).then(model=>mount(model,document)).catch(()=>{
      document.getElementById('loading').textContent='The tree could not be loaded. Open this page from the published site or a local web server and reload.';
    });
})();
