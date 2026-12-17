#!/usr/bin/env python3
# Builds the single-file game: dist/index.html (laptop, iPad and phone use the same file)
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'src')
rd = lambda f: open(os.path.join(S, f), encoding='utf-8').read()
js = lambda f: json.load(open(os.path.join(S, f), encoding='utf-8'))
SALON = ['handgeom.js', 'salon_core.js', 'girl.js', 'dress.js', 'life.js', 'scenes.js', 'world.js', 'house.js', 'shell.js', 'surprises.js', 'stage.js', 'occasions.js', 'customers.js', 'guide.js', 'album.js', 'gallery.js', 'garden.js', 'learn_art.js', 'learn_games.js', 'colorgame.js', 'learn_modes.js', 'backup.js', 'pwa.js', 'greet.js', 'bedvoice.js', 'bedtime.js']
t = rd('template.html')
t = t.replace('/*__ICONS__*/', rd('icons.js'), 1)
t = t.replace('__ANIMALS__', json.dumps(js('animals.json'), ensure_ascii=False, separators=(',', ':')), 1)
t = t.replace('__VOICES__', json.dumps(js('voices.json'), ensure_ascii=False), 1)
t = t.replace('__SFX__', json.dumps(js('sfx.json')), 1)
t = t.replace('/*__SALON__*/', ''.join(rd(f) for f in SALON), 1)
# every module shares one script: a second top-level declaration with the same name silently
# replaces the first (that once made the hand disappear), so refuse to build if it happens
script = t[t.index('<script>'):t.rindex('</script>')]
names = {}
for m in re.finditer(r'^(?:async )?function (\w+)\s*\(|^(?:const|let|var) (\w+)\b', script, re.M):
    n = m.group(1) or m.group(2); names[n] = names.get(n, 0) + 1
dups = [n for n, k in names.items() if k > 1]
if dups: sys.exit('duplicate top-level names: ' + ', '.join(dups))
lines = js('lines.json'); voices = js('voices.json')
missing = [l[0] for l in lines if l[0] not in voices]
os.makedirs(os.path.join(D, 'dist'), exist_ok=True)
open(os.path.join(D, 'dist', 'index.html'), 'w', encoding='utf-8').write(t)
# the installable-app files that sit next to the page (used only when it is served over https, e.g. GitHub Pages)
import hashlib, shutil
build = hashlib.sha1(t.encode('utf-8')).hexdigest()[:10]
open(os.path.join(D, 'dist', 'sw.js'), 'w', encoding='utf-8').write(rd('sw.js').replace('__BUILD__', build))
shutil.copyfile(os.path.join(S, 'manifest.webmanifest'), os.path.join(D, 'dist', 'manifest.webmanifest'))
for f in os.listdir(os.path.join(S, 'app-icons')): shutil.copyfile(os.path.join(S, 'app-icons', f), os.path.join(D, 'dist', f))
print('built', len(t) // 1024, 'KB;', len(missing), 'voice lines not recorded yet')
