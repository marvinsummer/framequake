#!/usr/bin/env python3
import argparse,json,shutil,sys
from pathlib import Path
a=argparse.ArgumentParser(description='Create a standalone JS + Metal motion project')
a.add_argument('directory',type=Path)
mode=a.add_mutually_exclusive_group()
mode.add_argument('--cinematic',action='store_true',help='Use the short, asset-free Today AI lighting and motion study')
mode.add_argument('--study',action='store_true',help='Use the 32.2 second GrokPods study instead of a new brand')
a.add_argument('--brand')
a.add_argument('--reference',type=Path,help='Copy a local reference clip')
a.add_argument('--audio',type=Path,help='Copy a local soundtrack')
x=a.parse_args()
for f in (x.audio,x.reference):
 if f and not f.is_file():a.error('Missing file: '+str(f))
if x.study and x.brand:a.error('For new brands use the default template. The study contains fixed product artwork.')
dest=x.directory.expanduser().absolute()
assets=Path(__file__).resolve().parents[1]/'assets'
if dest.exists():a.error('Target already exists. Select a new directory or edit the existing project.')
if assets.parent in dest.resolve().parents:a.error('Place your project outside the skill')
shutil.copytree(assets/'studio',dest)
for folder in ('media','reference','output'):(dest/folder).mkdir()
if x.cinematic:shutil.copy2(assets/'cinematic.json',dest/'project.json')
if x.study:
 for f in (assets/'study').iterdir():
  if f.is_file() and not f.name.startswith('.'):shutil.copy2(f,(dest if f.name=='project.json' else dest/'src')/f.name)
config=dest/'project.json';p=json.loads(config.read_text())
if x.brand:
 p['brand']=p['shots'][-1]['title']=x.brand
for key,src,folder in [('audio',x.audio,'media'),('reference',x.reference,'reference')]:
 if src:
  target=dest/folder/(key+src.suffix.lower())
  shutil.copy2(src,target);p[key]=str(target.relative_to(dest))
config.write_text(json.dumps(p,ensure_ascii=False,indent=2)+'\n')
print(dest)
