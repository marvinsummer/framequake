const env=process.env,rate=+env.FPS,width=+env.WIDTH,samples=+env.SAMPLES
let end=0
const segments=cfg.shots.map((s,i)=>{let start=end;end+=s.seconds;return {i,start,end,s}})
const frames=env.STILLS?env.STILLS.split(',').map(v=>Number(v)/60):Array.from({length:Math.round(end*rate)},(_,i)=>i/rate)
const send=arr=>{const b=Buffer.from(arr.buffer);let i=0;while(i<b.length)i+=fs.writeSync(1,b,i,b.length-i)}
send(new Int32Array([width,width*9/16,frames.length,samples]))
for(const time of frames){
 const {i,s,start}=segments.find(z=>time<z.end-1e-8)||segments.at(-1)
 for(let j=0;j<samples;j++){
  tick=time*60;f=tick+((j+.5)/samples-.5)*27/rate
  stack=[];rows=[];alpha=1
  scene(i,s,clip((f/60-start)/s.seconds))
  if(!rows.length||rows.length%36||!rows.every(Number.isFinite))throw Error('Invalid data: '+f)
  send(new Int32Array([rows.length/36]));send(new Float32Array(rows))
 }
}
