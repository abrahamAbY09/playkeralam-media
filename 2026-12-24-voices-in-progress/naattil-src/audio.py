import sys; sys.path.insert(0,'../common'); from snd import *
T,N,v,s,F,W=setup('.')
e=W[9][3]; ans=W[1][3]; tap=W[2][5]; lit=W[3][3]; only=W[5][2]; home=W[6][2]; race=W[7][1]
m=groove(N,T,drop=F[1],end=e,mood='festive',light=[(F[2],F[3]),(F[6],F[7])],riser=(F[3],lit))
put(s,pop(),.1,.7); put(s,boing(),W[0][1],.7)
put(s,whoosh(.5,2200,500),ans-.45,.8); put(s,thud(),ans-.05,1); put(s,ding(1200),ans,.7)
for i in range(6): put(s,tick(),F[2]+.2+i*(tap-F[2]-.5)/6,.7)
put(s,whoosh(.3),tap-.25,.6); put(s,click(),tap,1.4); put(s,ding(1568),tap+.02,.8)
put(s,whoosh(.45,300,2600),lit-.05,1); put(s,chime((1046,1318,1568,2093,2637),.07),lit+.03,1.1)
for i in range(3): put(s,creak(.3),W[4][3]+.1+i*.35,.7)
put(s,whoosh(.35,700,3200),W[5][1]-.15,1); put(s,whoosh(.35,700,3200),W[5][1]+.1,.8)
for i in range(22): put(s,ding(1568*2**((i*5%12)/12))*.5,only+i*.045,.5)
put(s,whoosh(.9,300,2600),W[6][1]+.05,.9); put(s,chime((1318,1760,2093),.08),home+.35,.9); put(s,thud(),home+.35,.7)
put(s,crowd(2.6),race,1.2); put(s,crowd(F[9]-F[8]),F[8],1.4)
t=F[7]+.25
while t<F[9]-.15: put(s,thud(),t,.55); put(s,splat()*.5,t+.06,.25); t+=60/126
put(s,whoosh(.5),W[8][3]-.25,.8)
put(s,whoosh(.6),e-.25,.7); put(s,chime((1046,1318,1568,2093),.09),e+.1,.9); put(s,crowd(2.5),e,.9)
write_stems('.',v,m,s)
