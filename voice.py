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
terms={"PAHAAR":"pəhˈɑːɹ","VAAPSI":"vˈɑːpsi","Kufri":"kˈʊfɹi","Dhalli":"dˈəli","Shimla":"ʃˈɪmlə","Delhi":"dˈɛli","AWS SDK":"ˈeɪ dˈʌbəljuː ˈɛs, ˌɛs diː kˈeɪ","DynamoDB":"dˈaɪnəmoʊ dˌiːbˈiː"}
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
    lengths[key]=round(len(data)/sr,3)
(out/'timing.json').write_text(json.dumps(lengths))
print(lengths, "Narration duration", sum(lengths.values()))
