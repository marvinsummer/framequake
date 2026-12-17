"""Raster artwork and type atlas. No reference-video frames are used."""
from PIL import Image,ImageDraw,ImageFont,ImageChops
from functools import lru_cache
import json,math,random,os
import numpy as np
from math import sin,cos,pi
S=4
BLACK='#0b0b10';GREEN='#00f171'; G='#18b552';WHITE='#fafafa'
items={}
@lru_cache(maxsize=160)
def font(size,wt):
 f=ImageFont.truetype('/System/Library/Fonts/SFNS.ttf',int(size))
 f.set_variation_by_axes([100,70,400,min(wt+45,960)])
 return f
def label(txt,wt=550,size=152,fill='white'):
 f=font(size,wt)
 l,t,r,b=f.getbbox(txt)
 im=Image.new("RGBA",(r-l+6,b-t+6))
 ImageDraw.Draw(im).text((3-l,3-t),txt,font=f,fill=fill)
 return im.crop(im.getbbox())
def emoji(x):
 f=ImageFont.truetype('/System/Library/Fonts/Apple Color Emoji.ttc',160)
 im=Image.new('RGBA',(200,200));ImageDraw.Draw(im).text((0,0),x,font=f,embedded_color=True)
 return im.crop(im.getbbox())
class Canvas:
 def __init__(self,w,h,c=None,r=0):
  self.im=Image.new('RGBA',(int(w*S),int(h*S)));self.d=ImageDraw.Draw(self.im)
  if c:self.rect(0,0,w,h,c,r)
 def rect(self,x,y,w,h,c,r=0,edge=None,l=.5):
  self.d.rounded_rectangle((x*S,y*S,(x+w)*S-1,(y+h)*S-1),radius=r*S,fill=c,outline=edge,width=max(1,int(S*l)))
 def put(self,im,x,y,w,h):
  self.im.alpha_composite(im.resize((round(w*S),round(h*S)),Image.Resampling.LANCZOS),(round(S*x),round(S*y)))
 def txt(self,x,y,txt,h,c=BLACK,wt=550,w=0,align=0):
  t=label(txt,wt,round(max(40,h*6)),c);w=w or t.width*h/t.height;self.put(t,x-align*w,y,w,h);return w
 def poly(self,p,col):self.d.polygon([(x*S,y*S) for x,y in p],fill=col)
 def line(self,p,col,w):self.d.line([(x*S,y*S) for x,y in p],fill=col,width=int(S*w),joint='curve')
 def save(self,name):items[name]=self.im
def lettering(two=False):
 # Vector outlines on a 360 x 180 typographic grid
 c=Canvas(186,296) if two else Canvas(364,177)
 def ink(pts):
  c.poly(pts,'white')
 ink([(0,36),(10,36),(10,18),(48,0),(48,36),(66,36),(58,50),(48,47),(48,92),(49,108),(52,116),(57,120),(65,119),(58,126),(47,132),(36,134),(23,133),(15,128),(10,118),(10,42),(0,42)])
 ink([(67,36),(112,36),(112,96),(114,110),(118,118),(124,121),(128,120),(128,36),(165,36),(165,119),(172,134),(128,134),(128,123),(116,132),(105,136),(93,135),(82,130),(75,121),(73,107),(73,51)])
 x,y=(0,155) if two else (169,36)
 ink([(x+i,y+j) for i,j in [(0,0),(38,0),(71,92),(33,92)]])
 ink([(x+i,y+j) for i,j in [(55,0),(104,0),(68,97),(59,114),(50,125),(42,131),(30,136),(16,139),(3,139),(15,103),(45,103),(62,100),(70,95),(72,88),(72,74),(68,49)]])
 ox=x+96;w=89 if two else 97
 def oval(x,y,w,h,fill):c.d.ellipse([x*S,y*S,(x+w)*S,(y+h)*S],fill=fill)
 oval(ox,y-1,w,96,'white');oval(ox+.41*w,y,w*.18,94,(0,0,0,0))
 return c.im.crop(c.im.getbbox())
items['word']=lettering()
items['logo']=lettering(True)
f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold Italic.ttf',160)
im=Image.new('RGBA',(600,200));ImageDraw.Draw(im).text((0,0),'VISA',font=f,fill='white');items['visa']=im.crop(im.getbbox())
for sym,idx in [('🙄','roll'),('😭','cry'),('❤️','love'),('🌹','rose'),('💬','msg')]:items[idx]=emoji(sym)
# A new painted fantasy collectible, with an original winged firebird.
c=Canvas(164,280,'#38373b',6);c.rect(2,2,160,276,'#88878a',5,'#dfdde1',1);c.rect(6,6,152,46,'#a32232',1)
c.rect(9,9,146,39,WHITE);c.txt(12,12,"1999  SKY LEGENDS",5.4);c.txt(12,21,'PHOENIX • HOLO',5.3);c.txt(145,12,'#4',5,w=9,align=1)
c.txt(148,22,'GEM MT',5,align=1);c.txt(148,30,'10',8,align=1);c.txt(72,34,'PSA',8,'#194078',800)
random.seed(10)
for x in range(13,65,2):c.rect(x,32,random.choice([.5,1,1.5]),11,BLACK)
c.rect(7,57,150,213,'#ffdf72',5,'#574433',2);c.rect(14,64,136,198,'#efa375',3)
c.txt(20,69,'Phoenix',9,wt=750);c.txt(102,69,'150  HP',8,'#8d1721',650)
c.rect(20,82,124,96,'#ecd167',0,'#543327',2);c.rect(24,86,116,87,'#d65b36')
for i in range(105):
 x=random.uniform(27,137);y=random.uniform(90,170);r=random.uniform(1,4)
 c.poly([(x,y-r),(x+r,y),(x,y+r),(x-r,y)],random.choice(['#ffd979','#fff1ad','#ecacef','#c54532']))
for s in (-1,1):
 for i in range(10):
  c.poly([(83,142),(82+s*(52-i*1.5),96+i*6),(80+s*27,125+i*2),(80+s*(14-i),158)],'#631c24')
  c.poly([(83,143),(82+s*(49-i*1.5),99+i*6),(80+s*27,126+i*2),(80+s*(14-i),156)],['#f68d18','#ffca3e','#ff6723'][i%3])
c.poly([(65,165),(81,129),(72,110),(88,117),(92,124),(101,126),(89,130),(98,158),(80,151)],'#8f1d28')
c.poly([(72,160),(85,124),(88,122),(90,135),(96,152),(82,146)],'#ffe261')
c.txt(20,183,'Flame  •  Solar Wind',6.4,wt=760)
c.txt(20,195,'A golden bird takes flight through',5);c.txt(20,203,'the light of a new star.',4)
c.rect(20,215,122,1,'#944b31');c.txt(21,220,'✦  ✦  ✦     Fire Spin',8,wt=710);c.txt(121,220,'200',8)
c.txt(20,235,'Discard two energy tokens.',5);c.rect(20,246,122,1,'#944b31');c.txt(22,251,'LEGENDS    /    04    •    99',4.5)
c.save('psa')
def phone():
 c=Canvas(230,482,'#17171a',34)
 c.rect(1,1,228,480,'#85858a',33,'#dfdee3',1);c.rect(3,2,225,478,'#08080a',32);c.rect(7,6,219,470,'#fafafa',29)
 c.rect(82,10,67,16,'#09090e',8);c.txt(26,15,'9:41',7);c.txt(169,16,'▴  ▰  ▰',5)
 c.rect(89,467,55,2,BLACK,1)
 return c
c=phone();c.txt(115,76,'Total balance',8,'#888888',450,align=.5);c.txt(115,95,'$9,032.81',27,align=.5)
for i,(val,l) in enumerate([('$1,240.55','Cash  +4.8%'),('$3,571.81','Investments    ›')]):
 x=17+i*101;c.rect(x,146,95,49,'#343436' if i else '#f5f5f6',9)
 c.txt(x+9,156,l,8,'#a1a1a5');c.txt(x+9,173,val,13,WHITE if i else BLACK)
c.txt(18,211,"Pods (4)",8)
for i,(val,l) in enumerate([('$500.00','Collectibles'),('$850.00','Freelance')]):
 x=17+100*i;c.rect(x,229,95,60,['#e3f6ff','#f7ebff'][i],8)
 c.rect(x+8,236,11,11,['#3095ee','#9973e2'][i],4);c.rect(x+74,235,11,11,BLACK,6)
 c.txt(x+8,258,l,7);c.txt(x+8,270,val,10)
c.txt(20,320,'Today',7,'#8f8f94')
for i,(name,n) in enumerate([('Google Ads','−$48.00'),('Iberia','−$212.40'),('Kuro Studio','+$850.00')]):
 y=350+i*32;c.rect(22,y,11,11,['#597cf2','#ed1444',BLACK][i],5);c.txt(40,y,name,8);c.txt(203,y,n,7,align=1)
c.rect(18,430,191,32,'#f4f4f5',16);c.rect(178,428,32,32,GREEN,16);c.txt(194,437,'+',13,align=.5);c.save('balance')
c=Canvas(113,72,'#edfaff',11);c.rect(0,0,113,72,None,11,G,2);c.txt(10,35,'Collectibles',8);c.txt(10,49,'$500.00',12);c.rect(10,9,13,15,'#2795ec',4);c.rect(91,8,12,12,BLACK,6);c.save('collect')
for n in ['ask','maya']:
 c=phone();c.txt(18,35,'‹',9);c.txt(200,37,'···',2)
 if n=='maya':
  c.rect(100,26,30,30,'#92929e',16);c.txt(115,35,'M',12,WHITE,align=.5);c.txt(110,60,'Maya',7,align=.5);c.put(items['love'],123,59,8,8);c.txt(115,84,'iMessage',5,'#8a8990',align=.5)
 else:c.txt(115,34,'Grok Bot',8,align=.5);c.txt(115,46,'Online',5,'#77777a',align=.5)
 c.txt(115,93 if n=='maya' else 75,'Today 9:41 AM',6,'#7b7b80',450,align=.5);c.save(n)
for ok in (0,1):
 c=phone();c.txt(115,46,'Card payment',8,align=.5)
 c.rect(96,72,38,38,'#2a2b2e',20);c.txt(115,82,'ı  ı',13,WHITE,800,align=.5)
 c.txt(115,124,'Grok Bot   •   Collectibles',9,align=.5);c.txt(115,147,'Payment approved' if ok else 'Waiting for approval',7,G if ok else '#838389',align=.5)
 c.txt(115,169,'$349.00',28,align=.5);c.rect(18,214,194,147,'white',10)
 c.put(items['psa'],29,225,24,41);c.txt(63,232,'PSA 10 Phoenix',10);c.txt(63,250,'Goldin',7,'#999999')
 for j,(name,val) in enumerate([('Paying with','Collectibles Pod'),('Card','Single use'),('Remaining balance','$151.00')]):
  c.txt(29,282+j*24,name,7,'#818184');c.txt(201,282+j*24,val,7,align=1)
 c.txt(115,383,'Payment complete' if ok else 'Only valid for this purchase',7,G if ok else '#949494',align=.5)
 c.rect(18,405,194,38,BLACK if ok else GREEN,19)
 c.txt(115,417,'✓   Approved' if ok else 'Approve',12,WHITE if ok else BLACK,align=.5)
 if not ok:c.txt(115,450,'Decline',8,align=.5)
 c.save('approve'+str(ok))
c=Canvas(410,220,'#f7f6f2',9);c.rect(0,0,410,220,None,9,'#18151a',.85)
c.rect(2,2,406,17,'#e8e7e4',5)
for i,col in enumerate(['#fe6658','#ffc138','#27d246']):c.rect(8+i*7,7,4,4,col,2)
c.rect(120,4,170,11,'#faf9f7',2);c.txt(205,7,'kuro.studio',4.6,align=.5)
c.txt(15,32,'Kuro °',14,wt=730);c.txt(273,37,'Work        Studio',7);c.rect(346,31,46,17,BLACK,9);c.txt(356,37,'Contact',6,WHITE)
c.rect(14,60,380,.5,'#dad9d7')
c.txt(15,85,'Quiet brands.',26,wt=510,w=160);c.txt(15,118,'Built loud.',23,wt=510,w=119)
c.rect(14,184,6,6,'#f24928',3);c.txt(25,184,'Independent design studio',7)
c.txt(25,196,'Tokyo  /  Los Angeles',6);c.txt(348,198,'01       –       04',5)
c.save('browser')
c=Canvas(256,184,'#fcfcfc',17);c.rect(12,14,26,26,GREEN,5)
ic=Image.new('RGBA',items['logo'].size,BLACK);ic.putalpha(items['logo'].getchannel('A'));c.put(ic,18,17,14,20)
c.txt(46,15,'Payment received',12);c.txt(46,32,'Kuro Studio',8,'#8a8a8a')
c.rect(219,16,21,21,'#dffcec',11);c.line([(224,26),(228,30),(235,22)],G,1.5)
c.txt(26,61,'+$850.00',39,G,620,w=201);c.rect(13,118,230,.5,'#eeeeee');c.txt(12,133,'For',8,'#858585')
c.txt(242,130,'Website design',11,align=1);c.rect(10,150,236,25,'#f5f1fc',8)
c.txt(20,159,'▰   Freelance Pod',8,'#68499a');c.txt(232,158,'+$850.00',10,'#68499a',align=1);c.save("receipt")
c=Canvas(209,70,'#ff4d0a');c.rect(11,9,87,50,'#fafafa',1);c.txt(17,17,'11',12);c.txt(43,17,'$600',8);c.txt(43,28,'LIMITED   DROP',4)
for i in range(36):c.rect(16+i*2,39,random.choice([.5,1,1.5]),12,BLACK)
c.poly([(145,21),(145,29),(148,34),(153,35),(191,23),(160,41),(151,44),(145,44),(141,41),(140,34)],WHITE)
c.save('shoes')
# Layered parametric rose petals with hand-tinted edges
c=Canvas(136,136)
for j in range(7):
 count=7 if j<4 else 5
 for i in range(count):
  t=(i/count+j*.091)*2*pi;R=61*(.795**j)*random.uniform(.92,1.05)
  def pt(r,a):return (68+r*cos(a+t),68+r*sin(a+t))
  for k in range(14):
   q=k/14; s=R*(1.-q*.52)
   c.poly([pt(s*(1-.26*abs(u/20)**2+.028*sin(u/5)),u*.034) for u in range(-20,21)]+[pt(R*.28,.32),pt(R*.2,-.42)],(int(247-116*q-6*j),int(20-15*q),int(52-17*q)))
  c.line([pt(R*(1-.26*abs(u/20)**2+.028*sin(u/5)),u*.034) for u in range(-18,18)],'#ff425b',.84)
c.save('bloom')
for nm,r,g,b in [('candy',255,12,58),('pink',253,96,156)]:
 c=Canvas(100,100)
 for j in range(55):
  t=j/55
  shape=[(50+(1-.84*t)*47*sin(a)**3,44-6*t-(1-.84*t)*3*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))) for a in np.arange(0,2*pi,.03)]
  c.poly(shape,(int(r-46*(1-t)**8),int(g+20*t),int(b+18*t)))
 c.line([(11,32),(14,23),(21,18),(30,17),(39,21)],(255,190,198),4)
 c.line([(56,23),(63,18),(73,17),(81,20)],(255,187,203),3)
 c.poly([(19,33),(30,23),(46,48),(33,54)],(255,134,170))
 c.save(nm)
for n,ch in enumerate('0123456789$+,.'):items['n'+ch]=label(ch,600,180)
texts={
 'give':'Give','grok':'Grok Bot','card':'a card.','aPod':'A Pod for','every':'every job.','pod':'Pod','platinum':'Platinum','trade':'Trading fund','flower':'GF Flowers','work':'Freelance','collectibles':'Collectibles','last4':'••  7731','ask1':'Find a PSA 10 Phoenix','ask2':'under','price':'$380.','ebay':'eBay','fan':'Fanatics','gold':'Goldin','bid0':'$425','bid1':'$412','bid2':'$349','found':'Found it.','big':('$349',730),'below':'15% below market','tap':'One tap.','you':'You approve.','btc':'Bitcoin','nv':'NVIDIA','pnl':'Trading P&L','sim':'Simulated trades','buy':'Buy  $41.3k','sell':'Sell  $50.7k','short':'Short  $350','cover':'Covered','alert':('M A R K E T   A L E R T',710),'news1':'NVIDIA misses estimates.','news2':'Chip stocks slide.','sim2':'Simulation','nvshort':'Short NVDA  $350','forgot':('you forgot to text me all day',460),'everytime':('literally every time',460),'ordered':'Ordered','usual':'the usual.','roses':'12 red roses','cost':'$65','forgive':('ok I forgive you',480),'site':'Built a site while you slept.','legend':'Legend.','monthly':'Monthly limit','left':'Left of $1,500','sneak':'$600 sneakers','never':'Never a cent over.','declined':'Declined','only':'Only $206 left','how':('How’s the trading fund?',480),'para':'Going parabolic.','hint':'Ask Grok Bot','whats':('What’s your',600),'moon':('moonshot?',610),'connect':'Connect at','mcp':'mcp.tuyo.com','small1':'Phoenix','small2':'Bitcoin','small3':'NVIDIA','small4':'Roses x12','val1':'−$349','val2':'−$390','val3':'−$350','val4':'−$205','B':('₿',700),'cross':'×','star':'✦','arrow':'↑'}
if os.path.exists('src/type.json'):texts.update(json.load(open('src/type.json')))
for key,value in texts.items():
 txt,wt=(value,565) if isinstance(value,str) else value
 items[key]=label(txt,wt,200 if key in ['big','give','moon','whats'] else (66 if key.startswith(('small','val')) else 118))
atlas=Image.new('RGBA',(8192,8192));x=y=12;h=0;info={}
for n,im in sorted(items.items(),key=lambda a:-a[1].height):
 if x+im.width+12>8192:x=12;y+=h+20;h=0
 atlas.paste(im,(x,y));info[n]=[x,y,im.width,im.height];x+=im.width+24;h=max(h,im.height)
H=((y+h+127)//64)*64
assert H<=8192
print('Artwork',len(items),H)
for val in info.values():
 for i in range(4):val[i]/=8192 if i%2==0 else H
json.dump(info,open('work/art.json','w'))
open("work/atlas.rgba","wb").write(atlas.crop((0,0,8192,H)).tobytes())
