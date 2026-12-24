import sys; sys.path.insert(0,'../common'); from snd import *
T,N,v,s,F,W=setup('.')
e=W[8][2]; on=W[0][2]; ty=W[1][3]-.13; I=W[2][1]; n=W[2][2]; yr=W[4][2]; sa=W[5][1]; go=W[5][3]; q=W[6][2]; six=W[7][3]
m=groove(N,T,drop=on,end=e,mood='festive',riser=(F[6],q))
def whistle(d=.8): return sum(tone(f,d) for f in (660,784,988))*env(int(d*SR),a=.04,d=1.2,sus=.7,r=.15)*.2
put(s,whistle(.9),.15,1.0); put(s,whistle(.35),on-.05,.8); put(s,whistle(.6),e+.5,.7)
t=.1
while t<T-.5:                                            # wheels on rail joints, low under everything
    for d in (0,.13): put(s,lpv(noise(.05),900)*env(int(.05*SR),d=.015,r=.01),t+d,.55)
    t+=.62
for i in range(13): put(s,click(),ty+i*2.2/30,1.6)
put(s,chime((1318,1760),.08),I,.9); put(s,whoosh(.6),I,.7)
for i in range(16): put(s,blip(523*2**(i/14),.05),n-.1+i*.07,.5)
for i in range(3): put(s,rattle(14,.25),F[3]+(4+i*9)/30,1); put(s,ding(1318*2**(i/8)),F[3]+(14+i*9)/30,.5)
t=yr-.2
while t<F[5]-.2: put(s,rattle(18,.25),t,1.1); put(s,click(),t,1.4); t+=16/30
put(s,rattle(18,.25),F[4]+.05,1); put(s,thud(),sa+.12,1.2); put(s,ding(1568),sa+.15,.6); put(s,whoosh(.4),go,.7)
put(s,whistle(.5),q-1.1,.6); put(s,clang(),q,1.3); put(s,thud(),q,1.2); put(s,chime((1318,1760,2093),.08),q+.5,.9)
for i in range(6): put(s,rattle(10,.18),F[7]+(8+i*4)/30,1); put(s,pop(),F[7]+(16+i*4)/30,.5)
put(s,buzz(.45),six,.9); put(s,whoosh(.6),e-.25,.7); put(s,chime((1046,1318,1568,2093),.09),e+.1,.9); put(s,crowd(2.5),e,.8)
write_stems('.',v,m,s)
