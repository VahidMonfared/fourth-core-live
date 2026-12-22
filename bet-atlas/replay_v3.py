"""Read-only replay of the published BET assignment tables, Python 3.8+.

Place this file beside results.zip or an extracted results/ directory and run
    python replay_v3.py
To select a different archive or extraction root, pass its path as argument.
Only the standard library is needed. No downloads, fitting or file extraction.
These checks start at saved predictions and verify internal reproducibility.
They cannot validate sample annotation, feature discovery or clinical efficacy.
"""
import csv
import io
import sys
from collections import defaultdict
from itertools import permutations, product
from math import fsum, isclose
from pathlib import Path
from zipfile import ZipFile

PAIR = 'HEXIM1 - METTL18'


def locate():
    if len(sys.argv) > 1:
        return Path(sys.argv[1]).expanduser().resolve()
    here = Path(__file__).resolve().parent
    for folder in (here, Path.cwd(), here.parent):
        if (folder / 'results.zip').is_file():
            return folder / 'results.zip'
        if (folder / 'results/v3/compare_predictions.csv').is_file():
            return folder
    raise SystemExit('Supply results.zip or the parent directory of results/.')


def check(a, b, where=''):
    if not isclose(float(a), float(b), abs_tol=2e-9, rel_tol=2e-9):
        raise ValueError('{} expected {}, got {}'.format(where, b, a))


def avg(values):
    seq = list(values)
    return fsum(seq) / len(seq)


def groups(rows, *keys):
    result = defaultdict(list)
    for row in rows:
        result[tuple(row[k] for k in keys)].append(row)
    return result


def adjust(ps, method):
    # Step-down Holm or step-up Benjamini-Hochberg, with the original order restored.
    order = sorted(range(len(ps)), key=ps.__getitem__)
    adj = [0.] * len(ps)
    if method == 'Holm':
        value = 0.
        for j, i in enumerate(order):
            value = max(value, ps[i] * (len(ps)-j))
            adj[i] = min(1., value)
    else:
        value = 1.
        for j, i in enumerate(reversed(order)):
            value = min(value, ps[i]*len(ps)/(len(ps)-j))
            adj[i] = value
    return adj


def pdx(read):
    rows = read('compare_predictions')
    check(len(rows), 23*48)
    by_id = {(r['model'],r['gsm']): r for r in rows}
    check(len(by_id), len(rows))
    vals = {}
    for r in rows:
        if r['held_out'] != r['pdx']:
            raise ValueError('PDX fold mismatch')
        call, y = int(r['call']), int(r['y'])
        check(call, float(r['margin'])>0)
        check(y, r['arm'] in ('BET','COMBO'))
        t = float(by_id['RF teacher',r['gsm']]['score'])
        check(t, r['teacher'])
        r['accuracy'] = int(call==y)
        r['teacher_agreement'] = int(call==(t>.5))
        if r['score']:
            r['teacher_mae'] = abs(float(r['score'])-t)
            r['brier'] = (float(r['score'])-y)**2
    for (m,p), block in groups(rows,'model','pdx').items():
        check(len(block),12)
        for key in ('accuracy','teacher_agreement','teacher_mae','brier'):
            if key in block[0]:
                vals.setdefault((key,m),{})[p] = avg(r[key] for r in block)
    summary = read('compare_summary')
    check(len(summary),69)
    for s in summary:
        m, bg = s['model'], s['background']
        block = [r for r in rows if r['model']==m and bg in ('ALL',r['background'])]
        # TN, FP, FN, TP relative to treatment assignment.
        cm = [0]*4
        for r in block:
            cm[2*int(r['y'])+int(r['call'])] += 1
        tn, fp, fn, tp = cm
        check(tn+tp,s['correct'],m)
        check(tp/(tp+fn),s['sensitivity'],m)
        check(tn/(tn+fp),s['specificity'],m)
        for key in ('accuracy','teacher_agreement','teacher_mae','brier'):
            if s[key]:
                check(avg(r[key] for r in block),s[key],m)
        if bg=='ALL' and m in ('RF teacher','Oblique student','Dual readout'):
            print('  {} vs assignment [TN FP FN TP] {}'.format(m, cm))
            if m!='RF teacher':
                relative=[0]*4
                for r in block:
                    relative[2*int(float(r['teacher'])>.5)+int(r['call'])]+=1
                check((relative[0]+relative[3])/len(block),s['teacher_agreement'])
                print('  {} vs RF calls [TN FP FN TP] {}'.format(m,relative))
    print('PASS  PDX held-out splits, confusion matrices and teacher agreement')
    shap = groups(read('shap_values'),'model','gsm')
    labels = {'teacher':'RF teacher','student':'Oblique student','panel':'Panel student',
              'screen':'Screen student','network':'Neural net'}
    check(len(shap),240)
    for (name,gsm),block in shap.items():
        base = float(block[0]['base'])
        score = base + fsum(float(r['shap']) for r in block)
        check(score, by_id[labels[name],gsm]['score'],gsm)
        for r in block:
            check(base,r['base'])
            check(score,r['score'])
    print('PASS  SHAP base plus feature contributions for 240 archived outputs')
    return vals


def balanced(rows,cut):
    return avg(avg((float(r['margin'])>cut)==bool(y) for r in rows if int(r['y'])==y)
               for y in (0,1))


def external(read,new,gaps):
    rows = read('holdout_predictions' if new else 'compare_external_predictions')
    check(len(rows),12*(20 if new else 96))
    for r in rows:
        if new:
            r.update(time=r['hours']+'hrs',contrast='BET-CTRL')
            check(r['int_call'],float(r['int_margin'])>0)
            check(r['int_call'],r['call'])
        else:
            r.update(gsm=r['geo_accession'],set='CRC' if r['tissue']=='Colorectal Carcinoma' else 'other')
        check(r['call'],float(r['margin'])>0)
    contrasts=[]
    for (m,study,line,tm,bg),block in groups(rows,'model','study','line','time','contrast').items():
        a,b = [[r for r in block if int(r['y'])==y] for y in (1,0)]
        check(len(a),len(b))
        dif = [float(i['margin'])-float(j['margin']) for i in a for j in b]
        auc = avg(1 if x>0 else .5 if x==0 else 0 for x in dif)
        # One known comparator is removed before scoring every other sample.
        ref = avg(balanced([r for r in block if r!=anchor],float(anchor['margin'])+gaps[m])
                  for anchor in b)
        contrasts.append(dict(model=m,study=study,line=line,set=block[0]['set'],
                              accuracy=balanced(block,0),reference_ba=ref,auc=auc))
    summary = read('holdout_summary' if new else 'compare_reference')
    check(len(summary),48 if new else 60)
    for s in summary:
        m,study = s['model'],s['study']
        select = [r for r in contrasts if r['model']==m and
                  (study in ('ALL',r['study']) or study==r['set']) and
                  (not new or s['set']==r['set'])]
        lines = groups(select,'line')
        check(len(lines),s['n_lines'])
        for key,target in [('accuracy','raw_line_ba'),('reference_ba','reference_line_ba')]:
            check(avg(avg(r[key] for r in block) for block in lines.values()),s[target],m)
        if new:
            check(avg(r['auc'] for r in select),s['mean_auc'])
            check(avg(r['accuracy'] for r in select)*int(s['n']),s['correct'])
        if m==PAIR and study=='ALL':
            print('  {} on {} {} lines, raw {:.2%}, matched {:.2%}'.format(
                PAIR,'additional CRC' if new else 'earlier mixed',len(lines),
                float(s['raw_line_ba']),float(s['reference_line_ba'])))
    print('PASS  Raw and matched-reference balanced accuracy, equal line weights')
    if new:
        rows = [r for r in rows if r['set']=='CRC']
        contrasts = [r for r in contrasts if r['set']=='CRC']
    return rows,contrasts


def cluster_table(contrasts,unit):
    table={}
    for (m,c),block in groups(contrasts,'model',unit).items():
        for key in ('accuracy','reference_ba','auc'):
            table.setdefault((key,m),{})[c]=avg(r[key] for r in block)
    return table


def paired(read,contrasts,internal=None):
    new = internal is None
    tables = {'line':cluster_table(contrasts,'line'),'study':cluster_table(contrasts,'study')}
    if not new:
        # Earlier studies weight lines equally within a study, then studies equally.
        per_line = []
        for (m,s,l),v in groups(contrasts,'model','study','line').items():
            per_line.append(dict(model=m,study=s,**{k:avg(r[k] for r in v)
                                  for k in ('accuracy','reference_ba','auc')}))
        tables = {'PDX':internal,'External line':tables['line'],
                  'External study':cluster_table(per_line,'study'),
                  'CRC line':cluster_table([r for r in contrasts if r['set']=='CRC'],'line')}
    tests = read('holdout_paired' if new else 'compare_paired')
    check(len(tests),24 if new else 261)
    ps = []
    for s in tests:
        table=tables[s['unit' if new else 'scope']]
        m=s['model']
        k=s.get('metric','reference_ba')
        ref=s.get('baseline',m+' raw')
        a=table[k,m]
        b=table['accuracy',ref[:-4]] if ref.endswith(' raw') else table[k,ref]
        d=[a[i]-b[i] for i in sorted(a)]
        check(avg(d),s['difference'])
        check(2**len(d),s['n_patterns'])
        # Every sign assignment is included. Two tails, including ties.
        tail=sum(abs(sum(z*v for z,v in zip(seq,d)))>=abs(sum(d))-1e-10
                 for seq in product((-1,1),repeat=len(d)))
        ps.append(tail/2**len(d))
        check(ps[-1],s['p_exact'],str(s))
    for row,h,q in zip(tests,adjust(ps,'Holm'),adjust(ps,'BH')):
        check(h,row['p_Holm'])
        if not new:
            check(q,row['q_BH'])
    print('PASS  {} paired sign-flip tests and Holm adjustments'.format(len(tests)))


def reserved_controls(read,earlier,additional,gaps):
    tests=read('control_permutation')
    check(len(tests),20)
    ps=[]
    for s in tests:
        old=s['cohort']=='earlier'
        m=s['model']
        chosen=[r for r in (earlier if old else additional) if r['model']==m
                and r['contrast']=='BET-CTRL' and (r['study'],r['time'])!=('GSE112282','24hrs')]
        totals=[0.]
        count=0
        offdiag=0.
        for block in groups(chosen,'study','time').values():
            lines=groups(block,'line')
            n=len(lines)
            if n<2:
                continue
            count+=n
            anchors=[sorted([r for r in v if r['y']=='0'],key=lambda r:r['gsm'])[int(s['control_index'])-1]
                     for v in lines.values()]
            matrix=[]
            for i,v in enumerate(lines.values()):
                target=[r for r in v if r!=anchors[i]]
                matrix.append([balanced(target,float(a['margin'])+gaps[m]) for a in anchors])
                offdiag+=avg(z for j,z in enumerate(matrix[-1]) if j!=i)
            scores=[sum(matrix[i][j] for i,j in enumerate(p)) for p in permutations(range(n))]
            totals=[a+b for a in totals for b in scores]
        check(len(totals),86400 if old else 4)
        check(len(totals),s['permutations'])
        check(count,s['study_lines'])
        check(totals[0]/count,s['matched'])
        check(offdiag/count,s['mismatched_mean'])
        check(avg(totals)/count,s['all_matches_mean'])
        tail=sum(x>=totals[0]-1e-10 for x in totals)
        ps.append(tail/len(totals))
        check(ps[-1],s['fraction_at_least_observed'])
        if old and m==PAIR:
            print('  {} control {} gave {}/86,400 pairings at least as good as the matched pairing'.format(
                PAIR,s['control_index'],tail))
    for s,q in zip(tests,adjust(ps,'BH')):
        check(q,s['BH_secondary20'])
    print('PASS  5! x 6! earlier and 2! x 2! additional control assignments per rule and reserve.')
    print('These counts reassign reserved controls within studies. They do not count independent samples.')


def ec50(read):
    samples=groups(read('transfer_samples',2),'line')
    links=read('ec50_link',2)
    tests=read('ec50_tests',2)
    check(len(links),6)
    check(len(tests),5)
    def ranks(a):
        # The six lines have distinct values for each of the archived scores.
        check(len(set(a)),6)
        return [sorted(a).index(x) for x in a]
    y=ranks([-float(r['relative_ec50_uM']) for r in links])
    nulls=[]
    ps=[]
    for s in tests:
        k=s['score']
        vals=[]
        for line in links:
            v=samples[line['line'],]
            t,c=[avg(float(r[k]) for r in v if r['arm']==arm) for arm in ('JQ1','DMSO')]
            check(t-c,line[k])
            vals.append(t-c)
        x=ranks(vals)
        null=[1-sum((a-b)**2 for a,b in zip(x,p))/35 for p in permutations(y)]
        check(null[0],s['rho_sensitivity'])
        ps.append(avg(abs(v)>=abs(null[0])-1e-10 for v in null))
        check(ps[-1],s['p_exact'])
        nulls.append(null)
    maxima=[max(map(abs,row)) for row in zip(*nulls)]
    for s,p,q in zip(tests,nulls,adjust(ps,'BH')):
        check(q,s['q_BH_5'])
        check(avg(v>=abs(p[0])-1e-10 for v in maxima),s['p_max_absolute_rho_5'])
    print('PASS  Six line-level EC50 links, five Spearman correlations and 720 permutations')


def main():
    path=locate()
    archive=ZipFile(path) if path.is_file() else None
    def read(name,version=3):
        key='results/v{}/{}.csv'.format(version,name)
        data=archive.read(key) if archive else (path/key).read_bytes()
        return list(csv.DictReader(io.StringIO(data.decode('utf-8-sig'))))
    try:
        print('Checking',path)
        internal=pdx(read)
        gaps={r['model']:float(r['calibration_gap']) for r in read('compare_reference') if r['study']=='ALL'}
        earlier,old=external(read,False,gaps)
        additional,new=external(read,True,gaps)
        paired(read,old,internal)
        paired(read,new)
        reserved_controls(read,earlier,additional,gaps)
        ec50(read)
        print('All checks passed on archived outputs. No model fitting or independent validation performed.')
    finally:
        if archive:
            archive.close()


if __name__=='__main__':
    main()
