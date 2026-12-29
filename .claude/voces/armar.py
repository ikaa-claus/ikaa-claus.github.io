import json
T={'0_0':'cheerful','0_1':'teasing','0_2':'chuckles','0_3':'warmly','1_1':'playfully','2_0':'excited','2_1':'nervous','2_2':'laughs','3_0':'excited','3_1':'laughs','3_2':'teasing','4_0':'proud','4_1':'whispers','5_1':'panicked','5_2':'shouting','6_0':'urgent','6_2':'confused','7_0':'shouting','7_1':'angry','8_0':'menacing','8_1':'bitter','8_2':'evil laugh','8_3':'determined','8_4':'worried','9_0':'panicked','9_1':'gasps','9_2':'shouting','10_0':'relieved','10_1':'confident','10_2':'laughs','10_3':'proud','11_0':'excited','12_0':'excited','12_1':'nostalgic','12_2':'straining','12_3':'curious','13_0':'whispers','13_2':'whispers','14_0':'excited','14_1':'sarcastic','15_0':'menacing','15_1':'weakly','15_2':'panicked','15_3':'determined','15_4':'hopeful','16_0':'shouting','16_1':'relieved','16_2':'urgent','17_0':'laughs','17_1':'sad','17_2':'softly','17_3':'sighs','18_0':'alarmed','18_2':'worried','18_4':'excited','19_0':'furious','19_1':'coldly','19_2':'sarcastic','20_0':'gasps','20_2':'determined','21_0':'worried','21_2':'warmly','22_0':'annoyed','22_1':'sinister','23_0':'furious','23_1':'shouting','23_2':'shouting','23_3':'pleading','23_4':'sad','24_0':'defeated','24_1':'grave','24_2':'softly','24_3':'sad','24_4':'panicked','25_0':'terrified','25_1':'moved','25_2':'brave','26_0':'shouting','26_1':'shouting','26_2':'excited','27_0':'scared','27_1':'panicked','27_2':'shouting','27_3':'desperate','28_0':'determined','28_1':'shouting','28_2':'shouting','28_3':'panicked','28_4':'shouting','30_0':'whispers','30_1':'nervous','30_3':'laughs','30_4':'warmly','s_ladron':'alarmed','s_fuego':'alarmed','s_rescate':'worried','s_libre':'happy','s_linea':'excited','t_0v':'cheerful','t_5v':'excited','t_9v':'proud'}
C={'panicked':'scared','determined':'firm','excited':None,'shouting':None,'cheerful':None,'alarmed':None,'terrified':'scared','furious':'angry','desperate':'scared','nostalgic':'softly','defeated':'sad','confident':None,'proud':None,'playfully':None,'sarcastic':'dry','relieved':'sighs'}
K={'5_2','7_0','23_2','28_4','26_0'}
T={k:('shouts' if k in K else C.get(v,v)) for k,v in T.items()};T={k:v for k,v in T.items() if v}
for k in ['0_1','3_2','6_0','6_2','12_3','7_1','9_1','11_0','12_2','8_0','27_1','25_0','26_2','t_0v','20_2','s_rescate','s_libre']: T.pop(k,None)
D=json.load(open('todo.json'));V={'J':'qHkrJuifPpn95wK3rm2A','T':'EK54is7sa3aPFLD9BwCC','D':'pqHfZKP75CvOlQylNhV4','H':'cgSgspJ2msm6clMCkdW9'}
D=[x for x in D if x['q'] in V and not x['id'].startswith('29_') and x['id']!='t_3m']
for x in D: s=x['s'].replace('la equis','X').replace('fuuush','fuush'); x['t']=(f"[{T[x['id']]}] " if x['id'] in T else '')+s
print(len(D),sum(len(x['t']) for x in D),sum(len(x['s']) for x in D),sum(len(x['s']) for x in D if x['id'][0]=='t'))
json.dump(D,open('emo/D.json','w'))
G=[[],[],[],[]];
for x in D:
    a=x['id'].split('_')[0];G[3 if a in 'st' else 0 if int(a)<12 else 1 if int(a)<20 else 2].append(x)
for i,g in enumerate(G): json.dump([x['id'] for x in g],open(f'emo/ids{i}.json','w'));print(i,len(g),sum(len(x['t']) for x in g))
import sys
if len(sys.argv)>1:
    g=G[int(sys.argv[1])];print(json.dumps([{'speakerName':x['q'],'text':x['t']} for x in g],ensure_ascii=False))
