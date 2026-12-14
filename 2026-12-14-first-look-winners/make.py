import base64, pathlib, sys
from playwright.sync_api import sync_playwright

H = pathlib.Path(__file__).parent
F = H / "node_modules/@fontsource"
def b64(p): return base64.b64encode(pathlib.Path(p).read_bytes()).decode()

WIN = [
    ("Richie Rich", 98, 48845), ("Komalan", 95, 48579), ("Lahael Boys 9", 94, 61015),
    ("Pookie", 93, 55656), ("Kelambakkam Kanmani", 93, 62441), ("adwaith", 92, 65807),
    ("Gouri", 91, 65680), ("Laheal Boys 7", 91, 69344), ("Alappuzha Machan", 91, 71139),
    ("Kelambakkam Kanmani", 90, 68385),
]
PLAYERS = 688

fonts = f"""
@font-face{{font-family:BC;font-weight:800;src:url(data:font/woff2;base64,{b64(F/'baloo-chettan-2/files/baloo-chettan-2-malayalam-800-normal.woff2')})format('woff2');unicode-range:U+0D00-0D7F,U+200C-200D}}
@font-face{{font-family:BC;font-weight:800;src:url(data:font/woff2;base64,{b64(F/'baloo-chettan-2/files/baloo-chettan-2-latin-800-normal.woff2')})format('woff2')}}
@font-face{{font-family:P;font-weight:600;src:url(data:font/woff2;base64,{b64(F/'poppins/files/poppins-latin-600-normal.woff2')})format('woff2')}}
@font-face{{font-family:P;font-weight:800;src:url(data:font/woff2;base64,{b64(F/'poppins/files/poppins-latin-800-normal.woff2')})format('woff2')}}
@font-face{{font-family:P;font-weight:900;src:url(data:font/woff2;base64,{b64(F/'poppins/files/poppins-latin-900-normal.woff2')})format('woff2')}}
"""
LOGO = "data:image/png;base64," + b64(H / "play-keralam.png")

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;background:#2A140B;font-family:P;color:#FFF3DA;position:relative}
.bg{position:absolute;inset:0;background:
 radial-gradient(900px 600px at 50% 18%,rgba(232,181,71,.22),transparent 70%),
 repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 2px,transparent 2px 46px),
 linear-gradient(#3B1B0B,#2A140B 55%,#1E0E07)}
.kasavu{position:absolute;left:0;right:0;height:22px;background:
 linear-gradient(#E8B547,#E8B547) 0 0/100% 7px no-repeat,
 linear-gradient(#E8B547,#E8B547) 0 15px/100% 7px no-repeat,
 repeating-linear-gradient(90deg,#9A6512 0 14px,transparent 14px 28px) 0 7px/100% 8px no-repeat}
.kt{top:0}.kb{bottom:0;transform:scaleY(-1)}
.wrap{position:absolute;inset:22px 0;padding:46px 70px 0;display:flex;flex-direction:column;align-items:center}
.top{display:flex;align-items:center;gap:22px;width:100%}
.top img{width:118px;height:118px}
.tag{font-weight:800;font-size:25px;letter-spacing:4px;color:#E8B547}
.tag small{display:block;font-weight:600;font-size:22px;letter-spacing:1px;color:#F2DDB8;opacity:.85;margin-top:2px}
.pg{margin-left:auto;font-weight:800;font-size:24px;color:#2A140B;background:#E8B547;border-radius:30px;padding:8px 20px}
h1{font-family:BC;font-weight:800;font-size:66px;line-height:1.05;color:#FFF3DA;margin-top:34px;text-align:center}
h2{font-weight:900;font-size:112px;line-height:.95;letter-spacing:-2px;text-align:center;
 background:linear-gradient(#FFE39A,#E8B547 55%,#B97E1E);-webkit-background-clip:text;color:transparent;
 filter:drop-shadow(0 6px 0 #1A0B05)}
.sub{font-weight:600;font-size:28px;color:#F2DDB8;margin-top:10px;letter-spacing:.5px}
.list{width:100%;margin-top:32px;display:flex;flex-direction:column;gap:17px}
.row{display:flex;align-items:center;height:118px;border-radius:26px;padding:0 34px 0 22px;
 background:linear-gradient(90deg,rgba(255,243,218,.10),rgba(255,243,218,.04));border:2px solid rgba(232,181,71,.35)}
.rk{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:40px;
 background:#5C2E14;color:#FFF3DA;border:3px solid #E8B547;flex:none}
.r1 .rk{background:radial-gradient(circle at 35% 30%,#FFE9A8,#E8B547 55%,#9A6512);color:#2A140B;border-color:#FFF3DA}
.r2 .rk{background:radial-gradient(circle at 35% 30%,#FFFFFF,#C9CDD3 55%,#7D838B);color:#2A140B;border-color:#FFF3DA}
.r3 .rk{background:radial-gradient(circle at 35% 30%,#FFD2A6,#CD7F32 55%,#7A4519);color:#2A140B;border-color:#FFF3DA}
.r1{border-color:#E8B547;background:linear-gradient(90deg,rgba(232,181,71,.28),rgba(232,181,71,.07));height:136px}
.nm{flex:1;min-width:0;margin-left:28px;font-weight:800;font-size:40px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r1 .nm{font-size:46px}
.sc{text-align:right;flex:none;margin-left:16px}
.sc b{display:block;font-weight:900;font-size:42px;color:#E8B547;line-height:1}
.sc b span{font-size:24px;font-weight:600;color:#F2DDB8}
.sc i{font-style:normal;font-weight:600;font-size:22px;color:#F2DDB8;opacity:.8}
.foot{margin-top:auto;margin-bottom:46px;text-align:center}
.foot p{font-weight:600;font-size:28px;color:#F2DDB8}
.foot p b{color:#E8B547;font-weight:800}
.foot .url{display:inline-block;margin-top:16px;font-weight:800;font-size:32px;color:#2A140B;background:#E8B547;border-radius:40px;padding:12px 36px}
"""

def page(n, rows, title_ml, big, sub, foot):
    items = ""
    for i, (nm, sc, ms) in rows:
        items += f'<div class="row r{i}"><div class="rk">{i}</div><div class="nm">{nm}</div><div class="sc"><b>{sc}<span>/100</span></b><i>{ms/1000:.1f} s</i></div></div>'
    return f"""<!doctype html><html><head><meta charset=utf-8><style>{fonts}{CSS}</style></head><body>
<div class=bg></div><div class="kasavu kt"></div><div class="kasavu kb"></div>
<div class=wrap>
 <div class=top><img src="{LOGO}"><div class=tag>FIRST LOOK<small>Challenge of the Week · Week 1</small></div><div class=pg>{n}/2</div></div>
 <h1>{title_ml}</h1><h2>{big}</h2><div class=sub>{sub}</div>
 <div class=list>{items}</div>
 <div class=foot>{foot}</div>
</div></body></html>"""

ranked = list(enumerate(WIN, 1))
p1 = page(1, ranked[:5], "ഫസ്റ്റ് ലുക്ക് വിജയികൾ", "TOP 10", "Ranks 1–5 · Name the film from a blurred poster",
          f'<p>Out of <b>{PLAYERS}</b> players, these sharp eyes led the pack</p><p style="margin-top:8px">Swipe for 6–10 →</p>')
p2 = page(2, ranked[5:], "ഫസ്റ്റ് ലുക്ക് വിജയികൾ", "6 – 10", "Ties go to the faster player",
          '<p>Congratulations, winners! A new challenge is coming soon.</p><div class=url>playkeralam.com</div>')

with sync_playwright() as pw:
    b = pw.chromium.launch()
    pg = b.new_page(viewport={"width": 1080, "height": 1350})
    for i, html in enumerate([p1, p2], 1):
        pg.set_content(html); pg.wait_for_timeout(300)
        pg.screenshot(path=str(H / f"first-look-week1-winners-{i}.png"))
    b.close()
print("ok")
