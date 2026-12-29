import json,wave,subprocess,os,warnings;warnings.filterwarnings('ignore')
from piper import PiperVoice
from piper.config import SynthesisConfig as C
V={m:PiperVoice.load(f'/tmp/voz/x-{m}/vits-piper-{m}/{m}.onnx') for m in ['es_MX-claude-high','es_MX-ald-medium']}
c,a='es_MX-claude-high','es_MX-ald-medium'
# voz, tono, velocidad, efecto
P={'J':(c,.92,1.0,''),'T':(c,1.36,1.08,''),'D':(a,.72,1.0,',aecho=0.8:0.5:12:0.25'),'H':(a,1.12,1.03,''),'R':(a,.95,1.0,',tremolo=f=45:d=0.7,highpass=f=300'),'X':(c,1.05,.92,',aecho=0.8:0.7:90|170:0.4|0.25')}
out='/home/user/ikaa-claus.github.io/ikaa/gasolinera/voz';os.makedirs(out,exist_ok=True);dur={}
for l in json.load(open('/tmp/voz/lin.json')):
    m,t,v,e=P[l['q']];s=l['s'].replace('fuuush','fush').replace('…','...')
    with wave.open('/tmp/voz/t.wav','wb') as w: V[m].synthesize_wav(s,w,syn_config=C(length_scale=1/1.04))
    f=f"asetrate={int(22050*t)},aresample=22050,atempo={v/t:.4f}{e},silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-16:TP=-1.5"
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/voz/t.wav','-af',f,'-ar','24000','-ac','1','-b:a','40k',f"{out}/{l['id']}.mp3"],check=True)
    dur[l['id']]=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f"{out}/{l['id']}.mp3"],capture_output=True,text=True).stdout or 0)
print(len(dur),'lineas',round(sum(dur.values())/60,1),'min');json.dump(dur,open('/tmp/voz/dur.json','w'))
