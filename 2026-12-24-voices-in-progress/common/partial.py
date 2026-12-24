"""python3 partial.py REEL: wavs + spans for the lines already in the voice cache."""
import json,sys,pathlib,subprocess
R=pathlib.Path(sys.argv[1]).resolve(); M=pathlib.Path('/home/claude/abrahamaby09/playkeralam-media/automation'); sys.path.insert(0,str(M/'cartoon/tools'))
import vo_lines as v
u=json.load(open(M/'voice-usage.json')); L=[]
def walk(o):
    if isinstance(o,dict):
        if 'prompt' in o and 'key' in o: L.append(o)
        for x in o.values(): walk(x)
    elif isinstance(o,list): [walk(x) for x in o]
walk(u); K={o['prompt']:o['key'] for o in L if o.get('status')=='stored'}
S=json.load(open(R/'script.json')); sp={}
for l in S['lines']:
    if l['ml'] in K:
        p=R/'vo/wav'/f"l{l['n']}.wav"; v.ffmpeg_to_48k(M/'voice-cache/eleven'/(K[l['ml']]+'.mp3'),p); sp[str(l['n'])]=v.spans_of(v.read_wav(p))
(R/'vo').mkdir(exist_ok=True); json.dump(sp,open(R/'vo/spans.json','w'),indent=1); print('voiced',list(sp))
