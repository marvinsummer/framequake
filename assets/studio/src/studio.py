import argparse,html,json,math,os,re,subprocess as sp,sys,zipfile
from pathlib import Path
import numpy as np
import imageio_ffmpeg as ffi
from PIL import Image,ImageDraw,ImageFont
ff=ffi.get_ffmpeg_exe()
arg=argparse.ArgumentParser()
arg.add_argument('action',nargs='?',choices=['inspect','stills','preview','render','compare','check','pack'],default='render')
arg.add_argument('--reference',help='Reference movie path, overriding project.json')
arg.add_argument('--times',help='Stills in output seconds, separated by commas')
arg.add_argument('--include-reference',action='store_true',help='Include comparison materials in zip')
opt=arg.parse_args()
P=json.loads(Path('project.json').read_text())
shots=P['shots'];study=P.get('study',False)
fps=int(P.get('fps',30));width=int(P.get('width',1920));samples=int(P.get('samples',6))
def require(ok,msg):
 if not ok:raise SystemExit(msg)
require(shots and all(s['seconds']>0 for s in shots),'镜头时间必须为正')
require(1<=fps<=120 and width%32==0 and 320<=width<=7680 and 1<=samples<=32,'检查帧率、采样数和画幅，宽度取 32 的整数倍')
require(re.fullmatch('#?[0-9A-Fa-f]{6}',P.get('accent','00ff88')),'accent 应为六位十六进制色值')
end=np.cumsum([s['seconds'] for s in shots]);start=np.r_[0,end[:-1]]
N=round(end[-1]*fps);duration=N/fps
require(N>0 and (not study or abs(end[-1]-32.2)<.00001),'案例模式保留 32.2 秒时间轴，请检查分镜')
out=Path('output');film=out/'film.mp4'
def run(*args):
 sp.run(list(map(str,args)),check=True)
def ffmpeg(*args):run(ff,'-hide_banner','-loglevel','error','-y',*args)
def info(path):
 require(Path(path).is_file(),'没有找到 '+str(path))
 it=ffi.read_frames(str(path))
 try:return next(it)
 finally:it.close()
def reference():
 r=opt.reference or P.get('reference')
 require(r and Path(r).is_file(),'请设置 project.json 的 reference 或传入 --reference 视频路径')
 return r
def sheet(path,output):
 m=info(path);d=m['duration']
 require(d>0,'参考时长无法读取')
 n=min(24,max(1,round(d*m['fps'])))
 im=Image.new('RGB',(4*320,math.ceil(n/4)*207),'#141817')
 pen=ImageDraw.Draw(im);font=ImageFont.truetype('/System/Library/Fonts/SFNS.ttf',15)
 for i in range(n):
  t=min((i+.5)*d/n,max(0,d-1/max(m['fps'],1)))
  raw=sp.check_output([ff,'-v','error','-ss',str(t),'-i',str(path),'-frames:v','1','-vf','scale=320:180:force_original_aspect_ratio=decrease,pad=320:180:(ow-iw)/2:(oh-ih)/2','-f','rawvideo','-pix_fmt','rgb24','-'])
  x,y=i%4*320,i//4*207
  if raw:im.paste(Image.frombytes('RGB',(320,180),raw),(x,y))
  pen.text((x+11,y+184),f'{t:.2f} s',font=font,fill='white')
 im.save(output,quality=92)
def inspect():
 r=reference();m=info(r);sheet(r,out/'reference.jpg')
 q=sp.Popen([ff,'-v','error','-i',str(r),'-an','-vf','scale=96:54','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','gray','-'],stdout=sp.PIPE)
 prev=None;cuts=[];i=0
 while True:
  buf=q.stdout.read(96*54)
  if not buf:break
  a=np.frombuffer(buf,dtype=np.uint8).astype('i2')
  if prev is not None:
   score=float(np.abs(a-prev).mean())
   if score>=27:
    candidate=dict(frame=i,second=round(i/m['fps'],5),difference=round(score,2))
    if cuts and (i-cuts[-1]['frame'])/m['fps']<.14:
     if score>cuts[-1]['difference']:cuts[-1]=candidate
    else:cuts.append(candidate)
  prev=a;i+=1
 require(q.wait()==0,'参考视频解码失败')
 data=dict(metadata=m,decoded_frames=i,cut_candidates=cuts)
 (out/'analysis.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
 print(m,'\n',len(cuts),'个待复核切点，见 output/analysis.json 和 output/reference.jpg')
def audio():
 track=P.get('audio','synth')
 if track=='mute':return []
 if track!='synth':
  require(Path(track).is_file(),'未找到音轨 '+track)
  return ['-i',track]
 # Synthesized stereo clicks, soft bass and short arpeggio. No sample library.
 hz=48000;n=int(round(duration*hz));buf=np.zeros((n,2),np.float32)
 rng=np.random.default_rng(7);beat=60/float(P.get('bpm',120))
 require(.2<=beat<=2,'bpm 应在 30 至 300 之间')
 def note(when,freq,vol,decay,pan=0,kick=False):
  k=round(when*hz);a=buf[k:min(k+int(decay*6*hz),n)]
  t=np.arange(len(a))/hz
  if freq:wave=np.sin(2*np.pi*(freq*t+(1-np.exp(-44*t))*2.3*int(kick)))
  else:wave=rng.normal(0,.43,len(t))
  a[:]+=((1-np.exp(-800*t))*np.exp(-t/decay)*wave*vol)[:,None]*[1-pan,1+pan]
 for j,u in enumerate(np.arange(0,duration,beat/2)):
  if not j%2:note(u,52,.35,.117,kick=True)
  if j%4==2:note(u,0,.15,.049)
  if j%2:note(u,0,.067,.025,.24)
  note(u,[293.66,440,587.33,659.25,440,392,329.63,220][j%8],.096,.117,.32*(-1)**j)
  if not j%4:note(u,[73.42,87.31,65.41,98][j//4%4],.22,.47)
 for u in start:note(u,880,.092,.17,-.16);note(u,1174.66,.055,.159,.22)
 tail=min(n,14400);buf[-tail:]*=np.linspace(1,0,tail)[:,None]
 np.clip(buf,-.97,.97).astype('<f4').tofile('work/synth.f32')
 return ['-f','f32le','-ar','48000','-ac','2','-i','work/synth.f32']
def check(path,w):
 m=info(path)
 require(m['size']==(w,w*9//16) and abs(m['fps']-fps)<.02,'输出分辨率或帧率不匹配')
 count,_=ffi.count_frames_and_secs(str(path))
 require(count==N,f'成片应有 {N} 帧，实际 {count}')
 require(bool(m.get('audio_codec'))==(P.get('audio')!='mute'),'声轨不匹配')
 ffmpeg('-xerror','-i',path,'-f','null','-')
 print(path,count,'frames',m)
def render(mode):
 still=mode=='stills';w=min(width,960) if mode=='preview' else width
 run(sys.executable,'src/art.py')
 binary=Path('work/render')
 if not binary.exists() or Path('src/render.mm').stat().st_mtime>binary.stat().st_mtime:
  run('clang++','-fobjc-arc','-O3','-std=c++17','-framework','Metal','-framework','Foundation','src/render.mm','-o',binary)
 env=dict(os.environ,WIDTH=str(w),FPS=str(fps),SAMPLES=str(2 if mode=='preview' else samples));env.pop('STILLS',None)
 args=[ff,'-v','error','-y','-f','rawvideo','-pix_fmt','bgra','-s',f'{w}x{w*9//16}','-r',str(fps),'-i','-']
 if still:
  times=[float(v) for v in opt.times.split(',')] if opt.times else [(a+b)/2 for a,b in zip(start,end)]
  require(all(0<=t<duration for t in times),'静帧时间超过片长')
  env['STILLS']=','.join(str(t*60+(126 if study and t*60>=550 else 0)) for t in times)
  args+=['-start_number','0','output/still-%03d.png']
  (out/'stills.json').write_text(json.dumps(times,indent=2))
 else:
  track=audio();args+=track
  if track:args+=['-map','0:v','-map','1:a:0','-af',f'apad,atrim=duration={duration},afade=t=out:st={max(0,duration-.15)}:d=0.15','-c:a','aac','-b:a','256k']
  path=film if mode=='render' else out/'preview.mp4'
  args+=['-t',str(duration),'-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','15','-movflags','+faststart','work/new.mp4']
 script=Path('src/film.js').read_bytes()+b'\n'+Path('src/play.js').read_bytes()
 with sp.Popen(['node'],stdin=sp.PIPE,stdout=sp.PIPE,env=env) as a, sp.Popen([binary],stdin=a.stdout,stdout=sp.PIPE) as b, sp.Popen(args,stdin=b.stdout) as c:
  a.stdout.close();b.stdout.close()
  a.stdin.write(script);a.stdin.close()
  rc=[c.wait(),b.wait(),a.wait()]
  require(not any(rc),'渲染失败 '+str(rc))
 if not still:
  check('work/new.mp4',w);Path('work/new.mp4').replace(path)
  sheet(path,path.with_suffix('.jpg'))
def compare():
 check(film,width);r=reference()
 require(Path(r).resolve()!=Path('reference/edit.mp4').resolve(),'请使用其他源文件名，edit.mp4 是输出')
 trims=P.get('ranges') or [[0,duration]]
 require(all(0<=a<b for a,b in trims),'检查参考剪辑区间')
 filt=''.join(f'[0:v]trim=start={a}:end={b},setpts=PTS-STARTPTS[v{i}];' for i,(a,b) in enumerate(trims))
 filt+=''.join(f'[v{i}]' for i in range(len(trims)))+f'concat=n={len(trims)}:v=1:a=0,fps={fps},scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1[v]'
 ffmpeg('-i',r,'-filter_complex',filt,'-map','[v]','-frames:v',N,'-an','-pix_fmt','yuv420p','-crf',15,'-preset','veryfast','work/edit.mp4')
 nr,_=ffi.count_frames_and_secs('work/edit.mp4')
 require(nr==N,f'参考片只有 {nr} 帧，请对齐剪辑区间或修改片长，目标 {N} 帧')
 Path('work/edit.mp4').replace('reference/edit.mp4')
 ffmpeg('-i','reference/edit.mp4','-i',film,'-filter_complex','[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack[v]','-map','[v]','-map','1:a?','-c:a','copy','-pix_fmt','yuv420p','-crf',16,'-preset','veryfast','-movflags','+faststart',out/'compare.mp4')
 marks=[[round(a*fps),s.get('title') or s['scene']] for a,s in zip(start,shots)]
 page=Path('src/player.html').read_text()
 fields=dict(NAME=html.escape(P['brand']),HEIGHT=width*9//16,FPS=fps,LAST=N-1,COUNT=N,LENGTH=f'{duration:.2f}',MARKS=json.dumps(marks,ensure_ascii=False).replace('<','\\u003c'))
 Path('compare.html').write_text(re.sub(r'@([A-Z]+)@',lambda m:str(fields[m[1]]),page))
 print('左侧参考，右侧渲染。compare.html 与 output/compare.mp4')
def pack():
 keep=['src','render.command','requirements.txt','project.json','media','output/film.mp4','output/film.jpg']
 if opt.include_reference:keep+=['reference/edit.mp4','compare.html','output/compare.mp4']
 with zipfile.ZipFile(out/'studio.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
  for name in keep:
   path=Path(name)
   for file in (path.rglob('*') if path.is_dir() else [path]):
    if file.is_file() and not file.is_symlink() and not any(p.startswith('.') for p in file.parts) and '__pycache__' not in file.parts:z.write(file)
 print(out/'studio.zip')
if opt.action=='inspect':inspect()
elif opt.action=='pack':pack()
elif opt.action=='compare':compare()
elif opt.action=='check':check(film,width)
else:render(opt.action)
