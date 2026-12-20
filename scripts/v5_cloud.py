"""Cross-platform routing regression. No data or models are written to the repository by CI."""
import http.client, json, time, os, hashlib, sys, statistics, platform
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def encode(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':')).encode('utf8')
def unpack():
    if __name__!='__main__':raise RuntimeError()
    sys.path.insert(0,str(ROOT))
    import edge
    rows=json.loads((ROOT/'tests/edge_holdout.json').read_bytes())
    # Historical experiment permutation
    import random
    random.Random(347).shuffle(rows)
    assert len(rows)==100
    return dict(rubric=edge.SYSTEM,params=edge.OPTIONS,labels=list(edge.LABELS),
        examples=[r['question'] for r in rows],cue=[edge.hint(r['question']) for r in rows])
def api(path,data=None):
    c=http.client.HTTPConnection('127.0.0.1',11434,timeout=120)
    try:
        c.request('GET' if data is None else 'POST','/api/'+path,None if data is None else encode(data),{'Content-Type':'application/json'})
        r=c.getresponse()
        if r.status!=200:raise ValueError(r.status)
        return json.loads(r.read(65536))
    finally:c.close()
def run(k):
    name='qwen2.5:'+k
    path=ROOT/'tests/v5_cloud_inputs.json'
    config=json.loads(path.read_bytes())
    sha=hashlib.sha256(path.read_bytes()).hexdigest()
    expected={'3b':'357c53fb659c5076de1d65ccb0b397446227b71a42be9d1603d46168015c9e4b',
              '7b':'845dbda0ea48ed749caafd9e6037047aa19acfcfd82e704d7ca97d631a0b697e'}[k]
    model=next(m for m in api('tags')['models'] if m['name']==name)
    assert model['digest']==expected,(model['digest'],expected)
    labels=config['labels']
    def single(q):
        a=time.perf_counter_ns()
        t=api('generate',dict(model=name,system=config['rubric'],prompt=q,
              format={'type':'string','enum':labels},stream=False,keep_alive="5m",options=config['params']))
        ms=round((time.perf_counter_ns()-a)*1e-6,3)
        y=json.loads(t['response'])
        assert t['done'] and y in labels
        return labels.index(y),ms
    _,startup=single("Will this spatial pattern repeat in the hidden core?")
    active=api('ps')['models'][0]
    print('Loaded model',active,flush=True)
    assert active['name']==name and active['digest']==expected and active['context_length']==1024
    # /api/tags identifies the manifest, /api/ps may expose the local engine's identifier.
    assert next(m['digest'] for m in api('tags')['models'] if m['name']==name)==expected
    base=dict(model=name,sha256=expected,size=model['size'],ram=active['size'],ollama=api('version')['version'],
              start_ms=startup,fixture=sha,cores=os.cpu_count(),arch=platform.machine(),reported_vram=active['size_vram'],
              run=os.environ.get('GITHUB_RUN_ID'),revision=os.environ.get('GITHUB_SHA'))
    # Independent requests, with and without cue-based short circuit. Never read expected labels.
    for branch in ['all','fallback']:
        ids=[];times=[]
        for i,q in enumerate(config['examples']):
            if branch=='fallback' and config['cue'][i] is not None:continue
            label,ms=single(q)
            ids.append(label)
            times.append(ms)
        out=dict(**base,branch=branch,ids=ids,ms=times)
        val=encode(out).decode()
        print('FCROUTE '+val,flush=True)
        if os.environ.get('GITHUB_ACTIONS')=='true':
            print('::notice title=Fourth Core '+k+' '+branch+'::'+val,flush=True)
    api('generate',dict(model=name,stream=False,keep_alive=0))
if __name__=='__main__':
    if sys.argv[1]=='prepare':
        target=ROOT/'tests/v5_cloud_inputs.json'
        target.write_bytes(encode(unpack())+b'\n')
        print(hashlib.sha256(target.read_bytes()).hexdigest())
    else:run(sys.argv[1])
