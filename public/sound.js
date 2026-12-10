// Lightweight original synthesis: no sound files, external services or requests.
let enabled=false,ctx=null;
try{enabled=localStorage.getItem('tower-wars-sound')==='on';}catch{}
export const soundEnabled=()=>enabled;
export async function setSound(value){
 enabled=Boolean(value);try{localStorage.setItem('tower-wars-sound',enabled?'on':'off');}catch{}
 if(enabled)await unlockSound();else if(ctx?.state==='running')try{await ctx.suspend();}catch{}
 return enabled;
}
export async function unlockSound(){
 if(!enabled)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!ctx)ctx=new A();if(ctx.state==='suspended')await ctx.resume();}catch{}
}
function tone(freq,start,duration,shape='sine',vol=.055,endFreq=freq){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=shape;o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(Math.max(25,endFreq),start+duration);
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol,start+.018);g.gain.exponentialRampToValueAtTime(.0001,start+duration);
 o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+duration+.02);
}
function notes(freqs,t,step=.11,duration=.18,shape='triangle',vol=.045){freqs.forEach((f,i)=>tone(f,t+i*step,duration,shape,vol));}
let last=0;
export function playSound(kind){
 if(!enabled||!ctx||ctx.state!=='running'||document.hidden)return;
 const t=ctx.currentTime;if(t-last<.075)return;last=t;
 try{
 switch(kind){
 case 'correct':notes([659,880,1175],t,.07,.2);break;
 case 'wrong':tone(220,t,.17,'sine',.04,165);break;
 case 'streak':notes([523,659,784,1047],t,.085,.23);break;
 case 'build':tone(150,t,.13,'triangle',.07,80);tone(220,t+.12,.11,'triangle',.04,110);break;
 case 'upgrade':notes([392,523,659,784,1047],t,.10,.27);break;
 case 'archer':tone(950,t,.22,'triangle',.035,230);break;
 case 'knight':tone(170,t,.24,'triangle',.06,85);tone(285,t+.13,.18,'triangle',.04,160);break;
 case 'catapult':tone(240,t,.32,'triangle',.065,60);break;
 case 'cannon':tone(105,t,.38,'sawtooth',.045,35);break;
 case 'dragon':tone(160,t,.5,'sawtooth',.04,50);tone(95,t,.42,'triangle',.045,40);break;
 case 'hit':tone(105,t,.25,'triangle',.065,35);break;
 case 'shield':notes([523,784,1047],t,.10,.25,'sine');break;
 case 'warning':notes([220,293,220],t,.14,.2,'triangle',.055);break;
 case 'frenzy':notes([330,440,523,660],t,.14,.28);break;
 case 'countdown':tone(523,t,.10,'triangle',.035);break;
 case 'victory':notes([392,523,659,784,659,784,1047],t,.14,.32,'triangle',.055);break;
 case 'finish':notes([392,330,262],t,.18,.3);break;
 }
 }catch{}
}
