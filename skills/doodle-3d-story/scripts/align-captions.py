import json,sys,re,unicodedata,difflib
sys.stdout.reconfigure(encoding='utf-8')
proj=sys.argv[1]; start=float(sys.argv[2])
norm=lambda w: re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',w.lower().replace('đ','d')).encode('ascii','ignore').decode())
sents=json.load(open(proj+'/narration/sent_true.json',encoding='utf8'))
cues=json.load(open(proj+'/narration/cues.json',encoding='utf8'))
tw=[];sid=[]
for i,s in enumerate(sents):
    for w in s.split():
        n=norm(w)
        if n: tw.append(n); sid.append(i)
cw=[norm(c['word']) for c in cues]
sm=difflib.SequenceMatcher(None,tw,cw,autojunk=False)
tt=[None]*len(tw)
for a,b,n in sm.get_matching_blocks():
    for k in range(n): tt[a+k]=(cues[b+k]['start'],cues[b+k]['end'])
# nội suy các từ chưa khớp
known=[i for i,v in enumerate(tt) if v]
end_total=cues[-1]['end']
def at(i):
    prev=max([k for k in known if k<=i],default=None); nxt=min([k for k in known if k>=i],default=None)
    if prev==nxt and prev is not None: return tt[i][0]
    t0,i0=(tt[prev][1],prev) if prev is not None else (0,-1)
    t1,i1=(tt[nxt][0],nxt) if nxt is not None else (end_total,len(tw))
    return t0+(t1-t0)*(i-i0)/(i1-i0)
out=[]
for i,s in enumerate(sents):
    idx=[k for k in range(len(tw)) if sid[k]==i]
    a=at(idx[0]); last=idx[-1]
    b=tt[last][1] if tt[last] else at(last)+0.3
    out.append({'text':s,'start':round(a+start,2),'end':round(b+start,2)})
for k in range(len(out)-1):
    if out[k]['end']>out[k+1]['start']-0.05: out[k]['end']=round(out[k+1]['start']-0.05,2)
json.dump(out,open(proj+'/narration/captions.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
print(len(known),'/',len(tw),'từ khớp')
for i,o in enumerate(out): print(i,o['start'],o['end'],o['text'][:40])
