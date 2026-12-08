import subprocess,re,json,sys,numpy as np
SR=16000
res={}
for n in range(1,31):
    f=f"boek-audio/Page9-{n:02d}.mp3"
    raw=subprocess.check_output(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar",str(SR),"-"]); a=np.frombuffer(raw,np.float32)
    h=int(0.01*SR); e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)])
    thr=max(e.max()*0.04,0.004); act=e>thr
    segs=[];s=None
    for i,v in enumerate(act):
        if v and s is None: s=i
        if not v and s is not None:
            segs.append([s,i]); s=None
    if s is not None: segs.append([s,len(act)])
    # merge gaps <120ms
    m=[]
    for s_,e_ in segs:
        if m and s_-m[-1][1]<12: m[-1][1]=e_
        else: m.append([s_,e_])
    m=[[round(x/100,2),round(y/100,2)] for x,y in m if y-x>=8]
    res[n]=m; print(n,len(m),m)
json.dump(res,open("seg.json","w"))
