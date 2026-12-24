"""python3 build.py REEL: common engine + REEL/src/{world,actors,chars}.js -> REEL/web"""
import sys,pathlib,shutil
C=pathlib.Path(__file__).parent; R=pathlib.Path(sys.argv[1]); (R/'web').mkdir(parents=True,exist_ok=True)
rd=lambda n:(R/'src'/n).read_text() if (R/'src'/n).exists() else ''
m=(C/'web/main.js').read_text().replace('/*WORLD*/',rd('world.js')).replace('/*ACTORS*/',rd('actors.js'))
(R/'web/main.js').write_text(m); (R/'web/chars.js').write_text((C/'web/chars.js').read_text()+rd('chars.js')); (R/'web/story.js').write_text((C/'helpers.js').read_text()+rd('story.js'))
for f in ('overlay.js','paint.js','index.html'): shutil.copy(C/'web'/f,R/'web'/f)
if (R/'src/mapdata.js').exists(): shutil.copy(R/'src/mapdata.js',R/'web/mapdata.js')
for f in ('render.mjs','package.json'): shutil.copy(C/f,R/f)
nm=R/'node_modules'
if not nm.exists(): nm.symlink_to((C.parent/'thaaranira-reel/node_modules').resolve())

if (R/'src/extra').exists(): shutil.copytree(R/'src/extra',R/'web/extra',dirs_exist_ok=True)
