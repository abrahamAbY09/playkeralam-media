import base64, math, pathlib
from playwright.sync_api import sync_playwright
W=pathlib.Path(__file__).parent
F=W/'fonts/node_modules/@fontsource'
b=lambda p: base64.b64encode(pathlib.Path(p).read_bytes()).decode()
O='#2a1330'
fonts=f"""
@font-face{{font-family:LG;src:url(data:font/woff2;base64,{b(F/'luckiest-guy/files/luckiest-guy-latin-400-normal.woff2')})}}
@font-face{{font-family:BC;font-weight:800;src:url(data:font/woff2;base64,{b(F/'baloo-chettan-2/files/baloo-chettan-2-malayalam-800-normal.woff2')});unicode-range:U+0D00-0D7F,U+200C-200D}}
@font-face{{font-family:BC;font-weight:800;src:url(data:font/woff2;base64,{b(F/'baloo-chettan-2/files/baloo-chettan-2-latin-800-normal.woff2')})}}
"""
def arm(x0,y0,cx,cy,x1,y1,col,skin):
    d=f'M{x0} {y0} Q{cx} {cy} {x1} {y1}'
    return (f'<path d="{d}" fill="none" stroke="{O}" stroke-width="40" stroke-linecap="round"/>'
            f'<circle cx="{x1}" cy="{y1}" r="22" fill="{O}"/>'
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="27" stroke-linecap="round"/>'
            f'<circle cx="{x1}" cy="{y1}" r="16" fill="{skin}"/>')
ARMS={ # left arm, right arm (shoulders at 52,158 and 148,158)
 'up':((52,160,5,130,18,62),(148,160,195,130,182,62)),
 'push':((52,160,10,170,-14,142),(148,160,190,170,214,142)),
 'down':((52,160,18,190,26,236),(148,160,182,190,174,236)),
 'lup':((52,160,5,130,18,62),(148,160,182,190,174,236)),
 'rup':((52,160,18,190,26,236),(148,160,195,130,182,62)),
 'climb':((52,160,20,110,60,40),(148,160,200,120,186,50)),
}
def mouth(m):
    s=f'stroke="{O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
    return {
     'grin':f'<path d="M72 102 Q100 108 128 102 Q124 130 100 130 Q76 130 72 102Z" fill="#8c1f28" {s}/><path d="M78 104 Q100 110 122 104 L120 111 Q100 116 80 111Z" fill="#fff"/><ellipse cx="100" cy="124" rx="11" ry="5" fill="#f2707a"/>',
     'grit':f'<rect x="72" y="102" width="56" height="22" rx="9" fill="#fff" {s}/><path d="M86 103V123M100 103V123M114 103V123M73 113H127" stroke="{O}" stroke-width="3"/>',
     'oh':f'<ellipse cx="100" cy="114" rx="13" ry="16" fill="#8c1f28" {s}/><ellipse cx="100" cy="122" rx="8" ry="5" fill="#f2707a"/>',
     'smug':f'<path d="M78 112 Q102 124 124 104" fill="none" {s}/>',
     'wavy':f'<path d="M74 114 q8 -10 16 0 t16 0 t16 0" fill="none" {s}/>',
    }[m]
def hair(h,c):
    s=f'stroke="{O}" stroke-width="7" stroke-linejoin="round"'
    return {
     'short':f'<path d="M44 66 Q40 14 100 12 Q160 14 156 66 Q146 40 124 38 Q96 44 70 38 Q50 44 44 66Z" fill="{c}" {s}/>',
     'side':f'<path d="M44 68 Q36 10 104 8 Q166 12 156 66 Q150 46 136 38 Q96 50 76 30 Q62 48 44 68Z" fill="{c}" {s}/>',
     'curly':f'<path d="M42 66 Q26 50 42 38 Q40 18 62 18 Q72 0 94 8 Q116 -4 128 14 Q152 12 154 34 Q174 46 158 66 Q150 44 130 44 Q110 36 96 44 Q70 36 42 66Z" fill="{c}" {s}/>',
     'bald':f'<path d="M44 78 Q38 60 46 50 M156 78 Q162 60 154 50" fill="none" stroke="{O}" stroke-width="20" stroke-linecap="round"/><path d="M44 78 Q38 60 46 50 M156 78 Q162 60 154 50" fill="none" stroke="{c}" stroke-width="9" stroke-linecap="round"/>',
     'cap':f'<path d="M42 52 Q44 8 100 8 Q156 8 158 52 Z" fill="{c}" {s}/><path d="M96 52 Q150 42 186 58 Q184 68 160 66 L42 62 Q36 56 42 52Z" fill="{c}" {s}/>',
     'bun':f'<path d="M44 74 Q34 8 100 8 Q166 8 156 74 Q150 40 100 34 Q50 40 44 74Z" fill="{c}" {s}/>',
    }.get(h,'')
def back(h,c):
    s=f'stroke="{O}" stroke-width="7" stroke-linejoin="round"'
    if h=='bun': return (f'<path d="M40 60 Q24 140 40 176 L160 176 Q176 140 160 60Z" fill="{c}" {s}/>')
    return ''
def person(x,y,h,n,shirt,skin='#d99c66',hr='short',hc='#2b1a1a',arms='up',m='grin',low='mundu',look=(0,0),rot=0,must=False,glass=False,sweat=False,crown=False,numc='#fff',jas=False,flip=False,fs=62):
    s=h/372; px,py=look
    a=ARMS[arms]
    st=f'stroke="{O}" stroke-width="7" stroke-linejoin="round"'
    g=back(hr,hc)
    if low=='mundu':
        g+=f'<path d="M66 340 q-22 0 -24 18 h46 v-18Z M134 340 q22 0 24 18 h-46 v-18Z" fill="{skin}" {st}/>'
        g+=f'<path d="M42 246 L34 342 H166 L158 246Z" fill="#fbf4e2" {st}/><path d="M36 326 H164 L165 338 H35Z" fill="#e2a91c"/><path d="M112 252 L120 338" stroke="#e2a91c" stroke-width="8"/>'
    elif low=='skirt':
        g+=f'<path d="M66 340 q-22 0 -24 18 h46 v-18Z M134 340 q22 0 24 18 h-46 v-18Z" fill="{skin}" {st}/>'
        g+=f'<path d="M46 246 L20 342 H180 L154 246Z" fill="{shirt}" {st}/><path d="M24 324 H176 L179 338 H21Z" fill="#f6c93b"/>'
    else:
        g+=f'<path d="M46 246 L44 344 H92 L100 280 L108 344 H156 L154 246Z" fill="{low}" {st}/><ellipse cx="64" cy="350" rx="32" ry="14" fill="#e5342b" {st}/><ellipse cx="136" cy="350" rx="32" ry="14" fill="#e5342b" {st}/>'
    g+=f'<path d="M44 148 Q100 128 156 148 L162 256 H38Z" fill="{shirt}" {st}/>'
    g+=f'<text x="100" y="{216+fs*.18:.0f}" font-family="LG" font-size="{fs}" text-anchor="middle" fill="{numc}" stroke="{O}" stroke-width="9" paint-order="stroke" stroke-linejoin="round">{n}</text>'
    g+=arm(*a[0],shirt,skin)+arm(*a[1],shirt,skin)
    g+=f'<ellipse cx="42" cy="80" rx="13" ry="17" fill="{skin}" {st}/><ellipse cx="158" cy="80" rx="13" ry="17" fill="{skin}" {st}/>'
    g+=f'<path d="M46 62 Q46 16 100 16 Q154 16 154 62 V98 Q152 142 100 142 Q48 142 46 98Z" fill="{skin}" {st}/>'
    g+=hair(hr,hc)
    if jas: g+=''.join(f'<circle cx="{cx}" cy="{cy}" r="9" fill="#fffdf2" stroke="{O}" stroke-width="3.5"/>' for cx,cy in ((150,30),(162,44),(167,61),(166,79),(163,96)))
    g+='<ellipse cx="62" cy="102" rx="10" ry="7" fill="#f0705a" opacity=".45"/><ellipse cx="138" cy="102" rx="10" ry="7" fill="#f0705a" opacity=".45"/>'
    if glass: g+='<circle cx="77" cy="72" r="20" fill="#fff"/><circle cx="123" cy="72" r="20" fill="#fff"/>'
    for ex in (78,122):
        g+=f'<circle cx="{ex}" cy="72" r="{13 if glass else 18}" fill="#fff" stroke="{O}" stroke-width="{0 if glass else 5}"/><circle cx="{ex+px}" cy="{72+py}" r="{7 if glass else 8.5}" fill="{O}"/><circle cx="{ex+px+3}" cy="{69+py}" r="3" fill="#fff"/>'
    if glass: g+=f'<circle cx="77" cy="72" r="20" fill="none" stroke="{O}" stroke-width="5.5"/><circle cx="123" cy="72" r="20" fill="none" stroke="{O}" stroke-width="5.5"/>'
    g+=f'<ellipse cx="100" cy="90" rx="9" ry="7" fill="#a5643c" stroke="{O}" stroke-width="4"/>'
    g+=mouth(m)
    if must: g+=f'<path d="M100 98 Q84 92 66 106 Q82 110 100 105 Q118 110 134 106 Q116 92 100 98Z" fill="{hc}" stroke="{O}" stroke-width="3"/>'
    if sweat: g+=f'<path d="M172 18 q-12 18 0 26 q14 -6 0 -26Z M26 8 q-12 18 0 26 q14 -6 0 -26Z" fill="#8fe0ff" stroke="{O}" stroke-width="4"/>'
    if crown: g+=f'<path d="M50 18 L44 -38 L74 -12 L100 -50 L126 -12 L156 -38 L150 18 Q100 4 50 18Z" fill="#ffcf2e" {st}/><circle cx="100" cy="-6" r="7" fill="#e5342b"/>'
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({-s if flip else s} {s}) translate(-100 -360)">{g}</g>'

cx,cy,R=540,1790,660
top=lambda x: cy-math.sqrt(R*R-(x-cx)**2)
land=(W/'land.txt').read_text(); grat=(W/'grat.txt').read_text(); ezh=(W/'ezh.svg').read_text()
rays=''.join(f'<path d="M540 900 L{540+2200*math.cos(math.radians(a)):.0f} {900+2200*math.sin(math.radians(a)):.0f} L{540+2200*math.cos(math.radians(a+7.5)):.0f} {900+2200*math.sin(math.radians(a+7.5)):.0f}Z" fill="#fff3b0" opacity=".28"/>' for a in range(0,360,15))
cloud=lambda x,y,s: f'<g transform="translate({x} {y}) scale({s})"><path d="M0 60 Q-4 24 34 26 Q44 -14 88 0 Q130 -22 148 22 Q190 18 186 60Z" fill="#fffaf0" stroke="{O}" stroke-width="6" stroke-linejoin="round"/></g>'
P=person
crowd_back=''.join([
 P(206,1118,330,8,'#8e44c9',skin='#c98552',hr='curly',arms='up',m='oh',look=(6,-4),rot=-7),
 P(874,1118,330,7,'#1f9d6b',skin='#e0a873',hr='bun',hc='#33201c',arms='up',m='grin',low='skirt',look=(-6,-3),rot=7,jas=True),
 P(338,1092,330,5,'#f08a24',skin='#b9733f',hr='short',arms='rup',m='grit',look=(6,2),rot=-5,must=True),
 P(742,1092,330,4,'#2776d9',skin='#d99c66',hr='side',arms='lup',m='grit',look=(-6,2),rot=5,glass=True),
])
crowd_front=''.join([
 P(166,top(166)+10,262,10,'#e5342b',skin='#d99c66',hr='cap',hc='#ffd23e',arms='push',m='oh',low='#39507a',look=(5,5),rot=-24,sweat=True,fs=56),
 P(914,top(914)+10,262,9,'#f2b61c',skin='#a9683a',hr='bald',hc='#f1ede4',arms='push',m='wavy',look=(-5,5),rot=24,must=True,sweat=True),
 P(278,top(278)+12,268,6,'#16a3a8',skin='#e0a873',hr='bun',hc='#2b1a1a',arms='push',m='grit',low='skirt',look=(6,0),rot=-12,glass=True),
 P(802,top(802)+12,268,3,'#d8437f',skin='#b9733f',hr='curly',arms='push',m='grin',low='#333a63',look=(-6,0),rot=12),
 P(646,top(646)+14,262,2,'#4f9e2f',skin='#d99c66',hr='side',arms='push',m='grit',look=(-6,-2),rot=5,must=True),
 P(434,top(434)+14,262,1,'#e5342b',skin='#c98552',hr='short',arms='up',m='smug',look=(5,-1),rot=-5,crown=True,must=True),
])
def big(t,y,fs,fill,rot=-2,sw=30):
    a=f'x="540" y="{y}" text-anchor="middle" font-family="LG" font-size="{fs}"'
    return (f'<g transform="rotate({rot} 540 {y})"><text {a} transform="translate(0 12)" fill="{O}" stroke="{O}" stroke-width="{sw}" stroke-linejoin="round">{t}</text>'
            f'<text {a} fill="{fill}" stroke="{O}" stroke-width="{sw}" paint-order="stroke" stroke-linejoin="round">{t}</text></g>')
glass=f'''<g transform="translate(150 1392) rotate(-10)"><path d="M6 8 H74 V22 Q74 46 50 60 Q74 74 74 98 V112 H6 V98 Q6 74 30 60 Q6 46 6 22Z" fill="#eaf7ff" stroke="{O}" stroke-width="8" stroke-linejoin="round"/>
<path d="M20 30 H60 Q56 44 40 54 Q24 44 20 30Z" fill="#ffc21f"/><path d="M14 104 Q18 88 40 82 Q62 88 66 104Z" fill="#ffc21f"/><path d="M40 54V84" stroke="#ffc21f" stroke-width="5"/>
<rect x="-4" y="-4" width="88" height="17" rx="7" fill="#a9632c" stroke="{O}" stroke-width="7"/><rect x="-4" y="107" width="88" height="17" rx="7" fill="#a9632c" stroke="{O}" stroke-width="7"/></g>'''
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4672b"/><stop offset=".45" stop-color="#ffab3d"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>
<radialGradient id="sea" cx=".42" cy=".12" r="1"><stop offset="0" stop-color="#2f9be0"/><stop offset=".6" stop-color="#1468ad"/><stop offset="1" stop-color="#0b3f74"/></radialGradient>
<filter id="ol" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="6" result="d"/><feFlood flood-color="{O}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="gc"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath></defs>
<rect width="1080" height="1920" fill="url(#sky)"/>{rays}
{cloud(-60,650,1.25)}{cloud(880,700,1.2)}{cloud(800,110,.9)}{cloud(60,150,.75)}
<g filter="url(#ol)"><g transform="translate(290 600) scale(2.5)">{ezh}</g></g>
{crowd_back}
<circle cx="{cx}" cy="{cy}" r="{R}" fill="url(#sea)" stroke="{O}" stroke-width="12"/>
<g clip-path="url(#gc)"><path d="{grat}" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="3"/><path d="{land}" transform="translate(0 9)" fill="#1d6a2a"/><path d="{land}" fill="#4dbb46" stroke="{O}" stroke-width="5" stroke-linejoin="round"/></g>
<ellipse cx="540" cy="1150" rx="330" ry="22" fill="{O}" opacity=".25"/>
{crowd_front}
<g><rect x="180" y="250" width="720" height="78" rx="39" fill="{O}"/><text x="540" y="304" text-anchor="middle" font-family="BC" font-weight="800" font-size="46" fill="#ffd84a">അബ്സൊല്യൂട്ട് എഴുത്തച്ഛൻ</text></g>
{big("IT’S CROWDED",462,142,"#fff")}
{big("AT THE TOP!",598,158,"#ffd23e")}
<g><rect x="222" y="1226" width="636" height="112" rx="24" fill="#fff6dc" stroke="{O}" stroke-width="8"/>
<text x="540" y="1275" text-anchor="middle" font-family="LG" font-size="38" fill="{O}">RANKS 6 TO 10:</text>
<text x="540" y="1321" text-anchor="middle" font-family="LG" font-size="38" fill="#d3261e">JUST 137 POINTS APART</text></g>
<g><rect x="92" y="1384" width="896" height="132" rx="66" fill="{O}"/><rect x="92" y="1372" width="896" height="132" rx="66" fill="#e5342b" stroke="{O}" stroke-width="10"/>{glass}
<text x="596" y="1464" text-anchor="middle" font-family="LG" font-size="69" fill="#fff" stroke="{O}" stroke-width="12" paint-order="stroke" stroke-linejoin="round">ONLY A FEW DAYS LEFT!</text></g>
<text x="540" y="1584" text-anchor="middle" font-family="BC" font-weight="800" font-size="58" fill="#fff" stroke="{O}" stroke-width="14" paint-order="stroke" stroke-linejoin="round">playkeralam.com · link in bio</text>
</svg>'''
html=f'<!doctype html><meta charset=utf-8><style>{fonts}*{{margin:0}}svg{{display:block}}</style>{svg}'
(W/'story.html').write_text(html)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg=br.new_page(viewport={'width':1080,'height':1920}); pg.goto((W/'story.html').as_uri()); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(500)
    print(pg.evaluate("[document.fonts.check('20px LG'),document.fonts.check('800 20px BC','അ')]"))
    pg.screenshot(path=str(W/'story.jpg'),type='jpeg',quality=93); br.close()
