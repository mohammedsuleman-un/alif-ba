# Monteert de voice-over van les 7: George (Nederlands, ElevenLabs) + ORIGINELE Arabische boekopnames (boek-audio/).
# De woordopnames (Page7-xx) bevatten zelf eerst de drie lettergrepen en daarna het hele woord; die delen worden alleen
# op de stiltes gescheiden (te lange stiltes ingekort), er wordt niets uit een klank geknipt. Schrijft ../uit/voiceover.mp3 + timeline.json
import json, os, subprocess, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100; NLTEMPO = 1.12
def load(p):
    raw = subprocess.check_output(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"]); return np.frombuffer(raw,np.float32).copy()
def nlload(n):
    raw = subprocess.check_output(["ffmpeg","-v","error","-i",f"{HERE}/nl/{n}.mp3","-af",f"atempo={NLTEMPO}","-f","f32le","-ac","1","-ar",str(SR),"-"]); return np.frombuffer(raw,np.float32).copy()
def rms(x):
    a = x[np.abs(x) > 0.01]; return float(np.sqrt((a**2).mean())) if len(a) else 1e-6
def segs(x, thr=0.05, gap=0.12):
    env = np.convolve(np.abs(x), np.ones(int(.03*SR))/int(.03*SR), "same"); env /= env.max(); on = env > thr
    out=[]; s=None
    for i,v in enumerate(on):
        if v and s is None: s=i
        if not v and s is not None: out.append([s/SR,i/SR]); s=None
    if s is not None: out.append([s/SR,len(on)/SR])
    m=[]
    for a in out:
        if m and a[0]-m[-1][1] < gap: m[-1][1]=a[1]
        else: m.append(a)
    return m
def trim(x, pad=.06):
    s = segs(x, .03, .5); a = max(0, s[0][0]-pad); b = min(len(x)/SR, s[-1][1]+pad); return x[int(a*SR):int(b*SR)]
nl = {k: trim(nlload(k),.1) for k in ("s1","s2","s3a","s3b","s4","s5","s6","s7")}
# De woorden fathah / kasrah / yaa in de Nederlandse zinnen worden vervangen door de goedgekeurde, op Arabische tekst
# ingesproken opnames (ar/, George). Begin en eind (s) van elk woord in de versnelde zin, afgelezen uit golfvorm + spectrogram.
TERMEN = {"s1": [("fathah", 1.270, 1.625), ("kasrah", 4.862, 5.360)],
          "s2": [("kasrah", 0.185, 0.660), ("kasrah", 3.205, 3.715)],
          "s4": [("kasrah", 0.165, 0.535), ("yaa", 3.785, 4.075)],
          "s5": [("fathah", 1.395, 1.755), ("kasrah", 1.980, 2.520)],
          "s6": [("fathah", 3.375, 3.765), ("kasrah", 5.135, 5.545)],
          "s7": [("fathah", 1.325, 1.645), ("kasrah", 3.035, 3.445), ("kasrah", 4.905, 5.320)]}
def fade(x, ms=8):
    n = int(SR*ms/1000); x = x.copy(); x[:n] *= np.linspace(0,1,n); x[-n:] *= np.linspace(1,0,n); return x
def term(naam):
    x = load(f"{HERE}/ar/{naam}_ar.mp3"); idx = np.nonzero(np.abs(x) > 0.012)[0]
    return x[max(0, idx[0]-int(.02*SR)) : idx[-1]+int(.02*SR)]
def vervang(x, lijst):
    gap = np.zeros(int(.03*SR), np.float32); delen = []; vorige = 0
    for naam, a, b in lijst:
        i = int(a*SR); j = min(len(x), int(b*SR)); w = term(naam)
        delen += [fade(x[vorige:i]), gap, fade(w*(rms(x)/rms(w))), gap]; vorige = j
    if vorige < len(x): delen.append(fade(x[vorige:]))
    return np.concatenate(delen).astype(np.float32)
for k, lijst in TERMEN.items(): nl[k] = vervang(nl[k], lijst)
TARGET = rms(nl["s1"]); fit = lambda x: x*(TARGET/rms(x))
def letter(n): return fit(trim(load(f"{HERE}/boek-audio/{n}.mp3")))
def word(n):
    """Woordopname -> (clip, [[a,b] x3 lettergrepen, [a,b] heel woord] relatief aan de clip). Alleen stiltes tussen delen worden ingekort."""
    x = load(f"{HERE}/boek-audio/{n}.mp3"); s = segs(x); assert len(s)==4, (n, s)
    pad=.07; parts=[]; marks=[]; t=0.0
    for i,(a,b) in enumerate(s):
        a=max(0,a-pad); b=min(len(x)/SR,b+pad); seg_=x[int(a*SR):int(b*SR)]
        gapl = 0.0 if i==0 else (0.38 if i==3 else 0.2)
        parts.append(np.zeros(int(gapl*SR),np.float32)); t+=gapl
        parts.append(seg_); marks.append([round(t+pad,3), round(t+len(seg_)/SR-pad,3)]); t+=len(seg_)/SR
    return fit(np.concatenate(parts)), marks
SEQ=[]  # (id, clip, pauze ervoor)
add=lambda k,x,g: SEQ.append((k,x,g))
add("s1",fit(nl["s1"]),0.5)
add("s2",fit(nl["s2"]),0.5)
for n,k in (("02","ba"),("03","ta"),("05","dja")): add(f"k_{k}",letter(f"H2-kasra-{n}"),0.95 if k=="ba" else 0.8)
add("s3a",fit(nl["s3a"]),0.6)
for n,k in (("02","ba"),("03","ta"),("05","dja")): add(f"f_{k}",letter(f"H2-fatha-{n}"),0.55)
add("s3b",fit(nl["s3b"]),0.6)
for n,k in (("02","ba"),("03","ta"),("05","dja")): add(f"k3_{k}",letter(f"H2-kasra-{n}"),0.75)
add("s4",fit(nl["s4"]),0.6)
add("k4",letter("H2-kasra-02"),1.0)
add("s5",fit(nl["s5"]),0.7)
WORDS={}
add("w_alima",None,0.5)
add("s6",fit(nl["s6"]),0.6)
for k,f in (("sami3a","07"),("shariba","13"),("amila","04")): add("w_"+k,None,0.6)
add("s7",fit(nl["s7"]),0.6)
WF={"w_alima":"Page7-01","w_sami3a":"Page7-07","w_shariba":"Page7-13","w_amila":"Page7-04"}
out=[]; t=0.0; tl={}
for k,x,gap in SEQ:
    marks=None
    if x is None: x,marks=word(WF[k])
    t+=gap; out.append(np.zeros(int(gap*SR),np.float32)); tl[k]=[round(t,3),round(t+len(x)/SR,3)]
    if marks: tl[k+"_delen"]=[[round(t+a,3),round(t+b,3)] for a,b in marks]
    out.append(x); t+=len(x)/SR
    if k=="k4": out.append(np.zeros(int(1.7*SR),np.float32)); t+=1.7; tl["k4_lang_einde"]=round(t,3)   # stille lange yaa-balk (geen originele opname beschikbaar)
tail=3.2; out.append(np.zeros(int(tail*SR),np.float32)); t+=tail
y=np.clip(np.concatenate(out),-1,1); tl["_totaal"]=round(t,3)
json.dump(tl,open(f"{HERE}/timeline.json","w"),indent=1)
os.makedirs(f"{HERE}/../uit",exist_ok=True); raw=f"{HERE}/_tmp.raw"; y.astype("<f4").tofile(raw)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i",raw,"-af","loudnorm=I=-18:TP=-2:LRA=7","-ar","44100","-b:a","192k",f"{HERE}/../uit/voiceover.mp3"],check=True)
os.remove(raw); print(json.dumps(tl))
