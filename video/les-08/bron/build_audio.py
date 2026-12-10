# Monteert de voice-over van les 8 (dammah): George (Nederlands, ElevenLabs) + ORIGINELE Arabische boekopnames (boek-audio/).
# Letters met dammah/fathah/kasrah: H2-damma-xx / H2-fatha-xx / H2-kasra-xx. Woorden: Page8-xx (bladzijde 12 = Page8; elke opname bevat eerst de
# drie lettergrepen en daarna het hele woord; alleen de stiltes ertussen worden ingekort, er wordt niets uit een klank geknipt).
# Schrijft ../uit/voiceover.mp3 + timeline.json
import json, os, subprocess, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100; NLTEMPO = 1.12
def load(p):
    raw = subprocess.check_output(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"]); return np.frombuffer(raw,np.float32).copy()
def nlload(n):
    raw = subprocess.check_output(["ffmpeg","-v","error","-i",f"{HERE}/nl/{n}.mp3","-af",f"atempo={NLTEMPO}","-f","f32le","-ac","1","-ar",str(SR),"-"]); return np.frombuffer(raw,np.float32).copy()
def rms(x):
    a = x[np.abs(x) > 0.01]; return float(np.sqrt((a**2).mean())) if len(a) else 1e-6
def segs(x, thr=0.1, gap=0.3, minlen=0.12):
    w=int(.04*SR); env = np.convolve(np.abs(x), np.ones(w)/w, "same"); env /= env.max(); on = env > thr
    out=[]; s=None
    for i,v in enumerate(on):
        if v and s is None: s=i
        if not v and s is not None: out.append([s/SR,i/SR]); s=None
    if s is not None: out.append([s/SR,len(on)/SR])
    m=[]
    for a in out:
        if m and a[0]-m[-1][1] < gap: m[-1][1]=a[1]
        else: m.append(a)
    return [a for a in m if a[1]-a[0] >= minlen]
def trim(x, pad=.06):
    s = segs(x, .03, .5); a = max(0, s[0][0]-pad); b = min(len(x)/SR, s[-1][1]+pad); return x[int(a*SR):int(b*SR)]
# De Arabische vaktermen in de Nederlandse zinnen worden vervangen door de door de gebruiker goedgekeurde opnames (nl/ar/, George op Arabische tekst).
# Begin en eind (s) van elk woord in de onbewerkte zin (nl/*.mp3, tempo 1.0), afgelezen uit golfvorm + spectrogram; "de" ervoor blijft staan.
VERVANG = {
 "s1": [(1.49, 1.965, "fathah"), (2.225, 2.76, "kasrah"), (5.705, 6.17, "dammah")],
 "s2": [(0.213, 0.512, "dammah"), (3.78, 4.18, "waaw")],
 "s3": [(2.11, 2.56, "fathah"), (4.058, 4.51, "kasrah"), (5.772, 6.09, "dammah")],
 "s4": [(0.247, 0.535, "dammah"), (3.135, 3.475, "waaw")],
 "s6b": [(0.20, 0.535, "dammah")],
 "s7": [(1.087, 1.52, "fathah"), (2.572, 3.01, "kasrah"), (4.042, 4.338, "dammah")],
}
def fade(x, ms=8):
    n = int(SR*ms/1000); x = x.copy(); x[:n] *= np.linspace(0,1,n); x[-n:] *= np.linspace(1,0,n); return x
def arwoord(n):
    x = load(f"{HERE}/nl/ar/{n}.mp3"); i = np.nonzero(np.abs(x) > 0.012)[0]; return x[max(0,i[0]-int(.02*SR)):i[-1]+int(.03*SR)]
nl = {}; KAART = {}
for k in ("s1","s2","s3","s4","s5","s6a","s6b","s7"):
    x = nlload(k); a0 = max(0, segs(x,.03,.5)[0][0]-.1)       # begin na bijsnijden
    delen = []; pos = 0; nieuw = 0.0; punten = [(0.0, 0.0)]    # punten: (oude tijd, nieuwe tijd) in de zin
    gap = np.zeros(int(.045*SR), np.float32)
    for ws, we, w in VERVANG.get(k, []):
        i, j = int(ws/NLTEMPO*SR), int(we/NLTEMPO*SR)
        voor = fade(x[pos:i]); y = arwoord(w); y = fade(y*(rms(x)/rms(y)))
        delen += [voor, gap]; nieuw += (len(voor)+len(gap))/SR; punten.append((i/SR, nieuw))
        delen.append(y); nieuw += len(y)/SR
        na = gap if j < len(x)-int(.15*SR) else gap[:0]
        delen.append(na); nieuw += len(na)/SR; punten.append((j/SR, nieuw)); pos = j
    delen.append(fade(x[pos:]) if pos else x); punten.append((len(x)/SR, nieuw + (len(x)-pos)/SR))
    nl[k] = trim(np.concatenate(delen), .1)
    KAART[k] = [[round(o-a0,3), round(n-a0,3)] for o,n in punten]
TARGET = rms(nl["s1"]); fit = lambda x: x*(TARGET/rms(x))
def letter(n): return fit(trim(load(f"{HERE}/boek-audio/{n}.mp3")))
def word(n):
    x = load(f"{HERE}/boek-audio/{n}.mp3"); s = segs(x); assert len(s)==4, (n, s)
    pad=.07; parts=[]; marks=[]; t=0.0
    for i,(a,b) in enumerate(s):
        a=max(0,a-pad); b=min(len(x)/SR,b+pad); seg_=x[int(a*SR):int(b*SR)]
        gapl = 0.0 if i==0 else (0.35 if i==3 else 0.18)
        parts.append(np.zeros(int(gapl*SR),np.float32)); t+=gapl
        parts.append(seg_); marks.append([round(t+pad,3), round(t+len(seg_)/SR-pad,3)]); t+=len(seg_)/SR
    return fit(np.concatenate(parts)), marks
SEQ=[]; add=lambda k,x,g: SEQ.append((k,x,g))
add("s1",fit(nl["s1"]),0.5)
add("s2",fit(nl["s2"]),0.4)
for n,k in (("02","ba"),("03","ta"),("05","dja")): add(f"d_{k}",letter(f"H2-damma-{n}"),0.9 if k=="ba" else 0.7)
add("s3",fit(nl["s3"]),0.5)
for n,k in (("02","ba"),("03","ta"),("05","dja")):
    add(f"g_{k}_f",letter(f"H2-fatha-{n}"),0.7 if k=="ba" else 0.6)
    add(f"g_{k}_k",letter(f"H2-kasra-{n}"),0.35)
    add(f"g_{k}_d",letter(f"H2-damma-{n}"),0.35)
add("s4",fit(nl["s4"]),0.5)
add("d4",letter("H2-damma-02"),0.9)
add("s5",fit(nl["s5"]),0.6)
add("w_kutiba",None,0.5)
add("s6a",fit(nl["s6a"]),0.5)
for k in ("khuliqa","duriba","jumi3a"): add("w_"+k,None,0.55)
add("s6b",fit(nl["s6b"]),0.5)
for k in ("kabura","yahabu"): add("w_"+k,None,0.55)
add("s7",fit(nl["s7"]),0.5)
WF={"w_kutiba":"Page8-02","w_khuliqa":"Page8-01","w_duriba":"Page8-04","w_jumi3a":"Page8-10","w_kabura":"Page8-03","w_yahabu":"Page8-25"}
out=[]; t=0.0; tl={}
for k,x,gap in SEQ:
    marks=None
    if x is None: x,marks=word(WF[k])
    t+=gap; out.append(np.zeros(int(gap*SR),np.float32)); tl[k]=[round(t,3),round(t+len(x)/SR,3)]
    if marks: tl[k+"_delen"]=[[round(t+a,3),round(t+b,3)] for a,b in marks]
    out.append(x); t+=len(x)/SR
    if k=="d4": out.append(np.zeros(int(1.6*SR),np.float32)); t+=1.6; tl["d4_lang_einde"]=round(t,3)   # stille lange waaw-balk (geen originele opname beschikbaar)
tail=3.5; out.append(np.zeros(int(tail*SR),np.float32)); t+=tail
y=np.clip(np.concatenate(out),-1,1); tl["_kaart"]=KAART; tl["_totaal"]=round(t,3)
json.dump(tl,open(f"{HERE}/timeline.json","w"),indent=1)
os.makedirs(f"{HERE}/../uit",exist_ok=True); raw=f"{HERE}/_tmp.raw"; y.astype("<f4").tofile(raw)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i",raw,"-af","loudnorm=I=-18:TP=-2:LRA=7","-ar","44100","-b:a","192k",f"{HERE}/../uit/voiceover.mp3"],check=True)
os.remove(raw); print(json.dumps({k:v for k,v in tl.items() if not k.endswith("_delen") and k!="_kaart"}))
