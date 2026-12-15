import numpy as np, wave, sys
SR=44100; BPM=92; BEAT=60/BPM; BAR=4*BEAT
rng=np.random.default_rng(7)
def hz(m): return 440*2**((m-69)/12)
def ks(freq,dur,bright=0.5,decay=0.996):
    N=int(SR/freq); L=int(dur*SR)
    buf=rng.uniform(-1,1,N)
    # brightness lowpass on initial noise
    for _ in range(int((1-bright)*4)): buf=0.5*(buf+np.roll(buf,1))
    out=np.zeros(L+N+2); out[:N]=buf; out[N]=buf[0]
    i=N+1
    while i<L+N:
        n=min(N,L+N-i)
        out[i:i+n]=decay*0.5*(out[i-N:i-N+n]+out[i-N-1:i-N-1+n])
        i+=n
    return out[:L]
CH={'G':[43,47,50,55,59,67],'D':[50,57,62,66],'Em':[40,47,52,55,59,64],'C':[48,52,55,60,64],
    'Am':[45,52,57,60,64],'D7':[50,57,60,66]}
ROOT={'G':43,'D':38,'Em':40,'C':36,'Am':45-12,'D7':38}
TONES={'G':[67,71,74],'D':[66,69,74],'Em':[67,71,76],'C':[67,72,76],'Am':[69,72,76],'D7':[66,69,72]}
sections=[('intro',['G','D','Em','C']),
 ('verso',['G','D','Em','C','G','D','C','D']),
 ('pre',['C','D','G','Em','C','D']),
 ('refrao',['G','D','Em','C','G','D','C','D']),
 ('inter',['G','D','Em','C']),
 ('verso',['G','D','Em','C','G','D','C','D']),
 ('pre',['C','D','G','Em','C','D']),
 ('refrao',['G','D','Em','C','G','D','C','D']),
 ('refrao',['G','D','Em','C','G','D','C','G']),
 ('outro',['C','D','G','Em','C','D','G','G'])]
bars=[(s,c) for s,cs in sections for c in cs]
T=len(bars)*BAR+3
mix={k:np.zeros(int(T*SR)) for k in ['gtr','bass','drm','acc']}
def add(tr,t,sig,g=1.0):
    i=int(t*SR); n=min(len(sig),len(mix[tr])-i); mix[tr][i:i+n]+=g*sig[:n]
def strum(t,ch,down=True,g=1.0,spread=0.012,only=None):
    notes=CH[ch] if down else CH[ch][::-1]
    if only=='hi': notes=[n for n in notes if n>=50]
    for k,m in enumerate(notes):
        add('gtr',t+k*spread,ks(hz(m),1.4,0.6,0.995),g*0.22)
def kick(t):
    n=int(0.25*SR); tt=np.arange(n)/SR
    f=50+90*np.exp(-tt*30); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*12)
    add('drm',t,s,0.9)
def snare(t,g=0.5):
    n=int(0.2*SR); tt=np.arange(n)/SR
    s=rng.uniform(-1,1,n)*np.exp(-tt*22)+0.5*np.sin(2*np.pi*190*tt)*np.exp(-tt*30)
    add('drm',t,s,g)
def hat(t,g=0.12):
    n=int(0.05*SR); tt=np.arange(n)/SR
    s=rng.uniform(-1,1,n); s=s-np.roll(s,1); add('drm',t,s*np.exp(-tt*80),g)
def bassnote(t,m,d):
    n=int(d*SR); tt=np.arange(n)/SR; f=hz(m)
    s=(np.sin(2*np.pi*f*tt)+0.35*np.sin(4*np.pi*f*tt)+0.1*np.sin(6*np.pi*f*tt))
    env=np.minimum(1,tt*200)*np.exp(-tt*2.2); env[-200:]*=np.linspace(1,0,200)
    add('bass',t,s*env,0.45)
def acc(t,m,d,g=0.16):
    n=int(d*SR); tt=np.arange(n)/SR; f=hz(m)*(1+0.004*np.sin(2*np.pi*5.5*tt))
    ph=2*np.pi*np.cumsum(f)/SR
    s=sum(np.sin(k*ph)/k*(0.9 if k%2 else 0.5) for k in range(1,8))
    s+=0.6*sum(np.sin(k*ph*1.004)/k for k in range(1,6,2))
    env=np.minimum(1,tt*25)*np.minimum(1,(d-tt)*20)*(1+0.12*np.sin(2*np.pi*6*tt))
    add('acc',t,s*env,g)
# melodia da sanfona (intro/inter/outro) - frases em G
lick={'G':[(0,74,1),(1,71,.5),(1.5,72,.5),(2,74,1.5),(3.5,71,.5)],
      'D':[(0,72,1),(1,69,.5),(1.5,71,.5),(2,72,1),(3,74,1)],
      'Em':[(0,71,1.5),(1.5,67,.5),(2,71,1),(3,74,1)],
      'C':[(0,76,1),(1,74,.5),(1.5,72,.5),(2,71,1),(3,69,1)]}
t=0
for bi,(sec,ch) in enumerate(bars):
    r=ROOT[ch]; full = sec in ('refrao','inter','outro') or (sec=='verso' and bi%8>=0)
    last_outro = sec=='outro' and bi==len(bars)-1
    if last_outro:
        strum(t,ch,g=1.3,spread=0.03); bassnote(t,r,3*BEAT); kick(t); acc(t,67,3*BEAT,0.1);acc(t,71,3*BEAT,0.1);acc(t,74,3*BEAT,0.1)
        break
    # violão: padrão sertanejo  B - D - DU - UDU
    for b,(off,dn,g) in enumerate([]): pass
    pat=[(0,'bass'),(1,'D'),(1.5,'U'),(2,'bass5'),(2.5,'U'),(3,'D'),(3.5,'U')]
    for off,kind in pat:
        tt_=t+off*BEAT
        if kind=='bass': add('gtr',tt_,ks(hz(CH[ch][0]),1.2,0.4,0.996),0.35)
        elif kind=='bass5': add('gtr',tt_,ks(hz(CH[ch][1]),1.2,0.4,0.996),0.3)
        else: strum(tt_,ch,kind=='D',0.9 if kind=='D' else 0.6,only='hi')
    # baixo
    if sec!='intro' or bi>=2:
        bassnote(t,r,BEAT*1.4); bassnote(t+1.5*BEAT,r+7 if r+7<52 else r-5,BEAT*0.5); bassnote(t+2*BEAT,r+7 if r+7<52 else r-5,BEAT*1.4); bassnote(t+3.5*BEAT,r,BEAT*0.5)
    # bateria
    if sec not in ('intro',):
        light = sec in ('verso','pre')
        for b in range(4):
            if b in (0,2): kick(t+b*BEAT)
            if b in (1,3): snare(t+b*BEAT,0.3 if light else 0.5)
            hat(t+b*BEAT); hat(t+(b+.5)*BEAT,0.07)
        if not light: kick(t+2.5*BEAT)
        if sec=='pre' and bars[bi+1][0]!='pre':
            for k in range(4): snare(t+(3+k/4)*BEAT,0.25+0.08*k)
    # sanfona
    if sec in ('intro','inter','outro'):
        for off,m,d in lick[ch]: acc(t+off*BEAT,m,d*BEAT*0.95)
    elif sec=='refrao':
        for m in TONES[ch]: acc(t,m,BAR*0.98,0.05)
    elif sec=='pre':
        acc(t,TONES[ch][0],BAR*0.98,0.06)
    t+=BAR
out=0.9*mix['gtr']+mix['bass']+0.8*mix['drm']+0.9*mix['acc']
# reverb simples
rv=np.zeros_like(out)
for d,g in [(0.031,.3),(0.047,.25),(0.071,.2),(0.113,.15),(0.17,.1)]:
    k=int(d*SR); rv[k:]+=g*out[:-k]
out=out+0.5*rv
out/=np.max(np.abs(out))*1.05
st=np.stack([out,out],1)
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st*32767).astype('<i2').tobytes())
# imprimir mapa de tempo
t=0;prev=None
for s,c in bars:
    if s!=prev: print(f"{int(t//60)}:{int(t%60):02d} {s}"); prev=s
    t+=BAR
