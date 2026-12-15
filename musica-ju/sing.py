import numpy as np, pyworld as pw, wave, io, math, warnings
warnings.filterwarnings('ignore')
from piper import PiperVoice, SynthesisConfig
V=PiperVoice.load('voices/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx'); SR=22050
BPM=92; BEAT=60/BPM; BAR=4*BEAT; FP=5.0
from vocal_data import *
def tts(text,ls=1.15):
    b=io.BytesIO()
    with wave.open(b,'wb') as w: V.synthesize_wav(text,w,syn_config=SynthesisConfig(length_scale=ls))
    b.seek(0); w=wave.open(b); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(np.float64)/32768
    # trim silence
    e=np.abs(x)>0.01; i=np.argmax(e); j=len(x)-np.argmax(e[::-1]); return x[max(0,i-200):j+200]
SCALE={7,9,11,0,2,4,6}
def snap_scale(m): 
    c=[n for n in range(int(m)-3,int(m)+4) if n%12 in SCALE]; return min(c,key=lambda n:abs(n-m))
def sing_line(text,t0,dur_avail,kind,li,harm=False):
    x=tts(text)
    f0,t=pw.harvest(x,SR,f0_floor=60,f0_ceil=400,frame_period=FP)
    sp=pw.cheaptrick(x,f0,t,SR); ap=pw.d4c(x,f0,t,SR)
    n=len(f0); voiced=f0>0
    # hold last voiced run (the final vowel) to fill the slot
    target_frames=int(dur_avail*1000/FP)
    idx=np.where(voiced)[0]
    if n<target_frames and len(idx):
        j=idx[-1]; i=j
        while i>0 and voiced[i-1]: i-=1
        mid=(i+j)//2; extra=target_frames-n
        rep=np.full(extra,mid)
        order=np.concatenate([np.arange(0,mid),rep,np.arange(mid,n)])
    elif n>target_frames:
        order=np.linspace(0,n-1,target_frames).astype(int)
    else: order=np.arange(n)
    f0=f0[order]; sp=sp[order]; ap=ap[order]; voiced=f0>0; n=len(f0)
    held_start=None
    # pitch mapping
    base,peak,end=contours[kind]
    if kind!='r' and li%2==1: end-=2
    if kind=='r' and li%2==1: peak-=2
    semi=np.where(voiced,12*np.log2(np.maximum(f0,1)/440)+69,0)
    med=np.median(semi[voiced]) if voiced.any() else 60
    tgt=np.zeros(n); cur=None
    for k in range(n):
        if not voiced[k]: cur=None if (k>0 and not voiced[k-1]) else cur; continue
        p=k/n
        cont=base+(peak-base)*math.sin(min(1,p/0.6)*math.pi/2) if p<0.6 else peak+(end-peak)*((p-0.6)/0.4)
        raw=cont+0.6*(semi[k]-med)
        ch=chords[min(len(chords)-1,int((t0+k*FP/1000)//BAR))]
        if cur is None or abs(raw-cur)>0.9:
            pool=[m+o for m in CHT[ch] for o in (-24,-12,0)]
            cand=snap_scale(raw)
            near=min(pool,key=lambda q:abs(q-raw))
            cur=near if abs(near-raw)<1.2 else cand
        tgt[k]=cur
    # last held note -> chord tone of the final chord
    # smooth glides
    hz=np.where(voiced,440*2**((tgt-69)/12),0)
    sm=hz.copy()
    for k in range(1,n):
        if voiced[k] and voiced[k-1]: sm[k]=sm[k-1]+(hz[k]-sm[k-1])*0.35
    # vibrato on long stable notes
    run=0
    for k in range(n):
        run=run+1 if (voiced[k] and k>0 and tgt[k]==tgt[k-1]) else 0
        if run*FP>220: sm[k]*=1+0.018*math.sin(2*math.pi*5.5*run*FP/1000)*min(1,(run*FP-220)/200)
    if harm:
        def third(m): 
            for d in (3,4):
                if (m+d)%12 in SCALE: return m+d
        h=np.where(voiced,440*2**((np.vectorize(third)(tgt)-69)/12),0)
        sm=np.where(voiced,sm*h/np.maximum(hz,1),0)
    y=pw.synthesize(np.ascontiguousarray(sm),np.ascontiguousarray(sp),np.ascontiguousarray(ap),SR,FP)
    fade=np.ones(len(y)); L=int(0.08*SR); fade[-L:]=np.linspace(1,0,L); return y*fade
total=int((64*BAR+5)*SR)
lead=np.zeros(total); harm=np.zeros(total)
for bar0,lines_,kind in plan:
    for li,txt in enumerate(lines_):
        t0=(bar0+2*li)*BAR+0.5*BEAT
        y=sing_line(txt.replace(', ai, ai, ai',', ai ai ai'),t0,6.6*BEAT,kind,li)
        s=int(t0*SR); lead[s:s+len(y)]+=y[:total-s]
        if kind=='r':
            h=sing_line(txt,t0,6.6*BEAT,kind,li,harm=True); harm[s:s+len(h)]+=h[:total-s]
        print(kind,txt)
sp=tts(SPOKEN[1],1.05); s=int((SPOKEN[0]*BAR+0.5*BEAT)*SR); spk=np.zeros(total); spk[s:s+len(sp)]=sp
for name,a in [('lead_n',lead),('harm_n',harm),('spoken_n',spk)]:
    with wave.open(name+'.wav','wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
        w.writeframes((np.clip(a/ max(1e-9,np.max(np.abs(a)))*0.9,-1,1)*32767).astype('<i2').tobytes())
