"""Read-only, checksum verified retrieval of open spatial imaging files from Zenodo."""
import sys, hashlib, json, time
from pathlib import Path
import requests
DIR=Path("data/v5")
FILES={"nt":("14290163","nt_preprocessed.h5ad"), "crc":("13901180","single_cell_phenotypes_and_coordinates.csv"),
       "spain":("14290163","spain_preprocessed.h5ad"), "stanford":("14290163","stanford_preprocessed.h5ad")}
def digest(p,algo="sha256"):
    h=hashlib.new(algo)
    with open(p,"rb") as f:
        for buf in iter(lambda:f.read(1048576),b""):h.update(buf)
    return h.hexdigest()
def fetch(k):
    DIR.mkdir(parents=True,exist_ok=True)
    rec,name=FILES[k]
    dst=DIR/name
    resp=requests.get('https://zenodo.org/api/records/'+rec,timeout=(12,50))
    resp.raise_for_status()
    obj=next(r for r in resp.json()["files"] if r["key"]==name)
    size=obj['size']
    algo,h=obj['checksum'].split(':')
    print(k,size,algo,h,flush=True)
    if not dst.exists():
        tmp=dst.with_suffix(".part")
        for i in range(6):
            offset=tmp.stat().st_size if tmp.exists() else 0
            if offset==size:break
            try:
                url='https://zenodo.org/api/records/'+rec+'/files/'+name+'/content'
                if i%2:url='https://zenodo.org/records/'+rec+'/files/'+name+'?download=1'
                with requests.get(url,headers={"Range":f"bytes={offset}-"} if offset else {},stream=True,timeout=(20,90)) as r:
                    r.raise_for_status()
                    if r.status_code==206 and not r.headers.get('Content-Range','').startswith('bytes '+str(offset)+'-'):raise ValueError("partial offset")
                    with tmp.open("ab" if r.status_code==206 else "wb") as f:
                        for buf in r.iter_content(524288):
                            if f.tell()+len(buf)>size:raise ValueError("excess size")
                            f.write(buf)
                            if f.tell()%(32*1024**2)==0:print(k,f.tell(),flush=True)
            except requests.RequestException as err:
                print(str(err)[:180],flush=True)
                time.sleep(3*(i+1))
        if tmp.stat().st_size!=size or digest(tmp,algo)!=h:raise ValueError("bad download "+name)
        tmp.replace(dst)
    if dst.stat().st_size!=size or digest(dst,algo)!=h:raise ValueError("bad source")
    print(k,digest(dst),flush=True)
if __name__=="__main__":
    for label in sys.argv[1:]:fetch(label)
