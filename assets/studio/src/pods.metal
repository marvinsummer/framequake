#include <metal_stdlib>
using namespace metal;
struct Q{float4 pos[4],ink,shape,a,b,rect;};
struct V{float4 clip [[position]];float2 uv;uint id [[flat]];};
vertex V vertexMain(const device Q* quads [[buffer(0)]],uint k [[vertex_id]],uint i [[instance_id]]){
 float4 p=quads[i].pos[k];float w=max(.02,1.-p.z/1050.);
 return {float4((p.x-320)/320.,(180-p.y)/180.,0,w),float2(k&1,k>>1),i};
}
float sq(float x){return x*x;}
float rr(float2 p,float2 sz,float r){float2 k=abs(p)-sz+r;return length(max(k,0.))+min(max(k.x,k.y),0.)-r;}
float aa(float d,float w){return 1.-smoothstep(-w,w,d);}
float2 turn(float2 p,float t){return float2(p.x*cos(t)-p.y*sin(t),p.y*cos(t)+p.x*sin(t));}
float hash(float2 p){float3 q=fract(float3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float lobe(float3 n,float3 dir,float width){return exp((dot(n,normalize(dir))-1.)*width);}
float3 bot(float2 p,float4 a,float4 b,float w){
 float z=sqrt(saturate(1.-dot(p,p)));float3 n=float3(p,z);
 float3 refl=reflect(float3(0,0,-1),n);
 float3 tint=mix(float3(.02,.85,.38),float3(1.,.055,.15),b.x);
 float3 c=float3(.019,.023,.052)+.065*pow(saturate(.4-p.y),2.);
 c+=float3(.64,.7,.8)*pow(1.-z,3.)*(.65-.33*p.y);
 c+=tint*(.35*lobe(n,float3(.45,.83,.26),7.)+.12*lobe(n,float3(.9,.6,.4),20.))*b.y;
 // Softboxes reflected in a curved black dielectric
 float2 r=turn(refl.xy,b.z);
 c+=smoothstep(.15,.52,z)*(.14*aa(rr(r-float2(-.59,-.49),float2(.30,.46),.10),.08)+.21*aa(rr(r-float2(.42,-.60),float2(.35,.085),.06),.09));
 c+=tint*(b.w*.33*aa(rr(r-float2(.47,.28),float2(.52,.28),.12),.12)*smoothstep(.22,.65,z));
 c+=.22*lobe(n,float3(-.45,-.9,.18),85.)+.52*lobe(n,float3(.73,-.7,.22),180.);
 float2 e=turn(p-a.yz,-a.x);e.x=abs(e.x)-.271;
 float d=rr(e,float2(.121,.268*max(.26,1.-a.w)),.115*max(.54,1.-a.w));
 float arch=max(abs(e.x)-.192,max(-e.y-.114+sq(e.x)*5.4,e.y-.05-sq(e.x)*5.4));
 d=mix(d,arch,saturate(a.w));return mix(c,float3(1.0),aa(d,w*1.3))+.19*exp(-max(0.,d)*20.);
}
float noise2(float2 x){
 float2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+float2(1,0)),f.x),mix(hash(i+float2(0,1)),hash(i+1.),f.x),f.y);
}
float fb(float2 x){
 float t=0.,m=.525;
 for(int j=0;j<5;j++){t+=noise2(x)*m;x=turn(x*2.11,.49)+13.4;m*=.51;}return t;
}
float3 day(float2 u,float time,float hue){
 float2 x=u*float2(1.78,1.);
 float t=saturate(u.y+.09*sin(4.*u.x+time*.31)+.025*sin(7.*u.y));
 float3 c=mix(float3(.49,.685,.934),float3(.92,.956,1.),smoothstep(-.28,.67,t));
 c=mix(c,float3(1.,.821,.677),smoothstep(.55,1.28,t));
 float2 v=turn(x+.024*time,.61);
 float wave=fb(v*float2(2.,5.5)+time*.02);
 c+=.116*(wave-.48)+.021*sin(v.x*24.+wave*7.);
 c+=.034*exp(-dot(x-float2(1.44,.59),x-float2(1.44,.59))*4.);
 float3 ink=mix(float3(.008,.023,.077),float3(.22,.40,.74),smoothstep(.2,1.34,t+.25*wave));
 return mix(c,ink,hue);
}
float3 studioLight(float3 r,float time){
 float2 g=turn(r.xy,time);
 float v=sin(g.y*3.8+.5*r.x+time);
 float3 c=mix(float3(.045,.093,.214),float3(.62,.815,1.),smoothstep(-.85,.7,v));
 c+=float3(.89,.43,.14)*exp(-sq((v-.4)*3.4));
 c+=1.6*aa(rr(g-float2(.04,-.58),float2(.66,.072),.04),.074);
 c+=.98*aa(rr(g-float2(.72,.12),float2(.12,.74),.02),.052);
 c*=1.-.65*aa(rr(g-float2(-.43,.53),float2(.42,.11),.02),.02);
 return c;
}
float3 pearl(float2 p,float4 a){
 float z=sqrt(saturate(1.-dot(p,p)));float3 n=float3(p,z);
 float3 ray=float3(0,0,-1),r=reflect(ray,n);
 float3 ref=refract(ray,n,.67);
 float3 rr2=refract(ref,normalize(n+2.*dot(-n,ref)*ref),1.47);
 float rim=pow(1.-z,2.5);
 float3 c=studioLight(r,a.x)*(.26+.72*rim);
 c+=float3(.24,.37,.52)*studioLight(rr2,a.x*.51);
 c+=float3(.3,.37,.51)*(.52+.40*n.y);
 c+=.36*float3(.98,.33,.06)*exp(-sq(6.*(length(p+.1)-.79)));
 c+=.51*float3(.42,.79,1.)*exp(-sq(40.*(length(p)-.962)));
 c+=.6*lobe(n,float3(-.47,-.62,.6),68.)+.32*lobe(n,float3(.48,.68,.63),81.);
 c=mix(c,float3(.99,.995,1.),a.y*(1.-rim*.8));
 return c;
}
float3 dial(float2 p,float4 a){
 float l=length(p);float th=atan2(p.y,p.x)+a.x;
 float ph=th*180.;
 float teeth=.5+.5*cos(ph);
 float3 c=mix(float3(.01,.02,.05),float3(.085,.13,.21),l*.82);
 float shine=pow(abs(cos(th*1.52+a.z)),8.);
 float3 light=mix(float3(.24,.54,1.),float3(1.,.68,.32),smoothstep(-.8,.6,sin(th+a.z)));
 float bands=sin(750.*l+2.*cos(ph)*sin(th));
 float metal=.48+.33*sin(th*4.11+a.z)+.32*sin(th*16.2);
 float edge=abs(l-.918);
 if(edge<.07)c=(.22+.45*metal+.19*bands+.36*teeth)*(.32+shine*1.4)*light+.24*pow(teeth,6.);
 if(l>.987)c=light*metal;
 if(l>.828&&l<.852)c=(.15+.93*metal)*float3(.84,.87,.95);
 if(l>.807&&l<.829)c=(.03+.23*metal+.09*bands)*light;
 if(l<.807)c+=light*(.085*metal+.5*shine)*pow(l/.807,9.);
 if(l<.60)c+=light*.036*(.5+.5*sin(l*730.))*smoothstep(.42,.55,l);
 c+=light*(exp(-abs(l-.99)*404.)+exp(-abs(l-.84)*505.)+exp(-abs(l-.536)*454.)*.65+exp(-abs(l-.805)*320.)*.71);
 float tick=exp(-sq(sin(th*60.)*7.))*smoothstep(.738,.743,l)*smoothstep(-.792,-.788,-l);
 c+=light*tick;
 float spin=th-a.y;
 c+=float3(.32,.71,1.)*pow(saturate(cos(spin)),21.)*exp(-abs(l-.811)*26.)*2.;
 return c;
}
float3 dusk(float2 uv,float4 a){
 float t=a.x;float2 sun=a.yz;
 float2 v=uv;float horizon=.59;
 float dep=max(0.,uv.y-horizon),dist=1./(.026+dep);
 float n=0.,spec=0.;
 if(uv.y>horizon){
  float2 q=float2((v.x-.5)*dist*6.,dist*1.65);
  n=fb(q*float2(3.,11.)+float2(t*.94,t*2.8));
  float offset=n-.49;
  v.y=2.*horizon-v.y+.038*offset;
  v.x+=offset*.21;
  spec=pow(saturate(.83-abs(v.x-sun.x)*3.6+.71*(n-.38)),12.);
 }
 float2 g=(v-sun)*float2(1.778,1.);
 float d=length(g);
 float clouds=fb(v*float2(3.4,10.)+float2(.016*t,-.034*t));
 float3 sky=mix(float3(.22,.24,.49),float3(.98,.44,.28),smoothstep(-.35,.45,v.y));
 sky=mix(sky,float3(1.,.775,.5),smoothstep(.27,.62,v.y));
 sky+=float3(.87,.28,.07)*pow(saturate(clouds),2.3);
 sky+=float3(.45,.31,.19)*exp(-d*4.);
 sky=mix(sky,float3(1.,1.,.911),aa(d-.064,.0019));
 sky+=float3(.23,.20,.21)*exp(-abs(d-.064)*28.);
 float2 m=float2((v.x-.5)*1.778,v.y);
 float building=floor(m.x*44.);
 float height=.018+.114*pow(hash(float2(building,9)),2.)+.032*sin(m.x*9.);
 float blocks=aa(abs(fract(m.x*44.)-.5)-.438,.022)*smoothstep(horizon-height,horizon-height+.0015,m.y);
 float2 k=m-float2(.17,.59);
 float tower=aa(abs(k.x)-.004,.0012)*smoothstep(-.4,-.39,k.y);
 tower=max(tower,aa(length(k+float2(0,.23))-.029,.001));
 tower=max(tower,aa(length(k+float2(0,.10))-.046,.001));
 tower=max(tower,aa(abs(abs(k.x)-.064*max(0.,k.y+.26))-.002,.001)*step(-.233,k.y));
 float sl=aa(abs(k.x-.22+.028*k.y)-(.039+.055*k.y),.001)*smoothstep(-.36,-.355,k.y);
 float sh=max(tower,max(sl,blocks));
 float3 city=mix(float3(.21,.148,.22),float3(.82,.4,.2),exp(-d*2.95));
 sky=mix(sky,city,sh*.91);
 sky+=sh*step(.86,hash(floor(v*float2(415.,168.))))*float3(.57,.33,.19);
 if(dep>0.)sky=sky*float3(.66,.54,.61)+.27*n+spec*float3(2.5,1.69,.91);
 return sky;
}

fragment float4 shade(V v [[stage_in]],const device Q* data [[buffer(0)]],texture2d<float> atlas [[texture(0)]]){
 constexpr sampler sm(filter::linear,mip_filter::linear,address::clamp_to_edge);
 Q q=data[v.id];float2 u=v.uv,p=2.*u-1.,size=q.shape.yz*.5,h=p*size;
 float4 a=q.a,b=q.b,col=q.ink;int k=int(q.shape.x);
 float w=max(.012,length(fwidth(h))*.46),d=rr(h,size,q.shape.w);
 if(k==0)col.a*=aa(d,w);
 if(k==1){float4 t=atlas.sample(sm,q.rect.xy+u*q.rect.zw);col*=t;}
 if(k==2){col.a*=pow(saturate(1.-dot(p,p)),a.x);}
 if(k==3){float f=length(p);col.rgb=bot(p,a,b,w/size.x);col.a*=aa(f-1.,w/size.x);}
 if(k==4){ // diffractive foil
  float2 t=turn(p,a.x);float ph=3.7*t.x+1.4*t.y+a.y+sin(4.*t.y)*.42;
  float3 ir=.5+.5*cos(ph+float3(0.,2.1,4.19));
  col.rgb=mix(col.rgb,ir,a.z)+.04*(1.-p.y)+.016*sin(270.*length(p-float2(.55,.56)));
  if(a.w>0.){float2 g=turn(h,.12);float l=max(abs(g.x),abs(g.y)*1.22);float stripe=.5+.5*cos(l*1.18-abs(g.y)*.29);
   col.rgb=(.085+.83*smoothstep(.13,.95,stripe))*mix(float3(.42,1.,.66),ir*.64+.36,.57)+.045;}
  col.a*=aa(d,w);}
 if(k==5){ // velvet falloff
  col.rgb=mix(col.rgb,a.rgb,saturate(dot(p-b.xy,p-b.xy)*b.z));}
 if(k==6){float2 r=(h+a.xy)/22.;float2 g=abs(fract(r+.5)-.5)*22.;float m=step(.84,hash(floor(r+.5)));
  col.a*=aa(min(rr(g,float2(.34,.5+m*1.8),.2),rr(g,float2(.5+m*1.8,.34),.2)),w);}
 if(k==7){ // tubular polished steel
  float2 t=h;float D=length(float2(t.x,min(t.y,0.)))-a.x;float x=D/a.y;
  float3 chrome=float3(.22,.24,.27)+.22*(1.-abs(x))+.08*sin(5.*atan2(t.y,t.x)+a.z);
  chrome+=.84*aa(abs(x+.29+.18*sin(t.x*.041+a.z))-.135,.052)+.44*exp(-sq((x-.36)*20.))+.40*exp(-sq((x+.92)*18.));
  col.rgb=chrome+col.rgb*(.6*pow(saturate(x),4.)+.52*pow(saturate(-x),13.));col.a*=aa(abs(D)-a.y,w);}
 if(k==8){ // black glass body, bevels
  float edge=exp(-sq((d+2.5)*1.8))+.52*exp(-sq((d+5.)*2.));
  col.rgb=float3(.013,.016,.036)+.07*pow(saturate(.1-p.y-p.x*.25),2.)+.16*exp(-sq((p.y+.78-p.x*.3+a.x)*2.2));
  col.rgb+=col.aaa*edge*(.25-.13*p.y)+q.ink.rgb*(.51*smoothstep(-9.,0.,d)*saturate(p.y+.22-p.x*.32));
  col.a*=aa(d,w);}
 if(k==9){float D=(length(p)-.89)*size.x;float x=D/a.x;
  float t=.63+.37*sin(atan2(p.y,p.x)*3.+a.y);
  col.rgb=mix(float3(.16,.18,.21),col.rgb,t)+.42*exp(-sq((x-.51)*3.))+exp(-sq((x+.77)*9.))*.54;
  col.a*=max(aa(abs(D)-a.x,w),.25*exp(-abs(x)*.5));}
 if(k==10){col.a*=exp(-sq(p.y*2.5));}
 if(k==21){col.rgb=mix(float3(.59,.76,.95),float3(.996,.908,.844),u.y);col.a*=aa(d,w);}
 if(k==11)col.rgb=day(u,a.x,a.y);
 if(k==12){col.rgb=pearl(p,a);col.a*=aa(length(p)-1.,w/size.x);}
 if(k==13){col.rgb=dial(p,a);col.a*=aa(length(p)-1.,w/size.x);}
 if(k==14){
  float2 z=(u-.5)*a.xy+.5+b.xy;
  float4 smp=atlas.sample(sm,q.rect.xy+z*q.rect.zw);
  col*=smp;col.a*=aa(d,w);
 }
 if(k==15){
  float3 fl=studioLight(float3(p.x,p.y,.02),a.x);
  float edge=exp(-abs(d+1.15)*1.59),shine=exp(-sq(2.7*(p.x-.47*p.y+sin(a.x)*1.48)));
  col.rgb+=fl*(edge*.45+.052*shine)+.28*edge;
  col.a*=aa(d,w);
 }
 if(k==16){
  float z=sqrt(saturate(1.-dot(p,p)));float3 n=float3(p.x,-p.y,z);
  float c=cos(a.y),s=sin(a.y);
  float lng=atan2(n.x,z*c-n.y*s)+a.x;
  float lat=asin(clamp(z*s+n.y*c,-1.,1.));
  float2 g=float2(fract(lng/6.2831853+.5),.5-lat/3.14159);
  float land=atlas.sample(sm,q.rect.xy+g*q.rect.zw,level(1.)).r;
  float m=dot(n,normalize(float3(.81,1.,.16)));
  float L=smoothstep(-.78,.89,m);
  float3 ocean=mix(float3(.006,.015,.051),float3(.057,.216,.485),L);
  float3 ground=mix(float3(.044,.14,.35),float3(.45,.72,.95),L);
  float2 gp=g*float2(1400.,700.);
  float footprint=length(fwidth(gp));float dots=mix(aa(length(fract(gp)-.5)-.23,.149),.22,smoothstep(.42,1.2,footprint));
  col.rgb=mix(ocean,ground*(.76+.52*dots),land);
  float grid=min(abs(sin(lng*36.)),abs(sin(lat*36.)));
  col.rgb+=float3(.72,.8,1.)*aa(grid-.008,.018)*.22;
  float city=hash(floor(gp));
  col.rgb+=float3(1.,.62,.22)*land*step(.93,city)*dots*(1.-L)*2.1;
  col.rgb+=float3(.24,.57,1.)*pow(1.-z,3.1)*1.5;
  col.rgb+=float3(.78,.95,1.)*pow(1.-z,13.)*2.;
  col.rgb+=float3(1.,.6,.18)*lobe(n,float3(.8,.53,.1),26.)*.76;
  col.a*=aa(length(p)-1.,w/size.x);
 }
 if(k==17)col.rgb=dusk(u,a);
 if(k==18){
  float2 c=p*float2(1.78,1.)-a.zw;
  float r=length(c)+.02,angle=atan2(c.y,c.x);
  float v=.6/r+a.x*2.+.08*sin(angle*3.+a.x*2.);
  float ridges=cos(v*12.);
  float2 o=float2(angle/6.28318+.5,v*.018);
  float strands=pow(noise2(o*float2(983.,25.)),5.);
  float3 spectrum=mix(float3(.13,.48,1.),float3(1.,.43,.116),saturate(sin(angle*2.+.62/r+a.x)*.48+.7*a.y));
  col.rgb=spectrum*(.06+.81*strands+.76*pow(.5+.5*ridges,20.)+.31*pow(.5+.5*sin(angle*8.+v*2.),6.));
  col.rgb+=float3(.8,.87,1.)*strands*.74;
  col.rgb+=mix(float3(.04,.2,.6),float3(1.,.55,.24),a.y)*.24/r;
 }
 if(k==19){
  float g=sin(16.*(p.x+.61*p.y)+a.x+.6*noise2(p*3.4));
  col.a*=smoothstep(-.64,.93,g)*.62;
 }
 if(k==20){
  float z=atan2(p.y,p.x),v=length(p);
  float k1=.8+.088*sin(z*5.+a.x)+.026*sin(26.*z-a.x*3.);
  float k2=.8+.102*sin(z*4.-a.x*.7)+.045*cos(z*11.-a.x);
  float k3=.8+.07*cos(z*9.+a.x*.54)+.04*sin(z*6.+a.x);
  float fall=exp(-abs(v-k1)*78.)+exp(-abs(v-k2)*58.)+exp(-abs(v-k3)*91.);
  col.a*=min(1.,fall+.24*exp(-sq((v-.8)*6.)));
  col.rgb+=float3(.54,.33,.16)*fall;
 }
 return col;
}
kernel void finishFrame(texture2d<float> src [[texture(0)]],texture2d<float,access::read_write> accum [[texture(1)]],texture2d<float,access::write> dest [[texture(2)]],constant int4& info [[buffer(0)]],uint2 xy [[thread_position_in_grid]]){
 constexpr sampler s(filter::linear,mip_filter::linear,address::clamp_to_edge);
 float2 uv=(float2(xy)+.5)/float2(src.get_width(),src.get_height());
 float3 c=src.read(xy).rgb;
 float3 bloom=src.sample(s,uv,level(3)).rgb*.64+src.sample(s,uv,level(5)).rgb*.36;
 c+=max(bloom-.2,0.)*.119*(1.-c);
 if(info.x>0)c+=accum.read(xy).rgb;
 if(info.x<info.y-1)accum.write(float4(c,1),xy);
 else dest.write(float4(c/float(info.y)+(hash(float2(xy)+info.z)-.5)*.008,1.),xy);
}
