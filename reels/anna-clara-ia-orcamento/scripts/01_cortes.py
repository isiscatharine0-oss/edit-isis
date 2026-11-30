import wave,numpy as np,json
w=wave.open('audio48.wav');sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
hop=sr//100
rms=np.array([np.sqrt(np.mean(a[i:i+hop]**2)+1e-12) for i in range(0,len(a)-hop,hop)])
db=20*np.log10(rms)
# silence regions below -38 dB lasting >=0.18s
sil=db< -36
regs=[];i=0
while i<len(sil):
  if sil[i]:
    j=i
    while j<len(sil) and sil[j]: j+=1
    if j-i>=18: regs.append((i/100,j/100))
    i=j
  else: i+=1
print('silences',regs)
START,END=1.96,63.66
# manual removals (source seconds) - snapped below
manual=[(21.36,25.02)]  # "Eu vou melhorar e vou trazer pro bate pronto."
sentence_end={11.9,18.1,30.8,36.8,44.6,49.8}
keep_pause=lambda s,e: 0.24 if any(abs(s-x)<0.4 for x in sentence_end) else 0.13
remove=[]
for s,e in regs:
  if e<=START or s>=END: continue
  kp=keep_pause(s,e)
  if e-s-kp>=0.22:
    # keep tail of pre-speech and head of post: split kept pause around
    remove.append((round(s+max(0.1,kp*0.55),2),round(e-max(0.085,kp*0.45),2)))
remove+=manual
remove.sort()
# merge overlaps
m=[]
for r in remove:
  if m and r[0]<=m[-1][1]: m[-1]=(m[-1][0],max(m[-1][1],r[1]))
  else: m.append(r)
keep=[];cur=START
for s,e in m:
  if s>cur: keep.append((cur,s))
  cur=max(cur,e)
keep.append((cur,END))
FD=1001/60000
keep=[(round(s/FD)*FD,round(e/FD)*FD) for s,e in keep if e-s>0.05]
tot=sum(e-s for s,e in keep)
print('removed',m);print('keep',keep);print('total',round(tot,2))
json.dump(keep,open('keep.json','w'))
