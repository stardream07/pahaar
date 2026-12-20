"""Create a private voice track per scene. No audio or script goes to a TTS service."""
from pathlib import Path
import json, re
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

model = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
out=Path("spoken")
out.mkdir(exist_ok=True)
script=json.loads(Path("narration.json").read_text())
# Local place names, brand names and initialisms, for the English narrator.
terms={"Chandigarh":"tʃˌʌndɪɡˈɑːɹ","Tirthan":"tˈiːɹtən","PAHAAR":"pəhˈɑːɹ","VAAPSI":"vˈɑːpsi","Kufri":"kˈʊfɹi","Dhalli":"dˈʌli","Shimla":"ʃˈɪmlə","Delhi":"dˈɛli","AWS SDK":"ˈeɪ dˈʌbəljuː ˈɛs, ˌɛs diː kˈeɪ","DynamoDB":"dˈaɪnəmoʊ dˌiːbˈiː"}
def phonemes(text):
    text=text.translate(str.maketrans({"’":"'","“":"","”":""})).replace("it's, ","it's ")
    # Keep sentence intonation and punctuation by phonemizing whole clauses.
    phon=model.tokenizer.phonemize
    parts=re.split('('+('|'.join(terms))+')',text)
    def speak(p):
        if p in terms: return terms[p]
        if not p.strip():return ''
        if not re.search('[a-zA-Z]',p):return p.strip()
        return phon(p.strip(),lang="en-us")
    return re.sub(r' +([.,!?])',r'\1',' '.join(map(speak,parts))).strip()

# Align short caption phrases with the gaps in this particular reading.
def captions(line,data,sr):
    words=line.split()
    spans=[]
    while len(' '.join(words))>67:
        n=max(k for k in range(1,len(words)+1) if len(' '.join(words[:k]))<=67)
        # Prefer sentence boundaries, then a balanced break between clauses.
        valid=range(max(3,n//2),n+1)
        def penalty(k):
            a=' '.join(words[:k])
            return (0 if a[-1] in '.?!' else 6 if a[-1] in ',;' else 16)+abs(len(a)-46)*.33+(25 if len(words)-k<3 else 0)
        n=min(valid,key=penalty)
        spans.append(' '.join(words[:n]))
        words=words[n:]
    spans.append(' '.join(words))
    def weight(s):
        return len(s)+sum(5 for c in s if c in '.?!')+sum(2 for c in s if c==',')+s.count('AWS SDK')*15
    total=sum(map(weight,spans))
    starts=[0]
    used=0
    for s in spans[:-1]:
        used+=weight(s)
        t=used/total*len(data)/sr
        near=np.arange(max(t-.45,starts[-1]+.9),min(t+.45,len(data)/sr-.9),.012)
        def cost(x):
            sig=data[int((x-.035)*sr):int((x+.035)*sr)]
            return np.mean(np.abs(sig))+.006*abs(x-t)
        starts.append(round(float(min(near,key=cost)) if len(near) else t,3))
    return list(zip(starts,spans))
subtitles={}
lengths={}
for key,line in script.items():
    ph=phonemes(line)
    print(key,ph,flush=True)
    data,sr=model.create(ph,voice="af_heart",speed=(.88 if key in {"snow","visitor","home","brand","end","sign"} else .95),lang="en-us",is_phonemes=True)
    active=np.flatnonzero(np.abs(data)>.008)
    data=data[max(0,active[0]-int(sr*.08)):active[-1]+int(sr*.15)]
    assert np.isfinite(data).all() and len(data)>sr
    data=data*.83/max(abs(data))
    fade=np.linspace(0,1,int(sr*.008))
    data[:len(fade)]*=fade
    data[-len(fade):]*=fade[::-1]
    sf.write(out/(key+".wav"),data,sr)
    subtitles[key]=captions(line,data,sr)
    lengths[key]=round(len(data)/sr,3)
(out/'captions.json').write_text(json.dumps(subtitles,ensure_ascii=False))
(out/'timing.json').write_text(json.dumps(lengths))
print(lengths, "Narration duration", sum(lengths.values()))
