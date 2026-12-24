import sys; sys.path.insert(0,'../common'); from snd import *
T,N,v,s,F,W=setup('.')
e=W[8][3]; put_=W[0][4]
m=groove(N,T,drop=F[1],end=e,mood='playful',light=[(F[5],F[6])],riser=(F[4],F[5]))
for i in range(5): put(s,pop()*.6,.15+i*.28,.7)
put(s,boing(),28/30,.8); put(s,creak(.5),put_-.35,.8); put(s,clang(),put_,.7); put(s,thud(),put_,.9)
t=F[1]+.1
while t<F[2]: put(s,tick(),t,.8); put(s,pop(),t+.1,.35); t+=.35
put(s,creak(.6),F[2]+.1,.9); put(s,whoosh(.35),W[2][1]-.25,.6); put(s,boing(),W[2][1]+.1,.6); put(s,whoosh(.35),W[2][2]-.25,.6); put(s,rattle(30,.4),W[2][2]+.15,.9); put(s,pop(),W[2][2]+.25,.8)
put(s,rattle(40,.8),F[3]+.1,.8); put(s,creak(.45),W[3][2]-.1,1); put(s,clang(),W[3][2]+.2,.5); put(s,creak(.7),W[3][3]-.1,.8); put(s,skid(.5),W[3][3],.35); put(s,whoosh(.45,600,3000),W[3][4],1); put(s,thud(),W[3][4]+.75,1)
t=F[4]+.1; k=0
while t<F[5]-.1: put(s,tick(),t,1 if k%2==0 else .7); put(s,thud(),t+.08,.25); t+=.3; k+=1
put(s,buzz(.15),F[5]+.08,.6); put(s,click(),F[5]+.27,1.5); put(s,ghost(1.2),F[5]+.5,.35)
for i in range(6): put(s,ding(3100)*.35,F[5]+.5+i*.28,.5)
for i in range(4): put(s,blip(660*2**(i/6),.08),F[6]+.1+i*.09,.7)
put(s,whoosh(.35),W[6][2]-.25,.7); put(s,chime((1318,1760),.09),W[6][2]+.1,.8)
g=W[7][0]+14/30; put(s,rattle(30,.4),g-.45,1); put(s,whoosh(.4),g-.3,.8); put(s,chime((1046,1318,1568,2093,2637),.07),g,1.1); put(s,crowd(1.8),g,1.5)
put(s,whoosh(.6),e-.25,.7); put(s,chime((1046,1318,1568,2093),.09),e+.1,.9); put(s,crowd(2.5),e,.9)
write_stems('.',v,m,s)
