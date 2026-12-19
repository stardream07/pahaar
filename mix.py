"""Synchronise the original score and voice takes to the actual browser recording."""
import json, subprocess, math
from pathlib import Path
import numpy as np
import soundfile as sf

read=lambda path: json.loads(Path(path).read_text())
edit=read("edit.json")
captions=read("spoken/captions.json")
sec=edit["seconds"]
takes=edit["timeline"]
length=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0","film.webm"]))
start=length-sec
print(f"Source {length:.2f}s, start {start:.2f}s, final cut {sec:.2f}s")
assert -1.5<start<30 and 85<sec<176
subprocess.run(["node","score.mjs",str(sec)],check=True)
music,sr=sf.read('score.wav',dtype='float32')
voice=np.zeros(math.ceil(sec*24000),np.float32)
rms=lambda a: float(np.sqrt(np.mean(a**2)))
def timestamp(t):
    ms=round(t*1000)
    return f"00:{ms//60000:02}:{ms//1000%60:02},{ms%1000:03}"
srt=[]
prev=0
for item in takes:
    name=item["key"]
    chunk,rate=sf.read("spoken/"+name+".wav",dtype="float32")
    assert rate==24000
    a=item["at"]
    b=a+len(chunk)/rate
    assert a>prev and b<=sec
    prev=b
    idx=round(a*rate)
    # Match the takes while preserving consonants and quiet ends of phrases.
    boost=min(.91/np.max(np.abs(chunk)),.138/rms(chunk))
    voice[idx:idx+len(chunk)]=chunk*boost
    for i,(offset,phrase) in enumerate(captions[name]):
        stop=a+captions[name][i+1][0] if i+1<len(captions[name]) else b+.16
        srt.append(f"{len(srt)+1}\n{timestamp(a+offset)} --> {timestamp(stop)}\n{phrase}\n")
    print(name,round(a,2),round(b,2),round(rms(chunk*boost),4))
assert len(srt)>len(takes)
Path('release/PAHAAR.en.srt').write_text('\n'.join(srt),encoding='utf-8')
# Leave a gentle bed under the narration. Let the last chord resolve on its own.
music*=.024/rms(music)
voice_end=round(prev*sr)
music[voice_end:]*=np.linspace(1,1.6,len(music)-voice_end)[:,None]
print('RMS levels in dB',round(20*np.log10(rms(voice)),1),round(20*np.log10(rms(music)),1))
assert rms(voice)>3*rms(music)
sf.write("narration.wav",voice,24000)
sf.write("bed.wav",music,sr)
fade=sec-1.15
fx=f"[0:v]trim=start={max(0,start)}:duration={sec},setpts=PTS-STARTPTS,fps=25,fade=in:st=0:d=0.5,fade=out:st={fade}:d=1.1,format=yuv420p[v];[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0[voc];[2:a]aresample=48000[bed];[voc][bed]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.94:attack=4:release=55:level=0:latency=1[a]"
subprocess.run(["ffmpeg","-v","error","-i","film.webm","-i","narration.wav","-i","bed.wav",
 "-filter_complex",fx,"-map","[v]","-map","[a]","-metadata","title=PAHAAR | One road home",
 "-c:v","libx264","-preset","veryfast","-crf","16","-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest","release/PAHAAR.mp4"],check=True)
