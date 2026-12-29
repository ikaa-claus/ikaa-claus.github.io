import sys,json,re,subprocess,os,glob,numpy as np,soundfile as sf,sherpa_onnx as S,unicodedata
sys.path.insert(0,'/tmp/voz');import pr
n,tot=int(sys.argv[1]),int(sys.argv[2]);out='/tmp/voz/nuevas/';os.makedirs(out,exist_ok=True)
P={'J':(4,1.0),'T':(1,1.08),'D':(9,.96),'H':(5,1.05),'R':(7,1.0),'X':(0,.92)} # voz de Supertonic 3 y velocidad
EF={'R':',tremolo=f=38:d=0.55,highpass=f=220','X':',aecho=0.8:0.7:90|170:0.35|0.2'}
pr.S.OfflineTtsModelConfig
a=glob.glob('/tmp/voz/asr/*')[0]+'/'
R=S.OfflineRecognizer.from_transducer(encoder=a+'encoder.int8.onnx',decoder=a+'decoder.int8.onnx',joiner=a+'joiner.int8.onnx',tokens=a+'tokens.txt',model_type='nemo_transducer',num_threads=1)
nor=lambda s:re.sub(r'[^a-zñ0-9 ]','',''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('ñ','Ñ')) if unicodedata.category(c)!='Mn').lower()).split()
def dist(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]/max(1,len(a))
def oye(x,sr):
    s=R.create_stream();s.accept_waveform(sr,x);R.decode_stream(s);return s.result.text
t=pr.carga();L=json.load(open('/tmp/voz/todo.json'))[n::tot];log={}
for l in L:
    if os.path.exists(out+l['id']+'.mp3'): continue
    s=l['s'].replace('fuuush','fuush').replace('…','...').replace('botón X','botón equis').replace('con X','con equis').replace('usa la Y','usa la i griega');sid,v=P[l['q']];mejor=None
    for k in range(3):
        x,sr=pr.di(t,s,sid,v,14);h=oye(x,sr);e=dist(nor(s),nor(h))
        if mejor is None or e<mejor[0]: mejor=(e,x,h)
        if e<=.08: break
    e,x,h=mejor;w=f'/tmp/voz/t{n}.wav';sf.write(w,x,sr)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af',f"silenceremove=start_periods=1:start_threshold=-45dB{EF.get(l['q'],'')},loudnorm=I=-16:TP=-1.5",'-ar','44100','-ac','1','-b:a','64k',out+l['id']+'.mp3'],check=True)
    print(l['id'],round(e,2),'' if e<=.1 else s+' >> '+h,flush=True)
