// 640 x 360 stage. f is the frame on the 60 Hz source clock.
const fs=require('fs'), art=JSON.parse(fs.readFileSync('work/art.json'))
const {cos,sin,PI,min,max,pow,abs,exp,hypot,atan2,sqrt}=Math
const W='ffffff',K='0b0b10',G='00f679',D='12b44c',R='ff3059',M='bdbdc6',B='000000'
const clip=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t,range=(x,a,b)=>clip((x-a)/(b-a)),sm=t=>t*t*(3-2*t),ease=(a,b)=>sm(range(f,a,b)),pop=(a,b)=>{let t=range(f,a,b)-1;return 1+2.3*t**3+1.3*t*t}
const rng=i=>{let n=sin(i*133.17+231.08)*45923.36;return n-Math.floor(n)}
let f,tick,rows,stack,alpha
function key(...v){for(let i=2;i<v.length;i+=2)if(f<=v[i])return lerp(v[i-1],v[i+1],ease(v[i-2],v[i]));return v.at(-1)}
const color=c=>typeof c==='string'?[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255):c
function mix(a,b,t){return color(a).map((x,i)=>lerp(x,color(b)[i],t))}
function group(x,y,z,s,rz,ry,rx,fn){
 let a=cos(rz),b=sin(rz),c=cos(ry),d=sin(ry),e=cos(rx),g=sin(rx)
 stack.push([x,y,z,s*a*c,s*b*c,-s*d,s*(a*d*g-b*e),s*(b*d*g+a*e),s*c*g,s*(a*d*e+b*g),s*(b*d*e-a*g),s*c*e]);fn();stack.pop()
}
const at=(x,y,s,ang,fn)=>group(x,y,0,s,ang,0,0,fn)
function point(x,y,z=0){
 for(let i=stack.length-1;i>=0;i--){let m=stack[i];[x,y,z]=[m[0]+m[3]*x+m[6]*y+m[9]*z,m[1]+m[4]*x+m[7]*y+m[10]*z,m[2]+m[5]*x+m[8]*y+m[11]*z]}
 return [x,y,z,0]
}
const fade=(a,fn)=>{let old=alpha;alpha*=clip(a);if(alpha>.001)fn();alpha=old}
const pad=v=>[v[0]||0,v[1]||0,v[2]||0,v[3]||0]
function draw(k,x,y,w,h,c=W,r=0,al=1,a=[],b=[],uv=[],pts=null){
 if(w<.005||h<.005||al*alpha<.001)return
 const p=pts||[[x-w/2,y-h/2],[x+w/2,y-h/2],[x-w/2,y+h/2],[x+w/2,y+h/2]]
 for(let pt of p)rows.push(...point(...pt))
 rows.push(...color(c),al*alpha,k,w,h,r,...pad(a),...pad(b),...pad(uv))
}
const box=(x,y,w,h,r,c,op=1)=>draw(0,x,y,w,h,c,r,op)
const dot=(x,y,r,c,op=1)=>box(x,y,2*r,2*r,r,c,op)
function img(n,x,y,w,h,c=W,op=1){if(!art[n])throw Error(n);draw(1,x,y,w,h,c,0,op,[],[],art[n])}
const glow=(x,y,w,h,c,op=.2,k=3)=>draw(2,x,y,w,h,c,0,op,[k])
const bg=(c='fafafa',d='cdd3e1',x=0,y=0,k=.55)=>draw(5,320,180,646,366,c,0,1,color(d),[x,y,k])
const black=()=>{bg('090c15',B,0,-.04,.98);glow(480,366,904,706,'00683e',.31)}
const white=()=>{bg('fdfcfc','ced2e2',0,-.08,.47);glow(486,400,710,506,'9decd0',.17)}
function line(x,y,u,v,w,c,op=1,light=0){
 const l=hypot(u-x,v-y)
 at((x+u)/2,(y+v)/2,1,atan2(v-y,u-x),()=>{
 if(light)draw(10,0,0,l+.15,light,c,0,op*.30)
 box(0,0,l+w,w,w/2,c,op)})
}
function bot(x,y,d,r=-.4,happy=0,red=0,shine=.6,look=0,glint=0,sy=1){
 at(x,y,1,r,()=>draw(3,0,0,d,d*sy,W,0,1,[0,look,.045+sin(f*.09)*.031,happy],[red,shine,.19*cos(f*.059),glint]))
}

const cfg=JSON.parse(fs.readFileSync("project.json"))
const ratios=JSON.parse(fs.readFileSync("work/ratios.json"))
const accent=cfg.accent.replace(/^#/,'')
function fit(name,x,y,w,h,tint=W,align=0){
 if(!ratios[name])return
 let hh=min(h,w/ratios[name]),ww=hh*ratios[name]
 img(name,x+align*ww/2,y,ww,hh,tint)
}
function brand(x,y,w,h,c=W){
 if(ratios.logo)fit('logo',x,y,w,h)
 else fit('brand',x,y,w,h,c)
}
function capsule(x,y,w,h,c){box(x,y,w,h,h*.5,c)}
function stage(light){
 if(light){bg('fcfcfc','ced3e0',.13,-.1,.51);glow(510,415,680,510,accent,.22)}
 else{bg('131720','010205',.13,-.1,.77);glow(415,384,810,560,accent,.14)}
}
function scene(i,s,t){
 let id=n=>String(i)+n, ap=sm(range(t,0,.26)),exit=sm(range(t,.83,1)),p=sm(range(t,.13,.48))
 let lift=(v)=>1-(1-clip(v))**3
 let drift=sin(f*.041)
 function caption(x,y,w,light){
  fade(ap,()=>fit(id('title'),x,y+26*(1-ap),w,39,light?K:W,1))
  fade(p,()=>fit(id('detail'),x,y+51+16*(1-p),w,22,light?'424958':accent,1))
 }
 switch(s.scene){
 // Four material-driven shots from the Today AI case study. Time resets per shot.
 case 'dial':{
  const time=t*s.seconds, spin=sm(range(t,0,.54))
  const r=340-201*lift(t*2.9)+8*t
  stage(false)
  draw(13,320,180,r*2,r*2,W,0,1,[.083*time+spin*.38,-1.57+time*.7+spin*5.6,-.85*time])
  fade(ap,()=>fit(id('title'),320,173,173,45))
  fade(p,()=>fit(id('detail'),320,219,151,11,accent))
  break
 }
 case 'signal':{
  const time=t*s.seconds
  stage(false)
  caption(47,142,256,false)
  group(459,180,0,.8+.2*ap,0,.64*(1-ap)+.15*drift,.17,()=>{
   glow(0,0,345,345,accent,.29)
   draw(20,0,0,277,277,accent,0,.9,[time*2.7])
   for(let j=0;j<76;j++){
    let amp=.5+.5*cos(j*1.77+time*5)*sin(j*.76-time*9)
    let h=2+(10+68*amp)*sin(PI*j/76)**2
    box((j-37.5)*2.31,0,1.33,h,.66,W)
   }
  })
  break
 }
 case 'warp':{
  const time=t*s.seconds, q=sm(range(t,.03,.94)), speed=.8+time*time*.27
  const x=320+66*sin(time*3.24)*(1-q),y=180+43*sin(time*4.03)*(1-q)
  draw(18,320,180,644,364,W,0,1,[speed,q,(x-320)/180,(y-180)/180])
  for(let j=0;j<320;j++){
   let a=rng(j+551)*2*PI+time*.41,dt=(rng(j)+speed*.62)%1
   let r=37+dt**3*397,n=r+118*dt**3,u=cos(a),v=sin(a)
   line(x+u*r,y+v*r,x+u*n,y+v*n,.3+dt*.92,j%5?W:accent,.9*dt,3.4)
  }
  box(320,180,648,364,0,'fff6ea',exit)
  break
 }
 case 'dusk':{
  draw(17,320,180,644,364,W,0,1,[t*s.seconds,.305-.09*t,.345+.101*t])
  box(320,180,648,364,0,'fff6ea',1-ap)
  fade(ap,()=>{
    glow(320,92,546,251,'331533',.49)
    fit(id('title'),320,83+14*(1-ap),480,43)
  })
  fade(p,()=>fit(id('detail'),320,130,398,16))
  break
 }
 case 'intro':{
  stage(false)
  let u=lift(t*2.8),r=.6*cos(4*t)
  bot(320+136*u,180+8*drift,525-408*u,-.38+r,.0,0,.9,.04,.65)
  at(46-95*exit,136,1-.06*exit,0,()=>{
    fade(ap,()=>fit('brand',0,-56,226,16,accent,1))
    caption(0,16,305,false)
  })
  break
 }
 case 'stack':{
  stage(true)
  caption(33-110*exit,146,220,true)
  const cards=s.items||[]
  cards.forEach((label,j)=>{
   let u=lift((t-.065*j)*3.2),a=j-(cards.length-1)/2
   let col=mix(['cabaff','ffbdcf','aedaff','bbf6e9'][j%4],accent,j===cards.length-1?.42:.09)
   group(446+16*a+214*(1-u)+280*exit,175+a*46+5*drift,0,.9+u*.1,a*.14+(1-u)*.57,.25*sin(t*4)-.77*(1-u),.095,()=>{
    glow(1,21,344,186,K,.19)
    draw(4,0,0,258,154,col,13,1,[.6,f*.03,.135,0])
    fit(id('item'+j),-111,-51,190,18,K,1)
    for(let k=0;k<3;k++)box(-76,-11+k*16,65,4,2,K,.18)
    bot(78,28,55,-.35,0,0,.3)
   })
  })
  break
 }
 case 'screen':{
  stage(false)
  fade(ap,()=>fit(id('title'),320,41+18*(1-ap),540,29))
  group(320,185+165*(1-ap),0,.96+.05*t,.043*drift-.12*(1-ap),.24-.39*t,.04,()=>{
   const pic=id('image'),ratio=ratios[pic]||1.99
   const h=min(194,411/ratio),w=h*ratio
   glow(0,9,w*1.48,h*1.65,accent,.19)
   box(0,0,w+14,h+32,12,'f3f5f8')
   for(let j=0;j<3;j++)dot(-w/2+6+j*8,-h/2-5,2.25,['ff655c','ffc63f','39ca81'][j])
   if(ratios[pic])fit(pic,0,9,w,h)
   else{
    box(0,10,w,h,7,'e6eaf1')
    const a=s.items||[]
    a.forEach((txt,j)=>{
     let u=lift((t-.10-.085*j)*3.7),row=h/a.length,y=10+row*(j+.5)-h/2
     fade(u,()=>at((1-u)*30,y,1,0,()=>{
       box(0,0,w-24,row-9,7,W);dot(-w/2+39,0,8,accent)
       fit(id('item'+j),-w/2+59,0,w-137,min(17,row*.56),K,1)
       line(w/2-49,2,w/2-43,7,2,K);line(w/2-43,7,w/2-34,-6,2,K)
     }))
    })
   }
  })
  fade(p,()=>fit(id('detail'),320,323,502,18,accent))
  break
 }
 case 'confirm':{
  stage(true)
  caption(44,150,242,true)
  group(459,186,0,lift(t*3.6)+.024*drift,-.12,.25*drift+1.26*(1-ap),.08,()=>{
   glow(0,80,278,90,K,.23)
   draw(8,0,0,184,184,accent,48,1,[drift*.35])
   dot(0,0,54,accent);line(-26,2,-5,21,9,K);line(-5,21,26,-24,9,K)
  })
  bot(451+50*p,97-24*sin(p*PI),62,-.36,p,0,.85)
  break
 }
 case 'outro':{
  stage(false)
  for(let j=0;j<6;j++){
   let k=(j+1)*87+270*t
   draw(9,320,180,2*k,2*k,accent,0,(1-p)*.19,[k*.02,j+t])
  }
  at(320,170,1+.18*(1-ap),0,()=>{
   if(ratios.logo)fade(ap,()=>brand(0,-68,92,48))
   fade(ap,()=>fit(id('title'),0,0,508,56))
   fade(p,()=>fit(id('detail'),0,62,420,21,accent))
  })
  break
 }
 default:throw Error('Unknown scene '+s.scene)
 }
}
