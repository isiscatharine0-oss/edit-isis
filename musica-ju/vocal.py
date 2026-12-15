import subprocess, numpy as np, wave, math, sys, os
SR_OUT=44100; BPM=92; BEAT=60/BPM; BAR=4*BEAT
VOW={'a','e','i','o','u','@','ee','oo','am','em','im','om','um'}
VOICED={'b','d','g','v','z','j','m','n','nh','l','lh','r','r2','w','y'}
CHT={'G':[55,59,62],'D':[57,62,66],'Em':[55,59,64],'C':[55,60,64]}
SCALE=[0,2,4,5,7,9,11]
sections=[('intro',['G','D','Em','C']),('verso',['G','D','Em','C','G','D','C','D']),
 ('pre',['C','D','G','Em','C','D']),('refrao',['G','D','Em','C','G','D','C','D']),
 ('inter',['G','D','Em','C']),('verso',['G','D','Em','C','G','D','C','D']),
 ('pre',['C','D','G','Em','C','D']),('refrao',['G','D','Em','C','G','D','C','D']),
 ('refrao',['G','D','Em','C','G','D','C','G']),('outro',['C','D','G','Em','C','D','G','G'])]
chords=[c for _,cs in sections for c in cs]
V1=["Bom dia, Ju, flor do meu dia","Você é sol, você é alegria","Linda demais, maravilhosa","Coordenadora poderosa"]
P1=["Eu sei que o relógio tá correndo","Sei que você tá me esperando","Mas respira fundo, Ju, que eu tô chegando"]
R1=["Calma, Ju, paciência, Ju","O planejamento chega hoje de manhã","Calma, Ju, paciência, Ju","Melhor coordenadora do mundo, ai, ai, ai"]
V2=["Organizada, inteligente","Cuida da gente com o coração","Com esse sorriso no rosto","Não tem estresse, não tem tensão"]
P2=["A jornada tá toda planejada","Cada detalhe no seu lugar","Toma um cafezinho, Ju, que já vai chegar"]
R2=["Calma, Ju, paciência, Ju","Linda, maravilhosa, a rainha da manhã","Calma, Ju, paciência, Ju","Já, já tá na sua mão, pode confiar"]
plan=[(4,V1,'v'),(12,P1,'p'),(18,R1,'r'),(30,V2,'v'),(38,P2,'p'),(44,R1,'r'),(52,R2,'r')]
SPOKEN=(60,"Ju, você é linda, maravilhosa, a melhor coordenadora do mundo. O planejamento de jornada chega hoje de manhã. Prometido!")
def pho(text):
    out=subprocess.run(['espeak-ng','-v','mb-br1','-q','--pho',text],capture_output=True,text=True).stdout
    return [l.split() for l in out.splitlines() if l.strip()]
def syllables(text):
    ph=[p for p in pho(text) if p[0]!='_']
    syl=[];onset=[]
    for p in ph:
        if p[0] in VOW: syl.append({'on':onset,'v':p[0],'coda':[]}); onset=[]
        else: onset.append((p[0],int(p[1])))
    # semivowels/consonants after vowel: if followed by consonant onset, keep as onset of next (mbrola handles)
    if onset: syl[-1]['coda']=onset
    return syl
def snap(m,pool):
    return min(pool,key=lambda x:abs(x-m))
def scale_pool(lo=50,hi=72): return [n for n in range(lo,hi) if (n-55)%12 in [0,2,4,5,7,9,11] or (n-7)%12 in SCALE]
SP=[n for n in range(48,76) if (n%12) in [7,9,11,0,2,4,6]]
contours={'v':(59,64,57),'p':(60,66,62),'r':(62,69,62)}
def melody(bar0,text,kind,li):
    syl=syllables(text); N=len(syl)
    k=N-1; b=max(0,math.ceil((0.5*k-5.5)/0.25)); b=min(b,k); a=k-b
    durs=[]; # 16ths in middle
    mid_start=(k-b)//2
    for i in range(k): durs.append(0.25 if mid_start<=i<mid_start+b else 0.5)
    t=0.5; times=[]
    for d in durs: times.append(t); t+=d
    times.append(t); last=7.25-t; durs.append(max(1.0,last))
    base,peak,end=contours[kind]
    if kind!='r' and li%2==1: end=end-2
    if kind=='r' and li%2==1: peak-=2; end=59 if li==3 else 62
    notes=[]
    for i in range(N):
        p=i/max(1,N-1)
        raw=base+(peak-base)*math.sin(min(1,p/0.65)*math.pi/2) if p<0.65 else peak+(end-peak)*((p-0.65)/0.35)
        tb=times[i]; ch=chords[bar0+int(tb//4)]
        on_beat=abs(tb-round(tb))<1e-6
        pool=[n+o for n in CHT[ch] for o in (-12,0,12)] if (on_beat or i==N-1) else SP
        notes.append(snap(raw,pool))
    return [(bar0*BAR+times[i]*BEAT,durs[i]*BEAT,notes[i],syl[i]) for i in range(N)]
def hz(m): return 440*2**((m-69)/12)
def third_above(m):
    for d in (3,4):
        if (m+d)%12 in [7,9,11,0,2,4,6]: return m+d
def build_pho(events,transpose=None,breath=True):
    lines=[];cur=0.0
    prep=[]
    for (t,d,m,s) in events:
        if transpose: m=transpose(m)
        on=[(c,min(dur,70)) for c,dur in s['on']]
        on_t=sum(x for _,x in on)/1000
        prep.append((t-on_t,t,d,m,s,on,on_t))
    for i,(start,t,d,m,s,on,on_t) in enumerate(prep):
        f=hz(m)
        nxt=prep[i+1][0] if i+1<len(prep) else 1e9
        gap=start-cur
        if gap<0:  # shorten onset to stay in time
            on=[(c,max(20,int(x+gap*1000/len(on)))) for c,x in on] if on else on
            gap=0
        while gap>0.001:
            g=min(gap,0.9); lines.append(f"_ {int(round(g*1000))}"); gap-=g
        for c,dur in on:
            lines.append(f"{c} {dur} 0 {f:.1f} 100 {f:.1f}")
        vstart=start+sum(x for _,x in on)/1000
        coda=[(c,min(x,60)) for c,x in s['coda']]
        codat=sum(x for _,x in coda)/1000
        vend=min(t+d*0.92, nxt-0.005)-codat
        vd=max(0.05,vend-vstart)
        pts=[(0,f*0.97),(8,f)]
        if vd>0.5:
            for k in range(1,9): pts.append((30+k*8,f*(1+0.012*math.sin(k*math.pi/2))))
        pts.append((100,f*(0.99 if vd>0.5 else 1)))
        lines.append(f"{s['v']} {int(round(vd*1000))} "+" ".join(f"{p} {q:.1f}" for p,q in pts))
        for c,x in coda: lines.append(f"{c} {x} 0 {f:.1f} 100 {f:.1f}")
        cur=vstart+int(round(vd*1000))/1000+codat
        cur=sum(int(l.split()[1]) for l in lines)/1000
    lines.append("_ 200")
    return "\n".join(lines)+"\n"
def run_mbrola(phostr,voice,path):
    open(path+'.pho','w').write(phostr)
    subprocess.run(['mbrola','-e',f'/usr/share/mbrola/{voice}/{voice}',path+'.pho',path],check=True)
lead=[];harm=[]
for bar0,lines_,kind in plan:
    for li,txt in enumerate(lines_):
        ev=melody(bar0+2*li,txt,kind,li); lead+=ev
        if kind=='r': harm+=ev
run_mbrola(build_pho(lead),'br1','lead.wav')
run_mbrola(build_pho(harm,third_above),'br3','harm.wav')
print(len(lead),len(harm))
