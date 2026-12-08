import json,subprocess,numpy as np,sys
from faster_whisper import WhisperModel
sys.stdout.reconfigure(encoding='utf8')
m=WhisperModel("large-v3-turbo",device="cpu",compute_type="int8")
seg=json.load(open("seg.json"))
for n in [2,4,5,6,11,23,3,1]:
    f=f"boek-audio/Page9-{n:02d}.mp3"
    raw=subprocess.check_output(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"]); a=np.frombuffer(raw,np.float32)
    out=[]
    for s,e in seg[str(n)]:
        x=a[int(max(0,s-0.15)*16000):int((e+0.15)*16000)]
        x=np.concatenate([np.zeros(8000,np.float32),x,np.zeros(8000,np.float32)])
        ss,_=m.transcribe(x,language="ar",vad_filter=False,beam_size=5)
        out.append(" ".join(t.text.strip() for t in ss))
    print(n,out,flush=True)
