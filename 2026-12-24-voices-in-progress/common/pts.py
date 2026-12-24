import json,sys
t=json.load(open(sys.argv[1]+'/work/timing.json'));F=t['F']+[t['N']];o=[]
for a,b in zip(F,F[1:]): o+=[a+6,(a+b)//2,b-6]
print(','.join(map(str,o)))
