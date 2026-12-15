import numpy as np, onnxruntime as ort, json, math, wave, warnings, pyworld as pw
warnings.filterwarnings('ignore')
from piper import PiperVoice
from vocal_data import *
D='voices/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx'
V=PiperVoice.load(D); cfg=json.load(open(D+'.json'))
inv={v[0]:k for k,v in cfg['phoneme_id_map'].items()}
S_pred=ort.InferenceSession('faber_dur.onnx'); S_ctl=ort.InferenceSession('faber_ctl.onnx')
SR=22050; HOP=256; FR=HOP/SR
BPM=92; BEAT=60/BPM; BAR=4*BEAT
VOWCH=set('aeiouɐɛɔəɨʊɪãẽĩõũ')
SCALES=np.array([0.5,1.0,0.8],dtype=np.float32)
SCALEPC={7,9,11,0,2,4,6}
def ids_of(text):
    ids=[]
    for ph in V.phonemize(text): ids+=V.phonemes_to_ids(ph)
    return ids
def predict(ids):
    o=S_pred.run(None,{'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':SCALES})
    return o[1].ravel().copy()
def render(ids,d):
    o=S_ctl.run(None,{'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':SCALES,'durs':d.reshape(1,1,-1).astype(np.float32)})
    return o[0].ravel().astype(np.float64)
def kind_of(i):
    s=inv.get(i,'')
    if i==0: return 'pad'
    if s in ('ˈ','ˌ','̃','ː'): return 'mark'
    if any(c in VOWCH for c in s) and s not in ('j','w'): return 'v'
    if s in (',','.','!','?',' ',';',':','^','$'): return 'punct'
    return 'c'
def groups(ids):
    k=[kind_of(i) for i in ids]
    # vowel groups: a vowel plus following marks/pads/glide-vowels only if marked as nasal etc. Each vowel token = new syllable
    nuc=[]; 
    for j,t in enumerate(k):
        if t=='v': nuc.append([j])
        elif t in ('mark','pad') and nuc and nuc[-1][-1]==j-1 and inv.get(ids[j],'')!='ˈ' and inv.get(ids[j],'')!='ˌ':
            nuc[-1].append(j)
    return k,nuc
def snap(m,pool): return min(pool,key=lambda x:abs(x-m))
SP=[n for n in range(36,76) if n%12 in SCALEPC]
def melody_line(bar0,N,kind,li):
    k=N-1; b=max(0,math.ceil((0.5*k-5.5)/0.25)); b=min(b,k)
    mid=(k-b)//2; durs=[0.25 if mid<=i<mid+b else 0.5 for i in range(k)]
    t=0.5; times=[]
    for d in durs: times.append(t); t+=d
    times.append(t); durs.append(max(1.0,7.25-t))
    base,peak,end=contours[kind]
    if kind!='r' and li%2==1: end-=2
    if kind=='r' and li%2==1: peak-=2; end=base-3 if li==3 else base
    notes=[]
    for i in range(N):
        p=i/max(1,N-1)
        raw=base+(peak-base)*math.sin(min(1,p/0.65)*math.pi/2) if p<0.65 else peak+(end-peak)*((p-0.65)/0.35)
        tb=times[i]; ch=chords[bar0+int(tb//4)]
        on=abs(tb-round(tb))<1e-6
        pool=[n+o for n in CHT[ch] for o in (-24,-12,0)] if (on or i==N-1) else SP
        notes.append(snap(raw,pool))
    return times,durs,notes
def sing(text,bar0,kind,li,harm_only=False):
    ids=ids_of(text); nat=predict(ids)
    k,nuc=groups(ids)
    N=len(nuc)
    times,nd,notes=melody_line(bar0,N,kind,li)
    d=nat.copy()
    for j,t in enumerate(k):
        if t=='punct': d[j]=0 if inv.get(ids[j])==' ' else 0
    d[0]=1
    # onset segments
    first=[g[0] for g in nuc]
    def onset_range(i):
        a=(nuc[i-1][-1]+1) if i>0 else 0
        return range(a,first[i])
    on_dur=[]
    for i in range(N):
        r=list(onset_range(i)); tot=sum(d[j] for j in r)*FR
        if tot>0.22 and tot>0:
            for j in r: d[j]*=0.22/tot
            tot=0.22
        on_dur.append(tot)
    # vowel durations
    vstart=[times[i]*BEAT for i in range(N)]
    for i in range(N):
        end = vstart[i+1]-on_dur[i+1] if i+1<N else vstart[i]+nd[i]*BEAT*0.9
        L=max(0.06,end-vstart[i])
        g=nuc[i]; v=[j for j in g if k[j]=='v']; rest=[j for j in g if k[j]!='v']
        rest_t=sum(d[j] for j in rest)*FR
        tv=max(0.04,L-rest_t)
        if len(v)==1: d[v[0]]=tv/FR
        else:
            d[v[0]]=tv*0.75/FR
            for j in v[1:]: d[j]=tv*0.25/(len(v)-1)/FR
    # trailing consonants after last vowel
    for j in range(nuc[-1][-1]+1,len(ids)):
        if k[j]=='c': d[j]=min(d[j],5)
    d=np.round(d); 
    for i,g in enumerate(nuc): pass
    y=render(ids,d)
    # frame timeline: compute start time of each id
    st=np.concatenate([[0],np.cumsum(d)])*FR
    offset=vstart[0]-st[first[0]]   # where audio t=0 lands relative to line start (bar0 beat0)
    # pitch shaping with WORLD
    f0,tt=pw.harvest(y,SR,f0_floor=60,f0_ceil=500,frame_period=5.0)
    sp=pw.cheaptrick(y,f0,tt,SR); ap=pw.d4c(y,f0,tt,SR)
    voiced=f0>0
    # note per frame: syllable i spans from its onset start to next onset start
    seg_start=[st[first[i]]-on_dur[i] for i in range(N)]
    tgt=np.zeros(len(f0))
    for fi,tm in enumerate(tt):
        i=max(0,np.searchsorted(seg_start,tm,side='right')-1)
        tgt[fi]=notes[i]
    if harm_only:
        def third(m):
            for dd in (3,4):
                if (m+dd)%12 in SCALEPC: return m+dd
        tgt=np.array([third(int(m)) for m in tgt])
    hz=440*2**((tgt-69)/12)
    sm=hz.copy()
    for fi in range(1,len(sm)): sm[fi]=sm[fi-1]+(hz[fi]-sm[fi-1])*0.3
    run=0
    for fi in range(len(sm)):
        run=run+1 if fi>0 and tgt[fi]==tgt[fi-1] else 0
        if run*5>250: sm[fi]*=1+0.02*math.sin(2*math.pi*5.5*run*0.005)*min(1,(run*5-250)/250)
    f0n=np.where(voiced,sm,0)
    out=pw.synthesize(f0n,sp,ap,SR,5.0)
    fade=np.ones(len(out)); L=int(0.06*SR); fade[-L:]=np.linspace(1,0,L)
    return out*fade, bar0*BAR+offset
if __name__=='__main__':
    total=int((64*BAR+5)*SR); lead=np.zeros(total); harm=np.zeros(total)
    for bar0,lines_,kind in plan:
        for li,txt in enumerate(lines_):
            txt=txt.replace(', ai, ai, ai',', ai, ai, ai')
            y,t0=sing(txt,bar0+2*li,kind,li); s=int(t0*SR); lead[s:s+len(y)]+=y
            if kind=='r':
                h,_=sing(txt,bar0+2*li,kind,li,True); harm[s:s+len(h)]+=h
            print(kind,round(t0,2),txt)
    for name,a in [('lead2',lead),('harm2',harm)]:
        with wave.open(name+'.wav','wb') as w:
            w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
            w.writeframes((a/np.max(np.abs(a))*0.9*32767).astype('<i2').tobytes())
