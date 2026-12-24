"""python3 timing.py REEL: line starts and word frames from the recorded voice (estimates for lines not voiced yet).
Writes web/timing.js (the story reads it, so the picture always follows the voice), work/timing.json and script.json f0/f1."""
import json,sys,re,pathlib
R=pathlib.Path(sys.argv[1]); S=json.load(open(R/'script.json')); sp=R/'vo/spans.json'
P=json.load(open(sp)) if sp.exists() else {}; Wd=json.load(open(R/'words.json')) if (R/'words.json').exists() else {}
F=[];W=[];E=[];t=0;est=[]
for i,l in enumerate(S['lines']):
    k=str(l['n']); last=i==len(S['lines'])-1; txt=re.sub(r'\[[^\]]*\]','',l['ml']).split()
    if k in P and k in Wd: p=P[k]; ws=[w['start'] for w in Wd[k] if w['text'].strip() and not w['text'].startswith('[')]
    else:
        est.append(l['n']); d=len(' '.join(txt))/12.5; p={'on':.08,'off':.08+d}; c=0; ws=[]
        for w in txt: ws.append(.08+d*c/len(' '.join(txt))); c+=len(w)+1
    F.append(round(t*30)); W.append([round((t+.06+max(0,x-p['on']))*30) for x in ws]); E.append(round((t+.06+p['off']-p['on'])*30))
    t+=.06+p['off']-p['on']+(S['tail'] if last else l.get('gap',S['gap']))
N=round(t*30)
for i,l in enumerate(S['lines']): l['f0']=F[i]; l['f1']=F[i+1] if i+1<len(F) else N
# opener: start at the pause just before the game's name (the words after the last audio tag)
k=str(S['lines'][-1]['n'])
if k in P and k in Wd:
    nm=[w['start'] for i,w in enumerate(Wd[k]) if any(x['text']=='[excited]' for x in Wd[k][:i]) and w['text'].strip() and not w['text'].startswith('[')][0]
    d=[abs(p[1]-nm) for p in P[k]['pauses']]; i=d.index(min(d)); S['opener']['fromPause']=i; print('opener pause',i,'off by',round(d[i],2),'s')
S['sourceFrames']=N; S['opener']['frames']=[N-89,N-7]
json.dump(S,open(R/'script.json','w'),ensure_ascii=False,indent=1); (R/'work').mkdir(exist_ok=True)
json.dump({'F':F,'W':W,'E':E,'N':N},open(R/'work/timing.json','w'))
(R/'web').mkdir(exist_ok=True); open(R/'web/timing.js','w').write(f'export const F={json.dumps(F+[N])}, W={json.dumps(W)}, E={json.dumps(E)}, N={N};\n')
print('estimated lines:',est or 'none','| N',N,round(N/30,1),'s'); [print(i+1,F[i],W[i],'end',E[i],txt['en']) for i,txt in enumerate(S['lines'])]
