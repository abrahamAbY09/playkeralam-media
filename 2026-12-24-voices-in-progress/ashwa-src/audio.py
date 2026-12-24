import sys; sys.path.insert(0,'../common'); from snd import *
T,N,v,s,F,W=setup('.')
e=W[8][3]; no=W[2][2]; yes=W[3][2]; su=W[4][1]; sl=W[5][1]; got=W[6][1]; win=W[7][3]
m=groove(N,T,drop=W[0][1],end=e,mood='chase',light=[(F[1],F[2])],riser=(F[5],got))
def gallop(a,b):
    t=a; k=0
    while t<b:
        for d in (0,.08,.16):
            if t+d<b: x=tone(lambda u:320-900*u,.06)*env(int(.06*SR),d=.018,r=.02); put(s,x,t+d,.75)
        t+=.34
gallop(.05,F[1]); put(s,whoosh(.6),W[0][1]-.2,.6); put(s,boing(),F[1]+.75,.7); put(s,pop(),W[1][4],.8)
for h in (no,yes): put(s,whoosh(.3),h-.2,.7); put(s,clang(),h-.05,.7)
put(s,buzz(.3),no,.7); put(s,chime((1318,1760),.09),yes,.8); gallop(no+.2,F[3]); gallop(yes+.2,F[4])
put(s,whoosh(.4,300,1800),su-.25,.8); put(s,thud(),su+.05,1.1); put(s,whoosh(.7,300,2600),su+.25,.8); put(s,thud(),su+1.0,.8)
gallop(F[5],sl); put(s,skid(.6),sl-.05,.8); put(s,boing(),sl+.15,1); put(s,thud(),sl+.78,1.1); gallop(sl+.9,F[6])
put(s,whoosh(.35),got-.3,.9); put(s,thud(),got,1.1); put(s,chime((1046,1318,1568,2093,2637),.07),got+.05,1.1); put(s,crowd(1.6),got,1.4)
t=F[7]+.1; k=0
while t<win-.2: put(s,blip(440*2**((k%24)/24),.05),t,.5); t+=max(.05,(win-F[7])/30); k+=1
gallop(F[7],win); put(s,chime((1318,1568,2093),.08),win,1); put(s,crowd(1.4),win,1.4)
put(s,whoosh(.6),e-.25,.7); put(s,chime((1046,1318,1568,2093),.09),e+.1,.9); put(s,crowd(2.5),e,.9)
write_stems('.',v,m,s)
