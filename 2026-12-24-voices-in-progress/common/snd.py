import pathlib,sys,json
import numpy as np
sys.path.insert(0,'/home/claude/abrahamaby09/playkeralam-media/automation/cartoon/tools')
from sfxlib import *  # noqa
def setup(R, boost=()):
    W,E,T,N=load_warp(R); v=voice_track(R,W,N); t=json.load(open(f'{R}/work/timing.json')); g=np.ones(N,np.float32)
    P=json.load(open(f'{R}/vo/spans.json')); ref=sorted(p['rms_db'] for p in P.values())[len(P)//2]
    for l in W['lines']:
        d=ref-2-P[str(l['n'])]['rms_db']           # only lines well below the rest (whispers) are lifted, 9 dB at most
        if d>2: a,b=int(max(0,l['speech_on']-.08)*SR),int((l['speech_off']+.1)*SR); g[a:b]=10**(min(9,d)/20); print('lifted line',l['n'],round(min(9,d),1),'dB')
    F=[x/30 for x in t['F']]+[T]; WW=[[x/30 for x in w] for w in t['W']]
    return T,N,v*g,np.zeros(N,np.float32),F,WW
def boing():
    d=.3; return tone(lambda t:220+260*t/d,d)*env(int(d*SR),d=.12,r=.05)*.5
def creak(d=.7):
    x=tone(lambda t:90+60*np.sin(2*np.pi*3*t)+40*t,d,'saw'); return lpv(hpv(x,300),1800)*np.sin(np.pi*np.linspace(0,1,len(x)))*.3
def ghost(d=1.4):
    return (tone(lambda t:420+130*np.sin(2*np.pi*2.2*t)-120*t,d)+.4*tone(lambda t:426+130*np.sin(2*np.pi*2.2*t)-120*t,d))*np.sin(np.pi*np.linspace(0,1,int(d*SR)))*.35
def bells(n=10,d=1.0):
    o=np.zeros(int((d+.4)*SR),np.float32)
    for i in range(n): put(o,ding(2600+300*(i%4))*.5,i*d/n)
    return o
