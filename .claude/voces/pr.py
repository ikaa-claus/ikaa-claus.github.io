import sherpa_onnx as S,soundfile as sf,numpy as np,time,glob
d=glob.glob('/tmp/voz/st/*')[0]+'/'
def carga():
    c=S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=S.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx',text_encoder=d+'text_encoder.int8.onnx',vector_estimator=d+'vector_estimator.int8.onnx',vocoder=d+'vocoder.int8.onnx',tts_json=d+'tts.json',unicode_indexer=d+'unicode_indexer.bin',voice_style=d+'voice.bin'),num_threads=1))
    return S.OfflineTts(c)
def di(t,texto,sid,vel=1.0,pasos=16):
    g=S.GenerationConfig();g.sid=sid;g.speed=vel;g.num_steps=pasos;g.extra={'lang':'es'};a=t.generate(texto,g);return np.array(a.samples),a.sample_rate
def f0(x,sr):
    r=[]
    for i in range(0,len(x)-2048,1024):
        w=x[i:i+2048];
        if np.sqrt((w**2).mean())<.03: continue
        c=np.correlate(w,w,'full')[2047:];lo,hi=int(sr/400),int(sr/65);k=lo+c[lo:hi].argmax()
        if c[k]>.5*c[0]: r.append(sr/k)
    return (np.median(r),np.std(np.log2(np.array(r)))*12) if r else (0,0)
if __name__=='__main__':
    t=carga();print(t.num_speakers,t.sample_rate)
    for s in range(t.num_speakers):
        t0=time.time();x,sr=di(t,'¡Buenos días, isla Copal! ¿Vas a cuidar la isla o nomás viniste a estrenar capa?',s);sf.write(f'/tmp/voz/s{s}.wav',x,sr);print(s,'dur %.1f'%(len(x)/sr),'F0 %.0f var %.1f'%f0(x,sr),'t %.1f'%(time.time()-t0))
