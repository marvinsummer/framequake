"""Prepare transparent text and screenshot textures. Preserve source aspect ratios."""
import json,os,re
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps
p=json.load(open('project.json'))
items={}
def add(name,text,weight=620,size=144):
 if not text:return
 if not text.strip():raise ValueError(name+' 文字为空')
 if re.search(r'[^\x00-\x7f]',text):
  f=ImageFont.truetype('/System/Library/Fonts/STHeiti Medium.ttc',size)
  stroke=max(0,round((weight-530)/95))
 else:
  f=ImageFont.truetype('/System/Library/Fonts/SFNS.ttf',size)
  f.set_variation_by_axes([100,70,400,weight]);stroke=0
 l,t,r,b=f.getbbox(text,stroke_width=stroke)
 if r-l>16000:raise ValueError(name+' 请拆分文案')
 im=Image.new('RGBA',(r-l+16,b-t+16))
 ImageDraw.Draw(im).text((8-l,8-t),text,font=f,stroke_width=stroke,fill='white')
 items[name]=im.crop(im.getbbox())
def source(name,path):
 if not path:return
 im=ImageOps.exif_transpose(Image.open(path)).convert('RGBA')
 im.thumbnail((1650,1080),Image.Resampling.LANCZOS);items[name]=im
add('brand',p['brand'],710)
source('logo',p.get('logo'))
for i,s in enumerate(p['shots']):
 add(f'{i}title',s.get('title'),690,184)
 add(f'{i}detail',s.get('detail'),530,108)
 for j,t in enumerate(s.get('items',[])):add(f'{i}item{j}',t,570,98)
 source(f'{i}image',s.get('image'))
ratios={k:v.width/v.height for k,v in items.items()}
json.dump(ratios,open('work/ratios.json','w'))
for size in [1,.8,.65,.48,.36]:
 positions={};x=y=14;h=0
 for k,im in sorted(items.items(),key=lambda x:-x[1].height):
  w,b=[max(1,round(z*min(size,4000/im.width))) for z in im.size]
  if x+w+16>8192:x=14;y+=h+26;h=0
  positions[k]=(x,y,w,b);x+=w+26;h=max(b,h)
 H=((y+h+95)//64)*64
 if H<=8192:break
else:raise ValueError('图集过大，请拆分工程')
atlas=Image.new('RGBA',(8192,H))
for k,(x,y,w,h) in positions.items():
 atlas.paste(items[k].resize((w,h),Image.Resampling.LANCZOS),(x,y))
 positions[k]=[x/8192,y/H,w/8192,h/H]
json.dump(positions,open('work/art.json','w'))
Path('work/atlas.rgba').write_bytes(atlas.tobytes())
