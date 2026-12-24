import sys; sys.path.insert(0,'../common'); from snd import *
T,N,v,s,F,W=setup('.')
stab=W[1][4]; off=W[2][1]; hun=W[4][3]; e=W[9][3]
m=groove(N,T,drop=W[0][3],end=e,mood='playful',light=[(F[2],F[3])],riser=(F[4],hun))
for i in range(5): put(s,boing(),.2+i*.5,.35)
put(s,pop(),W[0][3],.8); put(s,whoosh(.8,300,2000),F[1]+.05,.8); put(s,whoosh(.35,800,3500),stab-.3,1); put(s,thud(),stab,1.2)
put(s,buzz(.45),off-.1,.9)
for i in range(14): put(s,tick(),off+i*.03,1)
n=12; a,b=F[3]+.2,hun-.5
for i in range(n): put(s,blip(440*2**(i/12),.07),a+(b-a)*i/n,.6)
put(s,whoosh(.3),hun-.3,.8); put(s,thud(),hun,1); put(s,chime((1046,1318,1568,2093,2637),.07),hun+.03,1.1); put(s,crowd(1.6),hun,1.4)
for i in range(14): put(s,pop(),F[5]+.12+i*1.3/30,.6)
put(s,rattle(70,1.0),F[6]+.1,1.0); put(s,rattle(220,1.9),F[7]+.5,1.3); put(s,whoosh(1.2,200,1500),F[7]+.3,.8)
for i in range(10): put(s,thud(),F[8]+(15+i*5)/30,.5); put(s,ding(1046*2**(i/12)),F[8]+(15+i*5)/30,.5)
put(s,whoosh(.6),e-.25,.7); put(s,chime((1046,1318,1568,2093),.09),e+.1,.9); put(s,crowd(2.5),e,.9)
write_stems('.',v,m,s)
