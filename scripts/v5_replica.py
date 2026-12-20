"""Rebuild V5 eight-slot forecasts from original cell tables and three JSON models.

python -B scripts/v5_replica.py --data data/v5 --models results nt crc spain stanford

The program only reads local files. It emits aggregate counts on stdout, without
an atlas, intermediate cache, training code or expected results.
"""
import argparse
from collections import defaultdict
import hashlib
import json
from pathlib import Path

import h5py
import numpy as np
import pandas as pd
from scipy.spatial import KDTree
from scipy.special import expit

FILES = {
    "nt": ("nt_preprocessed.h5ad", "a51e25be5ab306a71ebaeded7ad7cfed1e4328c7c30822766f0b432a2cdd96dc"),
    "crc": ("single_cell_phenotypes_and_coordinates.csv",
            "215477b7f628b96121ea8be4874a62157f3506f2937b7fb9e9b5a336fca60a53"),
    "spain": ("spain_preprocessed.h5ad", "8f0a84403da1b536129bd7a02bf1e28fa6337597f4173fc94d9ccfd36eb338d9"),
    "stanford": ("stanford_preprocessed.h5ad", "b6bcf96598cbecb2a0ae8842109e13a33d35c09163391f7f604f1c0733fbb11f"),
}
CLASSES = ["B", "CD4", "CD8", "Tumor", "Stroma"]
LEFT, RIGHT = np.triu_indices(len(CLASSES))
PAIR = [CLASSES[i]+"_"+CLASSES[j] for i, j in zip(LEFT, RIGHT)]
SAME = LEFT == RIGHT
CRC = {"B cell":0, "CD4 T cell":1, "CD8 T cell":2, "Epithelial/Tumor":3,
       "P53+ Tumor":3, "Proliferative Tumor":3, "Stromal":4}
QUICHE = {"B":0, "CD4T":1, "CD8T":2, "Fibroblast":4, "CAF":4,
          **{f"Cancer_{i}":3 for i in range(1,5)}}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def column(dataset):
    """Decode categorical H5AD columns without loading the expression matrix."""
    if isinstance(dataset, h5py.Group):
        return pd.Categorical.from_codes(dataset["codes"][:], column(dataset["categories"]))
    return dataset.asstr()[:] if dataset.dtype.kind in "SO" else dataset[:]


def read_h5(path):
    with h5py.File(path, "r") as h:
        obs = h["obs"]
        cols = {"owner":"Patient_ID", "field":"fov", "label":"cell_cluster"}
        if "Tissue_ID" in obs:
            cols["tissue"] = "Tissue_ID"
        frame = pd.DataFrame({dst:column(obs[src]) for dst,src in cols.items()})
        for key, expected in (("BiopsyPhase","Baseline"), ("Timepoint","Primary")):
            if key in obs:
                require(set(column(obs[key])) == {expected}, "Unexpected biopsy phase")
        if "Study" in obs:
            sites = pd.Series(column(obs["Study"])).groupby(frame.owner, observed=True)
            require(sites.nunique().eq(1).all(), "Ambiguous owner across sites")
        spatial = obs if "centroid-0" in obs else h["obsm/spatial"]
        if isinstance(spatial, h5py.Group):
            if spatial.name != obs.name and "_index" in spatial:
                for j in range(0,len(frame),50000):
                    sl = slice(j,j+50000)
                    require(np.array_equal(obs["_index"][sl], spatial["_index"][sl]),
                            "Coordinate index mismatch")
            frame["x"],frame["y"] = spatial["centroid-0"][:],spatial["centroid-1"][:]
        else:
            require(spatial.shape == (len(frame),2), "Expected planar coordinates")
            frame[["x","y"]] = spatial[:]
        require(len(frame) == h["X"].shape[0], "Unexpected row count")
        return frame


def read_table(path, crc):
    if crc:
        names = {"Metadata":"field", "alt_identifier":"owner", "cell_type":"label",
                 "AreaShape_Center_X":"x", "AreaShape_Center_Y":"y"}
        frame = pd.read_csv(path, usecols=[*names,"batch","ObjectNumber"])
        frame = frame.loc[frame.batch == "Cancer"].rename(columns=names)
        require(not frame.duplicated(["field","ObjectNumber"]).any(), "Repeated cell identifier")
    else:
        frame = read_h5(path)
    if "tissue" not in frame:
        frame["tissue"] = frame.owner
    require(not frame[["tissue","owner","field","label"]].isna().any().any(),
            "Missing grouping or class information")
    labels = pd.Categorical(frame.label)
    mapping = CRC if crc else QUICHE
    # Class 5 contains all other labeled cells. They still take neighbor slots.
    cls = np.array([mapping.get(k,5) for k in labels.categories], dtype=np.int32)[labels.codes]
    require(set(range(5)) <= set(np.unique(cls)), "Incomplete class map")
    return frame, cls


def donor_groups(frame, coords):
    """Pick one tissue per donor and at most four naturally occurring fields."""
    studies = defaultdict(lambda: defaultdict(list))
    people = pd.factorize(frame.owner)[0]
    tissues = pd.factorize(frame.tissue)[0]
    for name, rows in frame.groupby("field", observed=True, sort=False).indices.items():
        i = rows[0]
        require(np.all(people[rows]==people[i]) and np.all(tissues[rows]==tissues[i]),
                "Field has multiple owners")
        if len(rows)>=22 and np.isfinite(coords[rows]).all():
            studies[people[i]][str(frame.tissue.iloc[i])].append((str(name),rows))
    for tissues_by_name in studies.values():
        chosen = min(tissues_by_name, key=lambda t:(-len(tissues_by_name[t]),t))
        fields = sorted(tissues_by_name[chosen], key=lambda f:f[0])
        if len(fields)>=2:
            yield [rows for _,rows in fields[:4]]


def neighbors(xy):
    """Directed nearest neighbors, excluding self, resolving ties by source row."""
    tree = KDTree(xy)
    distance, ids = tree.query(xy, k=22)
    distance[ids == np.arange(len(xy))[:,None]] = np.inf
    rank = np.lexsort((ids, distance), axis=1)
    boundary = np.take_along_axis(distance,rank[:,19:21],axis=1)
    nearest = np.take_along_axis(ids,rank[:,:20],axis=1)
    # Resolve all ties beyond the finite query window, including duplicates.
    for i in np.flatnonzero(boundary[:,0] == boundary[:,1]):
        candidates = np.asarray(tree.query_ball_point(xy[i],boundary[i,0]+1e-8))
        candidates = candidates[candidates != i]
        squared = np.sum((xy[candidates]-xy[i])**2,axis=1)
        nearest[i] = candidates[np.lexsort((candidates,squared))[:20]]
    require(not np.any(nearest == np.arange(len(xy))[:,None]), "Self edge")
    return nearest


def tile_reference(xy, cls, nn):
    """Expected counts under random reassignment within each of sixteen tiles."""
    grid = np.floor(4*(xy-xy.min(0))/(1+np.ptp(xy,axis=0))).astype(int)
    tile = grid[:,0]+4*grid[:,1]
    counts = np.bincount(6*tile+cls,minlength=96).reshape(16,6)
    n = counts.sum(1)
    p = counts / np.maximum(n[:,None],1)
    edges = 16*tile[:,None]+tile[nn]
    flow = np.bincount(edges.ravel(),minlength=256).reshape(16,16)
    # Start with independent draws. Within one tile, endpoints are distinct,
    # so the diagonal flows need a finite-population correction.
    weight = flow.diagonal()/np.maximum(n-1,1)
    weighted = weight[:,None]*p
    null = p.T @ flow @ p + p.T @ weighted - np.diag(weighted.sum(0))
    require(np.isclose(null.sum(),nn.size) and null.min()>-1e-7, "Invalid tile expectation")
    return np.maximum(null[LEFT,RIGHT] + (~SAME)*null[RIGHT,LEFT],0)


def field_summary(xy, cls):
    n = len(xy)
    nn = neighbors(xy)
    freq = np.bincount(cls,minlength=6)
    # Expected number of unordered labels among directed k-neighbor links.
    opportunities = (freq[LEFT]*(freq[RIGHT]-SAME)) * np.where(SAME,1,2)
    data = {"counts":freq[:5], "n":n}
    for k, name in ((5,"tight"),(10,"field"),(20,"wide")):
        a,b = cls[:,None],cls[nn[:,:k]]
        code = 6*np.minimum(a,b)+np.maximum(a,b)
        observed = np.bincount(code.ravel(),minlength=36)[6*LEFT+RIGHT]
        expected = k*opportunities/(n-1)
        data[name] = np.log2((observed+.5)/(expected+.5))
        if k==10:
            data["expected"], data["observed"] = expected,observed
            local = tile_reference(xy,cls,nn[:,:k])
            data["tile"] = np.log2((observed+.5)/(local+.5))
    return data


def forecast(visible, model):
    """Score only the supplied fields. Coefficients already use natural units."""
    require(len(visible)==model["inputs"], "Wrong model for visible field count")
    def stack(key):
        return np.stack([v[key] for v in visible])

    e, effect, counts, n = stack("expected"), stack("field"), stack("counts"), stack("n")
    fractions = counts/n[:,None]
    low = np.minimum(fractions[:,LEFT],fractions[:,RIGHT])
    high = np.maximum(fractions[:,LEFT],fractions[:,RIGHT])
    valid = (e>=5) & (effect!=0)
    reliability = e/(5+e)
    magnitude = np.clip(np.log((e+.5)/5.5),-3,6)
    def avg(values):
        return np.mean(values,axis=0)

    def peers(values):
        return (values.sum(1,keepdims=True)-values)/14

    sign = avg(np.sign(effect)*reliability)
    feat = dict(zip(PAIR,np.eye(15)))
    feat.update(available=avg(valid),positive=avg(valid & (effect>0)),matched=SAME,
                links=avg(reliability),density=avg(np.log(n)),log_support=avg(magnitude),
                min_support=magnitude.min(0),low_fraction=avg(np.sqrt(low)),
                high_fraction=avg(np.sqrt(high)),missing=avg(low==0),dispersion=magnitude.std(0),
                sign=sign,agreement=abs(sign))
    for key in ("field","tile","tight","wide"):
        weighted = reliability*np.tanh(stack(key))
        feat[key],feat[key+"_abs"] = avg(weighted),avg(abs(weighted))
    peer_valid,peer_weight = peers(valid.astype(float)),peers(reliability)
    immune = avg(counts[:,:3].sum(1)/n)
    strength = avg(peers(reliability*np.tanh(abs(effect))))
    feat.update(peer_support=avg(peer_valid),immune=immune,fibro_stroma=avg(fractions[:,4]),
                peer_strength=strength,within_support=avg(peer_weight*reliability),
                partial_vs_global=avg(peer_weight*(1-reliability)),immune_signal=immune*feat["field"],
                selective_support=(1-avg(peer_valid))*feat["available"],
                large_scarce=avg((magnitude<0)*peer_weight),sign_context=strength*sign,
                scale_support=avg(peer_valid*magnitude))
    require(list(feat)==model["names"], "Model feature schema mismatch")
    x = np.column_stack(np.broadcast_arrays(*feat.values()))
    require(np.isfinite(x).all(), "Nonfinite feature")
    def head(name):
        intercept, *weights = model[name]
        return expit(intercept + x @ weights)

    support, positive = head("support"), head("direction")
    enriched,depleted = support*positive,support*(1-positive)
    best = np.argsort(-np.maximum(enriched,depleted),kind="stable")[:8]
    return best, enriched[best]>=depleted[best]


def replicate(source, directory, models):
    filename, reference = FILES[source]
    path = directory/filename
    sha = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda:stream.read(1024*1024), b""):
            sha.update(chunk)
    require(sha.hexdigest()==reference, "Raw data checksum mismatch")
    frame, classes = read_table(path,source=="crc")
    xy = frame[["x","y"]].to_numpy(dtype=float)
    totals = {}
    records = defaultdict(list)
    for rows in donor_groups(frame,xy):
        k = len(rows)
        out = totals.setdefault(k,dict(n_people=0,n_fields=0,cells=0,correct=0,wrong=0,uncheckable=0))
        out["n_people"] += 1
        out["n_fields"] += k
        out["cells"] += sum(map(len,rows))
        fields = [field_summary(xy[r],classes[r]) for r in rows]
        rotations = []
        for i in range(k):
            pairs, signs = forecast(fields[:i]+fields[i+1:],models[k-1])
            target = fields[i]
            e = target["expected"][pairs]
            o = target["observed"][pairs]
            eligible = (e>=5) & (o!=e)
            correct = eligible & ((o>e)==signs)
            # Keep field order and the original ranking. Never log individual rows.
            rotations.append([len(rows[i]),target["observed"].astype(int).tolist(),
                              pairs.tolist(),signs.astype(int).tolist(),
                              np.where(eligible,o>e,2).astype(int).tolist()])
            out["correct"] += int(correct.sum())
            out["wrong"] += int((eligible & ~correct).sum())
            out["uncheckable"] += int((~eligible).sum())
        records[k].append(json.dumps(rotations,separators=(",",":")))
    for k, out in sorted(totals.items()):
        require(len(set(records[k]))==len(records[k]), "Expected distinct donor blocks")
        out["ranked_sha256"]=hashlib.sha256("\n".join(sorted(records[k])).encode()).hexdigest()
        require(out["n_people"]*k==out["n_fields"] and
                out["correct"]+out["wrong"]+out["uncheckable"]==8*out["n_fields"], "Slot count")
        print("REPLICA "+json.dumps(dict(source=source,fields_per_person=k,**out)), flush=True)


def main():
    cmd = argparse.ArgumentParser(description=__doc__)
    cmd.add_argument("--data",type=Path,default=Path("data/v5"))
    cmd.add_argument("--models",type=Path,default=Path("results"))
    cmd.add_argument("sources",nargs="*",metavar="SOURCE",help="nt, crc, spain or stanford")
    args = cmd.parse_args()
    sources = args.sources or list(FILES)
    if len(set(sources))!=len(sources) or not set(sources)<=set(FILES):
        cmd.error("Pass each source once from nt, crc, spain, stanford.")
    models = {m:json.loads((args.models/f"v5_model_{m}.json").read_bytes()) for m in (1,2,3)}
    for source in sources:
        replicate(source,args.data,models)


if __name__ == "__main__":
    main()
