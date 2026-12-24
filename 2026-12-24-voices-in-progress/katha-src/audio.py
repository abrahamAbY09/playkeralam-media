import sys; sys.path.insert(0,'../common'); from snd import *
T,N,v,s,F,W=setup('.')
m=groove(N,T,drop=F[1],end=W[8][3],mood='mystery',light=[(F[3],F[4])],riser=(F[3]+.6,F[4]))
put(s,creak(.8),.4,.8); put(s,whoosh(.7,300,1800),.8,.7); put(s,thud(),1.5,.8)
for i in range(4): put(s,whoosh(.25,500,2200),F[1]+i*.12,.5); put(s,pop(),F[1]+.3+i*.12,.7)
r=W[1][3]; put(s,whoosh(.4),r-.3,.7); put(s,thud(),r,1); put(s,rattle(20,.5),r+.1,.9)
o=W[2][2]; put(s,clang(),o-.2,.9); put(s,creak(.6),o,1); put(s,thud(),o+.1,1.2); put(s,ghost(1.8),o+.3,1.1); put(s,bells(14,1.8),o+.4,.6)
put(s,whoosh(.4),F[3]+.05,.5)
t=F[3]+.7; k=0
while t<F[4]-.1: put(s,tick(),t,1 if k%2==0 else .7); t+=.3; k+=1
for a,b in ((4,(3,4)),(5,(2,3))):
    put(s,buzz(.35),F[a]+.07,.9)
    for w in b: put(s,whoosh(.25,500,2500),W[a][w]-.2,.6); put(s,ding(1568),W[a][w],.7)
a=F[6]+.1; put(s,whoosh(.4,400,3000),a-.05,.9); put(s,chime((1046,1318,1568,2093,2637),.07),a+.3,1); put(s,crowd(1.8),a+.3,1.5)
for i in range(10): put(s,thud(),F[7]+.1+(i*4+11)/30,.55); put(s,blip(392*2**(i/12),.08),F[7]+.1+(i*4+11)/30,.5)
put(s,boing(),W[7][5],.8); e=W[8][3]; put(s,whoosh(.6),e-.25,.7); put(s,chime((1046,1318,1568,2093),.09),e+.1,.9); put(s,crowd(2.5),e,.9)
write_stems('.',v,m,s)
