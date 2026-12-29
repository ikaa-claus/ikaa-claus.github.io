# uso: v/bin/python -I emo.py trabajo.json  → {mp3, ids:[...], turnos:[[ini,dur],...]}
import sys,json,subprocess,os
sys.path.insert(0,'/tmp/voz');sys.argv,A=['x','0','1'],sys.argv[1]
import pr,numpy as np,soundfile as sf
src=open('/tmp/voz/gen3.py').read().split('t=pr.carga()')[0];exec(src)
W=json.load(open(A));T={l['id']:l for l in json.load(open('/tmp/voz/todo.json'))};o='/tmp/voz/emo/out/';os.makedirs(o,exist_ok=True)
for i,(a,d) in zip(W['ids'],W['turnos']):
    f=o+i+'.mp3';E={'R':',tremolo=f=38:d=0.55,highpass=f=220,flanger=delay=3:depth=1:regen=50:speed=.3','X':',aecho=0.8:0.7:90|170:0.35|0.2'}
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(a),'-t',str(d),'-i',W['mp3'],'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.08'+E.get(T[i]['q'],'')+',loudnorm=I=-16:TP=-1.5','-ar','44100','-ac','1','-b:a','64k',f],check=True)
    x,sr=sf.read(f,dtype='float32');h=oye(x,sr);s=T[i]['s'];e=dist(nor(s),nor(h));print(i,T[i]['q'],round(len(x)/sr,1),'s F0 %.0f var %.1f'%pr.f0(x,sr),'err',round(e,2),'' if e<=.1 else s+' >> '+h,flush=True)
