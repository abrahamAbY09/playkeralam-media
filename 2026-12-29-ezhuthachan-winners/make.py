# Absolute Ezhuthachan winners carousel (4 slides, 1080x1350). Fonts: npm i @fontsource/{luckiest-guy,baloo-chettan-2,poppins} in $FONTS
import base64, json, os, pathlib, html as H
from playwright.sync_api import sync_playwright
W=pathlib.Path(__file__).resolve().parent; ROOT=W.parent
F=pathlib.Path(os.environ['FONTS'])/'node_modules/@fontsource'
b=lambda p: base64.b64encode(pathlib.Path(p).read_bytes()).decode()
src=(ROOT/'2026-12-20-ezhuthachan-story/make.py').read_text()
ns={'O':'#2a1330'}; exec(src[src.index('def arm('):src.index('cx,cy,R=')],ns); P=ns['person']; O='#2a1330'
D=json.loads((W/'winners.json').read_text()); WIN=list(enumerate(D['winners'],1)); N=D['players']
ff=lambda fam,w,p,r='': f"@font-face{{font-family:{fam};font-weight:{w};src:url(data:font/woff2;base64,{b(F/p)}){r}}}"
fonts=(ff('LG',400,'luckiest-guy/files/luckiest-guy-latin-400-normal.woff2')
 +ff('BC',800,'baloo-chettan-2/files/baloo-chettan-2-latin-800-normal.woff2')
 +ff('BC',800,'baloo-chettan-2/files/baloo-chettan-2-malayalam-800-normal.woff2',';unicode-range:U+0D00-0D7F,U+200C-200D'))
LOGO='data:image/png;base64,'+b(ROOT/'automation/assets/logos/play-keralam.png')
import math
rays=''.join(f'<path d="M540 620 L{540+1700*math.cos(math.radians(a)):.0f} {620+1700*math.sin(math.radians(a)):.0f} L{540+1700*math.cos(math.radians(a+7.5)):.0f} {620+1700*math.sin(math.radians(a+7.5)):.0f}Z" fill="#fff3b0" opacity=".28"/>' for a in range(0,360,15))
cloud=lambda x,y,s: f'<g transform="translate({x} {y}) scale({s})"><path d="M0 60 Q-4 24 34 26 Q44 -14 88 0 Q130 -22 148 22 Q190 18 186 60Z" fill="#fffaf0" stroke="{O}" stroke-width="6" stroke-linejoin="round"/></g>'
def T(x,y,s,fs,fill='#fff',fam='LG',sw=0,anchor='middle',maxw=None,rot=0):
    a=f'x="{x}" y="{y}" text-anchor="{anchor}" font-family="{fam}" font-weight="{800 if fam=="BC" else 400}" font-size="{fs}" fill="{fill}"'
    if maxw: a+=f' data-max="{maxw}"'
    if sw: a+=f' stroke="{O}" stroke-width="{sw}" paint-order="stroke" stroke-linejoin="round"'
    if rot: a+=f' transform="rotate({rot} {x} {y})"'
    return f'<text {a}>{H.escape(s)}</text>'
def big(t,y,fs,fill): return T(540,y+10,t,fs,O,sw=30,rot=-2)+T(540,y,t,fs,fill,sw=30,rot=-2)
def frame(n,body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4672b"/><stop offset=".5" stop-color="#ffab3d"/><stop offset="1" stop-color="#ffe08a"/></linearGradient></defs>
<rect width="1080" height="1350" fill="url(#sky)"/>{rays}
<image href="{LOGO}" x="56" y="44" width="116" height="116"/>
<rect x="196" y="62" width="664" height="78" rx="39" fill="{O}"/>{T(528,116,'അബ്സൊല്യൂട്ട് എഴുത്തച്ഛൻ',44,'#ffd84a','BC')}
<rect x="896" y="66" width="128" height="70" rx="35" fill="#fff6dc" stroke="{O}" stroke-width="7"/>{T(960,115,f'{n}/4',38,O)}
{body}</svg>'''
def podium():
    g=cloud(-50,430,1.1)+cloud(920,400,1.0)+big('THE WINNERS!',300,136,'#ffd23e')
    # x, top, colour, person
    spec={2:(205,810,'#c9ced6'),1:(540,700,'#ffcf2e'),3:(875,880,'#e0944f')}
    look={1:dict(shirt='#e5342b',skin='#c98552',hr='short',arms='up',m='grin',crown=True),
          2:dict(shirt='#2776d9',skin='#d99c66',hr='side',arms='rup',m='grin',look=(5,0)),
          3:dict(shirt='#1f9d6b',skin='#b9733f',hr='curly',arms='lup',m='grin',look=(-5,0))}
    for r in (2,3,1):
        x,t,c=spec[r]; nm,sc=WIN[r-1][1]['name'],WIN[r-1][1]['total']
        g+=f'<rect x="{x-165}" y="{t}" width="330" height="{1150-t}" fill="{c}" stroke="{O}" stroke-width="9" stroke-linejoin="round"/><rect x="{x-161}" y="{t+4}" width="322" height="20" fill="#fff" opacity=".45"/>'
        g+=P(x,t+8,{1:330,2:300,3:290}[r],r,**look[r])
        words=nm.split(' '); lines=[nm] if len(nm)<=11 else [words[0],' '.join(words[1:])]
        y0=t+100
        for i,l in enumerate(lines): g+=T(x,y0+i*58,l,52,'#fff','BC',sw=12,maxw=290)
        g+=T(x,y0+(len(lines)-1)*58+82,f'{sc:,}',62,'#fff',sw=14)
        g+=T(x,y0+(len(lines)-1)*58+118,'POINTS',28,O)
    g+=f'<rect x="0" y="1150" width="1080" height="200" fill="#4dbb46"/><path d="M0 1150H1080" stroke="{O}" stroke-width="9"/>'
    g+=T(540,1230,f'TOP 3 OF {N:,} PLAYERS',52,'#fff',sw=14)+T(540,1296,'Swipe for ranks 4 to 20 →',42,'#fff','BC',sw=11)
    return g
COL=['#e5342b','#2776d9','#1f9d6b','#8e44c9','#d8437f','#16a3a8']
def listing(rows,last):
    a,z=rows[0][0],rows[-1][0]
    g=big(f'RANKS {a} TO {z}',290,118,'#fff'); y=350; h=126
    for i,(r,p) in enumerate(rows):
        g+=f'<rect x="70" y="{y+8}" width="940" height="{h}" rx="30" fill="{O}"/><rect x="70" y="{y}" width="940" height="{h}" rx="30" fill="#fff6dc" stroke="{O}" stroke-width="7"/>'
        g+=f'<circle cx="146" cy="{y+63}" r="44" fill="{COL[i]}" stroke="{O}" stroke-width="6"/>'+T(146,y+80,str(r),46,'#fff',sw=9)
        g+=T(216,y+80,p['name'],50,O,'BC',anchor='start',maxw=540)+T(976,y+81,f"{p['total']:,}",52,'#d3261e',anchor='end'); y+=h+20
    if last: g+=T(540,y+58,'Congratulations, winners!',50,'#fff','BC',sw=13)+f'<rect x="270" y="1196" width="540" height="92" rx="46" fill="#e5342b" stroke="{O}" stroke-width="8"/>'+T(540,1258,'playkeralam.com',48,'#fff','BC')
    else: g+=T(540,1296,'Swipe for more →',44,'#fff','BC',sw=12)
    return g
slides=[podium(),listing(WIN[3:9],0),listing(WIN[9:15],0),listing(WIN[15:20],1)]
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=br.new_page(viewport={'width':1080,'height':1350})
    for i,s in enumerate(slides,1):
        pg.set_content(f'<!doctype html><meta charset=utf-8><style>{fonts}*{{margin:0}}svg{{display:block}}</style>{frame(i,s)}')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelectorAll('[data-max]').forEach(t=>{const m=+t.dataset.max,w=t.getComputedTextLength();if(w>m)t.setAttribute('font-size',t.getAttribute('font-size')*m/w)})")
        pg.screenshot(path=str(W/f'slide-{i}.jpg'),type='jpeg',quality=94)
    br.close()
