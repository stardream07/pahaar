// Original instrumental score. Soft felt keys, a low sustained fifth and bell overtones.
import {writeFileSync} from 'node:fs'
const rate=44100,seconds=Number(process.argv[2]),frames=Math.ceil(seconds*rate)
const pcm=new Float32Array(frames*2),tau=2*Math.PI
function key(at,midi,gain,hold,pan,soft=false){
 const omega=tau*440*2**((midi-69)/12)
 for(let k=0;k<rate*hold;k++){
 const t=k/rate,i=2*(Math.floor(at*rate)+k)
 if(i>=pcm.length)break
 const env=Math.min(1,t/(soft?.8:.025))*Math.exp(-t*(soft?.31:1.05))*Math.min(1,(hold-t)*3)
 const v=gain*env*(Math.sin(omega*t)+.28*Math.sin(omega*t*1.002)+.18*Math.sin(omega*t*2.001)+.07*Math.sin(omega*t*3.002))
 pcm[i]+=v*(1-pan)
 pcm[i+1]+=v*(1+pan)
 }
}
const chords=[[38,57,62,66],[35,54,59,62],[31,50,57,59],[33,52,57,62],[38,54,57,64],[30,49,57,61],[31,50,55,59],[33,52,57,61]]
const phrase=[74,76,78,81,78,76,74,71,69,71,74,76,73,69,66,69]
for(let bar=0;bar*4<seconds;bar++){
 const t=bar*4,c=seconds-t<6?chords[0]:chords[bar%8]
 key(t,c[0],.098,7,0,true)
 key(t+.2,c[0]+7,.039,6,.12,true)
 if(seconds-t<6){key(t+.8,74,.062,6,-.15);key(t+1.6,69,.042,6,.12);break}
 for(let j=0;j<(bar%8===6?2:4);j++)key(t+j*.82,c[[1,2,3,2][j]],.054,4,j%2?.28:-.27)
 if(bar%4!==3&&bar%8!==4&&bar%8!==5)for(let j=0;j<2;j++){
 const note=phrase[(bar*2+j)%16]
 key(t+.47+j*1.66,note,.053,4,.05)
 key(t+.87+j*1.66,note,.012,3,-.38)
 }
}
const wav=Buffer.alloc(frames*4+44)
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22)
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34)
wav.write('data',36);wav.writeUInt32LE(wav.length-44,40)
for(let i=0;i<pcm.length;i++){
 const t=i/(2*rate)
 wav.writeInt16LE(Math.round(30000*Math.tanh(pcm[i])*Math.min(1,t/2,(seconds-t)/4)),44+i*2)
}
writeFileSync('score.wav',wav)
