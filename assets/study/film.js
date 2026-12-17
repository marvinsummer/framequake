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
function num(txt,x,y,height,col,right=false){
 let widths=[.84,.57,.81,.82,.85,.78,.84,.754,.82,.844],unit=height*(height>40?.76:.94)
 function size(ch){return (widths[+ch]||({'$':.8,'+':.67,'.':.165,',':.17})[ch])*unit}
 let l=Array.from(txt).reduce((s,ch)=>s+size(ch)+.07*height,0)
 if(right)x-=l
 for(let ch of txt){let w=size(ch),low=ch=='.'||ch==','
 img('n'+ch,x+w*.5,y+(low?.416:0)*height,w,height*(ch=='$'?1.25:ch=='+'?.74:ch=='.'?.17:ch==','?.34:1),col)
 x+=w+.07*height}
}
function tuyo(x,y,w,c=G){box(x,y,w,w,w*.19,c);img('logo',x,y,.54*w,.82*w,B)}
function card(i,x,y,s,rz,ry=0,rx=0){
 group(x,y,0,s,rz,ry,rx,()=>{
 const col=['fdfbff','83efb6','ffadc9','d1baff','9ad7ff','e6e6e6'][i],txt=i===5?W:'29243c'
 glow(0,6,320,206,B,.12)
 draw(4,0,0,260,158,col,11,1,[.48,f*.032+i,i===0?.235:.155,i===5?1:0])
 img('visa',92,-59,46,15,txt)
 if(i===5){img('logo',0,0,64,77,'f3f8ca');img('platinum',94,-43,42,8,W);return}
 img('word',-95,-57,50,23,txt);img(['pod','trade','flower','work','collectibles'][i],-65+[10,27,26,21,27][i],-58,[18,52,47,42,53][i],8,txt)
 if(i==0)img('platinum',93,-43,37,8,txt)
 fade(.21,()=>{box(48,34,118,98,29,W);box(48,-13,94,64,28,W);box(48,-10,70,40,21,col)
 if(i>0)img('star',48,35,50,50,col)})
 if(i>0){img('last4',-98,60,38,9,txt);bot(101,56,24,-.25)}
 })
}
function intro(){
 black()
 let k=ease(44,67),zoom=key(0,6.5,10,2.9,21,1.04,26,.96,32,1,44,1,69,.58,105,.61,116,.7)
 if(f<21){let z=key(0,650,10,356,19,104,21,77)
 bot(key(0,320,13,320,21,259),180,z,-.31,.0,0,.63,.12)
 fade(ease(10,22),()=>{img('give',key(10,-90,21,152),key(10,302,21,180),120,47);img('grok',key(10,744,21,430),key(10,302,21,180),230,46)})
 }else{
 at(lerp(320,162,k)-100*ease(107,116),180-22*k,zoom,-.04*ease(100,116),()=>{
 img('give',-168,0,118,47);bot(-61,0,74,-.38+.09*sin(.11*f),0,0,.64);img('grok',109,0,230,46)
 fade(ease(46,56),()=>img('card',-113,78+40*(1-pop(46,60)),205,55,G))})}
 let s=key(40,.001,60,.57,76,1.04,92,1,105,1.08,116,1.92)
 if(f>40)card(0,key(40,640,65,464,86,477,106,477,116,445),key(40,460,60,227,76,160,105,166,116,174),s,key(42,-.45,60,.05,75,.22,97,.095,116,.35),key(40,1.47,56,.4,74,-.23,96,-.08,116,.38),.08)
}
function phone(name,x,y,scale,rz,ry=0,rx=0,fn=()=>{}){
 group(x,y,0,scale,rz,ry,rx,()=>{
 glow(-12,28,319,557,'333444',.15)
 box(-3,0,231,481,34,'565663')
 for(let i=0;i<3;i++)box(-119,-149+i*51,2.6,i?33:21,1,'272730')
 img(name,0,0,230,482);fn()})
}
function pods(){
 white()
 let a=ease(116,132),b=ease(168,223),out=ease(216,229)
 at(164-24*b-260*out,184-8*b,1+.1*b,-.017*b,()=>{
 fade(a,()=>{img('aPod',0,-24,174,34,K);img('every',0,29,184,43,D)})})
 if(f>149){
 phone('balance',key(149,592,179,454,205,435,221,438,231,404),key(149,580,178,238,202,182,213,162,226,86),key(149,.82,184,1,206,1.02,219,1.23,230,2.16),key(151,.39,187,.14,205,.01,220,-.15,231,.34),.08,0,()=>{
 let q=pop(183,204);at(-50,18, .82+q*.2,-.09*q,()=>img('collect',0,0,113,72))
 bot(-49+30*sin(.063*f),-37-14*sin(f*.19),40,-.4, ease(201,212),0,.05,0,0,1-.3*exp(-(((f-201)/3)**2)))})
 }
 for(let i=0;i<4;i++){let m=ease(119-i*2,139-i*2),t=ease(149+i*2,171+i*2)
 if(t<1)card(i+1,480+(i-2)*19*m+(1-a)*60+345*t,164+(i-1)*39*m-110*t,(.9+.8*(1-a))*(1-.21*t),.16+(i-3)*.164*m+.33*(1-m)-.66*t,-.17+.14*m+1.3*t,.06)}
}
function ask(){
 white()
 phone('ask',320,key(228,348,245,315,305,305,323,286),1.49+.1*ease(292,323),key(228,-.13,262,-.018,311,.045,324,.09),-.037)
 let o=ease(303,324)
 at(key(225,313,260,335,300,340,324,240),key(225,326,244,150,310,144,324,91),key(225,.45,239,1.018,279,1,307,1,324,1.18),-.055,()=>{
 glow(0,17,555,186,K,.14)
 box(0,0,468,120,34,'0d0c12');img('ask1',-32,-22,352,32);img('ask2',-163,23,91,28);img('price',-62,23,93,31,G)})
 let q=pop(260,286);bot(key(242,120,282,166,299,166,320,329),key(244,209,276,272,295,256,324,200),q*70,-.36+o*.6,0,0,.05)
 for(let i=0;i<3;i++)dot(220+i*17+100*o,266+4*sin(f*.19-i),3+1.6*sin(f*.21-i),i===2?D:'575861',q*(1-o))
}
function slab(x,y,s,r,ry=0){group(x,y,0,s,r,ry,.07,()=>{
 glow(0,147,226,43,'212331',.28)
 for(let i=4;i>0;i--)box(i,1,164,279,6,i%2?'c3c2cb':'48474a')
 img('psa',0,0,164,280)})}
function market(){
 bg('fdfcfc','ccd0df',.01,-.15,.46)
 let z=ease(391,404)
 glow(470,369,674,436,'a3f8d0',.32*z)
 if(f<403)for(let i=0;i<3;i++){
 let t=pop(320+i*4,347+i*5),q=ease(344,380),m=ease(375,391)
 let x=key(322,243+i*189,347,123+i*190,362,19+i*196,379,-104+i*181,391,-123+i*186,402,-395+i*200)
 if(i===2)x=lerp(x,496,z)
 let y=168+300*(1-t)-i*10+9*sin(i*2+f*.083)
 let s=.817+.05*cos(i*1.5+f*.053)+m*.12
 if(i===2){s=lerp(s,1,z);glow(x,y,235,349,G,m*.67*(1-z))}
 slab(x,y,s,(.021-.076*i)+.05*z,(i-1)*-.28+.23*sin(f*.13))
 fade(1-z,()=>at(x,y+137*s,1,-.065,()=>{
 let hit=i===2?m:0;box(0,0,130,45,12,mix('15151a',G,hit));let c=mix(W,K,hit)
 img(['ebay','fan','gold'][i],-36,0,42,10,c);img('bid'+i,28,0,55,22,c)}))
 }
 let exit=ease(440,451)
 if(f>=403)slab(496-202*exit,180-45*exit,1+2.23*exit,.059+.6*exit,.18*sin(f*.12)-.29)
 fade(z*(1-exit),()=>at(172-350*exit,181,pop(391,409),-.035+.055*sin((f-410)*.05),()=>{
 bot(-83,-73,45,-.37,.98,0,.02);img('found',21,-70,104,23,K)
 img('big',0,0,230,88,K);fade(ease(403,416),()=>img('below',0,74,192,21,D))}))
}
function pay(){
 white()
 let m=ease(469,542),q=pop(495,521),o=ease(544,563)
 at(158-90*o,172,1,-.016+.11*m+.18*o,()=>{
 fade(ease(449,469),()=>img('tap',0,-31,191,50,K))
 fade(ease(468,485),()=>img('you',0,32+10*(1-q),220,40,D))
 bot(68,100,57*pop(480,503),-.39+.6*m,ease(504,519),0,.05)})
 phone(f<502?'approve0':'approve1',key(450,700,469,491,536,462,565,525),154, .88+.045*m,.11-.15*m-.18*o,.14-.5*m+1.45*o,.05)
 if(q>0)group(486,196,0,q,.13,o*1.57,0,()=>{dot(0,0,52,G);line(-23,10,-3,21,8,K);line(-3,21,24,-24,8,K)})
}
// The chart is drawn from a price path, with independent candles and volume bars.
function terminal(nv){
 let t=nv?range(f,900,980):range(f,675,786),green=nv?0:ease(727,761)
 let redbg=mix('440019','003d25',green)
 bg('0c000b',B,.14,.24,.76);glow(396,321,880,764,redbg,.94,1.52)
 group(320,180,0,1,-.063+.101*t,-.11+.22*t,-.09,()=>draw(6,0,0,773,456,'cbd5ea',0,.39,[20*t,3*t]))
 let sample=f;f=tick;let profit=nv?key(900,127.69,915,130.94,931,165.78,945,176.50,959,229.08,975,230.78):key(675,0,705,8.06,720,18.95,735,34.66,750,66.12,760,89.12,765,89.12,780,101.55,795,127.29)
 if(nv){dot(49,52,16,'141719');for(let i=0;i<3;i++){let a=10-i*3;line(49-a,52,49,52-a*.61,1.5,'91d500');line(49,52-a*.61,49+a,52,1.5,'91d500');line(49+a,52,49,52+a*.61,1.5,'91d500');line(49,52+a*.61,49-a,52,1.5,'91d500')}}
 else {dot(49,52,16,'f99517');at(49,52,1,.24,()=>img('B',0,0,14,20))}
 img(nv?'nv':'btc',103,52,58,15);img('pnl',578,44,56,11,M)
 let val=nv?130-4.21*range(f,900,980):key(675,44556.87,720,45055.78,741,41292.31,760,47076.7,797,50710.54)
 num('$'+val.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),33,79,12,M)
 num('+$'+profit.toFixed(2),607,70,21,profit?G:W,true)
 img('sim',70,329,69,8,M);img('trade',573,329,54,8,M)
 f=sample;let samples=nv?[151,148,172,177,171,153,149,154,176,179,182,178,194,190,184,188,187,197,202,198,203,200,201,196,202,201,206,197,205,210,217,238,249,251,273]:[161,151,153,159,161,164,165,217,202,222,211,229,269,260,282,264,267,260,242,244,233,205,217,203,169,180,149,150,135]
 let path=x=>{let s=clip(x)*(samples.length-1),i=Math.floor(s);return lerp(samples[i],samples[min(i+1,samples.length-1)],s-i)+(rng(Math.round(x*84))-.5)*8}
 let lo=nv?70:55,span=nv?515:515,n=84,t0=t*.965+.035
 let cx=lo+span*t0,cy=path(t0)
 for(let i=3;i<84*t0;i++){
 let x=lo+span*i/n,y=path(i/n)+11+5*rng(i+88),c=rng(i+7)>.63?'08ce7a':'e02d50'
 line(x,y-10-rng(i)*7,x,y+12,1,c,.72);box(x,y,3.9,5+11*rng(i+903),.65,c,.78)
 if(i%2===0){let ht=8+29*rng(i+9);box(x,310-ht*.5,10.6,ht,2,c,.25)}
 }
 let last=[lo,path(0)]
 for(let i=1;i<=Math.ceil(n*t0);i++){
 let u=min(t0,i/n),x=lo+span*u,y=path(u),c=!nv&&u>.535?G:R
 line(...last,x,y,2.82,c,1,23);last=[x,y]
 }
 function tag(x,y,w,txt,c,op){fade(op,()=>{glow(x,y,w*1.54,68,c,.24);box(x,y,w,28,14,c);img(txt,x,y,w-25,12,c===R?W:K)})}
 if(nv){tag(119,228,84,'short',R,ease(904,916));tag(477,259,81,'cover',G,ease(966,977))}
 else{tag(328,302,95,'buy',W,ease(730,741));tag(526,155,103,'sell',G,ease(771,785))}
 dot(cx,cy,6,green>.5?G:R);bot(cx-12,cy-23+3*sin(f*.31),48,-.36+.6*green+.6*nv,green||ease(961,978),1-green,.85)
 if(nv&&f>979){
 let p=ease(989,1007)
 at(480-169*p,191-25*p,key(979,.002,991,.17,1001,.46,1007,4),-1.12+.065*(f-979),()=>{
 glow(0,0,369,366,'46f66c',.39);box(0,0,156,156,32,'36ed5b');dot(0,-6,57,W);line(-12,30,-38,47,12,W)})}
}
function news(){
 bg('100007',B,-.4,-.4,.7);glow(368,355,962,1000,'6e0124',.81)
 let o=ease(883,901),s=pop(802,834)
 group(320+270*o,150+230*(1-s)-400*o,0,.85+.15*s,.085*sin(f*.047-.6)-.44*(1-s)-.35*o,.14*cos(.05*f),-.04,()=>{
 glow(18,28,520,218,R,.2);box(0,0,442,143,25,'883a48');box(0,0,441,141,25,'121117');glow(-210,-40,560,251,'544d60',.25)
 dot(-194,-48,4,R);img('alert',-134,-48,88,10,R);img('sim2',174,-48,50,11,M)
 img('news1',-21,-7,354,31);img('news2',-80,33,234,30,M)
 bot(158,-86,68,-.42,0,1,.54)
 at(0,106,pop(841,857),0,()=>{box(0,0,222,45,24,R);img('nvshort',0,0,178,22)})})
}
function messages(reply){
 let t=reply?ease(1233,1300):ease(1006,1123),o=reply?ease(1286,1302):ease(1108,1129)
 bg(reply?'fffafa':'fcfcfe',reply?'f7cdda':'d6d9eb',0,-.07,.53)
 let rz=reply?.30-.15*t:-.15+.38*t
 phone('maya',reply?312:323,reply?238:276,reply?1.58:1.43,rz,-.18+.21*t)
 if(reply){
 let cx=key(1233,408,1256,325,1284,271,1301,219)
 at(cx,198-68*o,1+.13*o,-.041,()=>{
 box(0,0,340,59,29,'eae9ee');img('forgive',-46,0,215,34,'17171b');img('cry',89,0,41,41);img('love',129,0,41,41)})
 for(let i=0;i<37;i++){
 let p=range(f,1240+28*rng(i),1292+44*rng(i)),a=2*PI*rng(i+56),w=(18+62*rng(i+75))*min(1,6*p)
 let rad=77+326*p+rng(i+9)*66,x=cx+cos(a)*rad*1.23,y=180+sin(a)*rad*.82-30*p
 fade(clip(max(abs(x-cx)-153,abs(y-198)-39)/24)*clip(p*6),()=>group(x,y,0,1,(rng(6+i)-.4)*1.7,sin(p*3.5+2*i)*.96,.1,()=>img(i%3?'candy':'pink',0,0,w,w,W,.95)))
 }
 bot(cx+45,117+7*cos(f*.16),108,-.45+t*.22,ease(1251,1265),1,.75)
 }else{
 let h=ease(1025,1089)
 at(327-h*65-o*350,181+4*cos(f*.14),1,-.04+.11*h,()=>{
 let s=pop(1020,1043)
 at(0,0,s,0,()=>{box(0,0,404,63,31,'eae9ee');img('forgot',-19,0,326,29,K);img('roll',168,0,33,33)})
 at(-76,76,pop(1047,1071),0,()=>{box(0,0,249,61,31,'eae9ee');img('everytime',-2,0,209,28,K)})})
 bot(486+15*cos(f*.09)-470*o,277+12*sin(f*.23),106*pop(1058,1081),-.38+.48*sin(.21*f),0,0,.04,.02,0,.94+.23*sin(f*.19+.45))
 }
}
function bouquet(){
 bg('fdfbfc','edd5e2',.39,-.8,.49);glow(561,376,541,426,'ff8a7a',.34)
 let t=pop(1121,1147),o=ease(1221,1235),v=key(1121,-410,1148,0,1221,0,1235,-380)
 at(169+v,177,1,.044*sin(f*.085),()=>{
 bot(-94,-76,65,-.34,ease(1153,1183),1,.68);img('ordered',36,-62,162,36,K)
 img('usual',0,-12,203,36,K)
 at(0,58,pop(1153,1174),0,()=>{box(0,0,260,60,14,'fafafa');box(-103,0,45,45,9,'fceaf2')
 img('rose',-103,0,36,38);img('roses',-26,-8,85,14,K);img('flower',-28,12,81,11,'ab3651');img('cost',95,0,43,18,K)})})
 at(461+334*(1-t)+66*o,172+10*sin(f*.073)+137*o,t*(.91+.41*o),-.18+.13*sin(f*.046)+.67*o,()=>{
 for(let i=0;i<12;i++)line(82*cos(i*2.4),71*sin(i*2.4),rng(i)*34-17,160,4,'415020')
 for(let i=0;i<20;i++){let a=i*2.399+f*.00066
 at(cos(a)*101,sin(a)*94,1,a+.18,()=>{box(0,0,110,48,24,i%2?'0d4624':'126431');line(-21,0,49,0,1,'45874f');glow(15,-1,78,42,'57ae56',.37)})}
 for(let i=0;i<12;i++){
 let a=i*2.399+.21,r=sqrt(12-i)*28,d=101+21*rng(i)
 group(cos(a)*r,sin(a)*r,0,1,a+sin(f*.056+i)*.064,cos(a)*.37,sin(a)*.31,()=>{glow(0,4,d,d,'390010',.6);img('bloom',0,0,d,d)})}
 for(let i of [-1,1]){
 line(0,130,25*i,163,10,'fa234c')
 at(i*18,124,1,-i*.49,()=>{box(0,0,45,20,10,'ff2853');box(0,0,34,12,6,'9c1027');line(-13,0,15,3,2,'ff617a')})}dot(0,130,8,'ff2a53')
 })
 for(let i=0;i<41;i++){let u=((f-1120)/78+rng(i+8))%1,x=405+(rng(i)-.5)*616+28*sin(u*6+i),y=-24+433*u
 if(y<44||y>280||x>581)group(x,y,0,.35+1.2*rng(i+71),i+5*u,3*u+i,.26,()=>{box(0,0,23,15,7,'a00826');glow(0,-3,28,19,'ff3652',.84)})}
}
function second(frame){
 if(frame<805)terminal(false)
 else if(frame<900)news()
 else if(frame<1006)terminal(true)
 else if(frame<1123)messages(false)
 else if(frame<1233)bouquet()
 else if(frame<1300)messages(true)
 else if(frame<1512)freelance()
 else if(frame<1733)spending()
 else if(frame<1882)parabolic()
 else if(frame<1956)tunnel()
 else titles()
}
function face(p,c,al=1){draw(0,0,0,100,100,c,0,al,[],[],[],p)}
function origami(){
 // A kinetic fan assembled from 32 independently rotated metal fins.
 let v=f*.049+4.1,pan=.3*cos(v),r=sin(v)*1.36
 group(108,21,0,.86,-.27+sin(v)*.45,pan,.38,()=>{
 let foils=[]
 for(let i=0;i<32;i++){
 let u=i/31,theta=(u-.5)*3.95+v,rot=r+u*2.3,lx=(u-.5)*96+16*sin(theta),ly=18*cos(theta*1.43),lz=19*sin(theta)
 let side=[33*cos(rot),32*sin(theta),31*sin(rot)],a=[lx-side[0],ly-side[1],lz-side[2]],b=[lx+side[0],ly+side[1],lz+side[2]]
 let points=[a,b].map(([x,y,z])=>[x-7,y-39,z+2]).concat([a,b].map(([x,y,z])=>[x+7,y+39,z-2]))
 foils.push({points,i,z:lz-lx*pan+ly*.38})
 }
 foils.sort((a,b)=>a.z-b.z).forEach(({points,i})=>{
 let k=.5+.5*sin(i*.14+v);face(points,mix('7b1907','ff5b2a',k))
 let [a,b,c,d]=points
 let edge=(a,b,c,d)=>face([a,b,a.map((v,j)=>lerp(v,c[j],.017)),b.map((v,j)=>lerp(v,d[j],.017))],mix('de481d','ffb285',k))
 edge(a,b,c,d);edge(a,c,b,d);edge(b,d,a,c)
 })
 })
}
function freelance(){
 let k=ease(1397,1420),o=ease(1501,1515),enter=ease(1300,1327)
 bg(mix('f7ece4','15191f',k),mix('b8a99f',B,k),.13,-.16,.61)
 glow(486,394,650,460,mix('ffc19e','006e40',k),.38)
 let x=key(1300,448,1327,320,1398,320,1420,203)-385*o
 let y=key(1300,255,1328,210,1398,210,1420,198)+38*o
 let s=1-.37*k+.68*(1-enter)
 group(x,y,-9,s,.045*sin((f-1315)*.045)-.061*k+.41*(1-enter)-.14*o,-.082*sin(.045*f)-.58*o,.028,()=>{
 glow(-5,13,516,292,B,.18)
 img('browser',0,0,410,220);origami()
 })
 let tx=lerp(320,207,k)-384*o
 at(tx,lerp(72,91,k)-80*(1-enter),1-.36*k,.04*sin((f-1310)*.04)-.025*k,()=>{
 bot(-178,0,45,-.43,ease(1441,1461),1-k,.52)
 img('site',26,0,310,28,mix(K,W,k))})
 let p=pop(1395,1421)
 if(p>0)group(465+235*(1-p)-320*o,149+145*(1-p),0,p,.08+.052*sin(.058*f),-.16-1.24*(1-p)+1.28*o,-.078,()=>{
 glow(0,7,310,241,W,.10);img('receipt',0,0,256,184)})
 at(496-240*o,296+9*sin(f*.059),pop(1446,1464),.08,()=>{box(0,0,134,46,23,G);img('legend',0,0,86,22,K)})
}
function lock(x,y,size,ang,tilt,red,reflect=false){
 let col=mix(G,R,red)
 group(x,y,0,size,ang,tilt,.035,()=>{
 // arch is a tube with an analytical normal and multiple moving light strips
 glow(0,0,268,266,col,.072)
 draw(7,0,-42,148,144,col,0,1,[49,12,f*.041])
 for(let i of [-1,1]){box(i*49,-37,31,5,1,'6b6f76');box(i*49,-40,27,2,1,col)}
 for(let i=5;i>0;i--)box(-i*1.2,26,174,128,25,mix('0e0d18',col,.38*i/5))
 draw(8,0,26,175,130,col,26,1,[.56*sin(f*.052)])
 glow(0,22,113,106,col,.13);tuyo(0,17,65,col)
 glow(0,63,122,36,col,.36);box(0,62,69,4.2,2,col)
 if(!reflect)fade(1-ease(1620,1637),()=>bot(0,-117,42,-.48,0,red,.72))
 })
}
function shoe(x,y,s,r,tilt,rx){
 group(x,y,0,s,r,tilt,rx,()=>{
 face([[-103,33,0],[103,33,0],[-103,33,-72],[103,33,-72]],'c63204')
 face([[-104,-36,-72],[-104,-36,1],[-104,34,-72],[-104,34,1]],'d63606')
 face([[-107,-52,-75],[107,-52,-75],[-107,-52,1],[107,-52,1]],'ff6414')
 img('shoes',0,0,209,70)
 box(0,-43,214,18,1,'ff6615')
 })
}
function spending(){
 let turn=ease(1620,1638),hit=ease(1658,1671),o=ease(1716,1737),intro=ease(1511,1533)
 let col=mix(G,R,hit)
 bg(mix('0c1b20','270612',hit),B,.41,-.45,.82)
 glow(333,319,1117,220,'414441',.49)
 glow(380,306,788,127,col,.19)
 let x=key(1512,425,1530,500,1627,496,1662,490,1668,521,1681,488,1719,492,1739,651)
 let y=179+4*sin(f*.13)+165*(1-intro),s=1.36-.36*intro+.089*turn+.3*o
 let r=key(1512,.46,1530,.055,1554,-.02,1630,.08,1661,-.02,1669,.22,1685,-.1,1714,-.045,1734,.38)
 let tilt=.33*sin(.069*f)-.27*(1-intro)
 fade(.13,()=>group(0,587,0,1,0,0,PI,()=>lock(x,y,s,r,tilt,hit,true)))
 lock(x,y,s,r,tilt,hit)
 if(f<1639){
 at(53-38*ease(1555,1624)-446*turn-350*(1-intro),172-30*turn,1,-.008+sin(f*.13)*.016,()=>{
 let sample=f;f=tick;let amt=key(1519,1500,1531,1500,1545,1368,1550,1204,1554,1151,1560,1036,1571,761,1575,686,1590,386,1605,206);f=sample
 img(f<1530?'monthly':'left',56,-83,111,16,M)
 num('$'+Math.round(amt).toLocaleString('en-US')+'.00',0,-38,50,W)
 box(174,48,351,28,14,'4a4d50');box(174,48,349,26,13,'111116')
 let bars=[349,390,350,205],total=0
 bars.forEach((price,j)=>{
 let done=clip((1500-amt-total)/price),w=price*348/1500,l=total*348/1500
 if(done>.01){
 glow(l+w*done/2,48,w*done+48,56,G,.26);box(l+w*done/2,48,w*done,21,min(10,w*done/2),G)
 fade(done*2,()=>{let ww=j===3?69:w-1;box(l+ww/2,20,ww,26,7,'282832')
 img('small'+(j+1),l+41,15,34,7);img('val'+(j+1),l+41,24,34,8)
 if(j===0)img('psa',l+11,20,13,19);else if(j===3)img('rose',l+11,20,15,17);else dot(l+11,20,7,j===1?'f79619':'79b312')})
 }
 total+=price
 })
 })
 }
 if(f>1623){
 let m=pop(1623,1648),sx=key(1623,-189,1644,182,1653,222,1664,306,1676,182,1687,205,1717,201,1738,-221),sy=key(1623,184,1642,192,1664,159,1677,183,1702,177,1736,193)
 let r=key(1623,-.32,1649,-.05,1664,-.2,1676,-.34,1698,-.26,1719,-.16,1738,.21)
 fade(.12,()=>shoe(sx,390,1,.02,0,.42))
 shoe(sx,sy,1,r,.15+.24*sin(.15*f),.23+.10*sin(.12*f))
 let tx=196-448*o
 fade(m*(1-ease(1668,1700)),()=>img('sneak',tx,62-20*hit,222,30))
 fade(hit,()=>img('never',tx,88-14*ease(1681,1698),230,27))
 at(tx,276+60*(1-hit),pop(1663,1681),-.053,()=>{
 glow(0,0,340,94,R,.2);box(0,0,260,44,22,R);img('declined',-76,0,78,17);box(-22,0,.7,24,0,W,.49);img('only',49,0,104,17)})
 if(f>1659&&f<1684){
 let h=range(f,1659,1684)
 for(let i=0;i<43;i++){let a=(.5+rng(i))*PI,l=12+130*rng(i+42),dx=cos(a)*l,dy=sin(a)*l
 line(407+dx*h,158+dy*h+28*h*h,407+dx*(h+.09),158+dy*(h+.09)+28*h*h,1,'ffc572',1-h,9)}
 glow(406,159,152,126,'ff853e',(1-h)*.7)}
 }
}
function parabolic(){
 bg('00281a',B,.32,.4,.84)
 let t=ease(1785,1839),s=ease(1733,1756),p=ease(1814,1882),o=ease(1850,1884)
 let x=320-372*p-218*o,y=180+44*(1-s)
 group(x,y,0,1+.38*p,-.065+.098*s-.258*p+.19*(1-s),.26*(1-s)-.37*p+.1*sin(f*.049),-.03,()=>{
 box(0,0,533,298,18,'39383c');box(0,0,531,296,18,mix('13131b','123d29',t))
 glow(-207,-67,516,569,'686877',.17)
 glow(-46,93,526,100,'166139',.22)
 for(let i=0;i<3;i++)dot(-248+i*13,-131,4,['ff6252','ffbb14','1bc553'][i])
 line(-263,-113,264,-113,.5,'404045');dot(-27,-131,9,W);at(-27,-131,1,-.38,()=>{box(-2,0,2,5,1,K);box(2,0,2,5,1,K)});img('grok',13,-131,47,11)
 for(let i=0;i<3;i++)dot(237+i*6,-131,1.35,M)
 box(0,117,493,36,18,'74787d',.21);box(0,117,491,34,17,'0e1915',.58)
 img('hint',-188,117,61,10,M);img('n+',-227,117,9,9,M);dot(226,117,11,W);img('arrow',226,117,10,12,B)
 at(49,-71,pop(1737,1759),0,()=>{box(0,0,395,56,28,'f6f6f6');img('how',0,0,314,32,'19191d')})
 fade(ease(1762,1780),()=>img('para',-53,7,249,36))
 if(f<=1803)bot(-216,6,55*pop(1761,1779),-.46,0,0,1,.08,.52)
 })
 if(f>1803){
 let z=range(f,1804,1878)
 let xx=key(1803,103,1811,136,1838,319,1854,408,1875,785),yy=key(1803,187,1822,250,1836,226,1850,212,1869,13,1875,-74)
 function curve(i){let u=i/88;return [lerp(140-223*p,xx,u),lerp(273+95*p,yy+40,u**(2+2*o))+3*sin(i*.51)+1.5*cos(i*.22)]}
 if(z>.106){
 let last=curve(0)
 for(let i=1;i<=88;i++){let [x,y]=curve(i)
 if(i%3===0)line(x,y,x,y+i**1.4*.19,1.5,G,.15)
 line(...last,x,y,5+4*o,'00ff9e',1,38);last=[x,y]}
 }
 for(let i=0;i<34;i++){let dx=rng(i+78)*87
 dot(xx-dx,yy+30+dx*.49+30*sin(i+f*.16),.9+1.4*rng(i),i%3?G:W,.8)}
 let d=key(1803,55,1824,82,1844,109,1874,167)
 at(xx+d*.51,yy+d*.31,1,.27,()=>{box(0,0,d*.34,d*.32,2,G);img('word',6,-8,13,6,B)})
 bot(xx,yy,d,-.49+.244*sin(f*.16),ease(1853,1862),0,1,.11,.94)
 }
}
function tunnel(){
 const t=range(f,1882,1956),ang=1.9*t,cx=320+26*sin(t*7),cy=166+36*sin(t*6)
 bg('063f26',B,0,0,.99)
 // Periodic rings travel from a distant vanishing point past the camera.
 for(let i=15;i>=0;i--){
 let depth=(15-i-.112*(f-1882)+32)%16
 let radius=239/(.29+.49*depth),a=depth*.34-ang
 let x=cx+sin(a)*radius*.10,y=cy+cos(a)*radius*.12
 group(x,y,0,1,ang,-.18+.15*sin(a),.26*cos(a),()=>{
 draw(9,0,0,radius*2,radius*2,i%3?'11ff84':'94ffe2',0,min(1,(16-depth)*.19),[radius*.032+a*.26,a*2.6])})
 }
 for(let i=0;i<184;i++){
 let a=2*PI*rng(i)+ang*.29,p=(rng(i+86)+3.8*t)%1,d=55+436*p**3
 line(cx+d*cos(a),cy+d*sin(a),cx+(d+41*p*p)*cos(a),cy+(d+41*p*p)*sin(a),.36+p*.88,i%6?'16ff79':W,p*.91,4)}
 let zoom=key(1881,.57,1895,.7,1911,1.12,1922,1.055,1936,1.37,1948,1.48,1956,2.65)
 card(5,key(1881,312,1903,300,1923,381,1945,400,1958,484),key(1881,159,1904,226,1926,211,1948,252,1958,324),zoom,1.41-.049*(f-1882),.31*sin(10*t),-.32*cos(11*t))
 let dia=key(1882,94,1905,143,1922,211,1938,246,1947,307,1956,842)
 bot(key(1882,343,1895,257,1904,312,1922,240,1937,305,1946,252,1956,279),key(1882,185,1892,218,1905,120,1925,180,1941,143,1956,182),dia,key(1882,-.44,1895,-2.5,1904,-.13,1921,-1.09,1931,-2.63,1945,-.3,1956,-.46),ease(1891,1903)*(1-ease(1906,1913)),0,1,.02,1)
}
function titles(){
 bg(B,B)
 if(f<2023){
 let o=ease(2011,2023)
 at(320,180-115*o,1+.12*o,0,()=>{
 fade(ease(1954,1963)*(1-o),()=>img('whats',0,-41,282,51))
 let t=pop(1965,1981)
 fade(t*(1-o),()=>img('moon',0,33+71*(1-t),338,55*t,G))
 })
 }else{
 let y=key(2023,233,2039,140,2055,143)
 at(320,y,1,0,()=>{
 tuyo(-213,0,70);img('word',-102,3,120,58);img('cross',1,1,26,26,'949499')
 at(95,15,1,.28,()=>{box(0,0,23,23,2,G);img('word',4,-6,10,4,B)})
 bot(62,0,61,-.46,0,0,1,.02,.28);img('grok',194,1,150,31)})
 fade(ease(2030,2052),()=>{img('connect',239,y+97,92,16,M);img('mcp',370,y+98,149,20,G)})
 }
}
