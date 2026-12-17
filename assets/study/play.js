const env=process.env,rate=+(env.FPS||30),width=+(env.WIDTH||640),samples=+(env.SAMPLES||1)
const frames=env.STILLS?env.STILLS.split(',').map(Number):Array.from({length:Math.round(32.2*rate)},(_,i)=>i*60/rate+(i*60/rate>=550?126:0))
const send=arr=>{const b=Buffer.from(arr.buffer);let i=0;while(i<b.length)i+=fs.writeSync(1,b,i,b.length-i)}
send(new Int32Array([width,width*9/16,frames.length,samples]))
for(let time of frames)for(let j=0;j<samples;j++){
 tick=time;f=time+((j+.5)/samples-.5)*(time>=1882&&time<=1956?.53:.91)
 stack=[];rows=[];alpha=1
 if(time<116)intro();else if(time<229)pods();else if(time<323)ask();else if(time<451)market();else if(time<563)pay();else second(time)
 if(rows.length%36||!rows.every(Number.isFinite))throw Error('Bad data: '+f)
 send(new Int32Array([rows.length/36]));send(new Float32Array(rows))
}
