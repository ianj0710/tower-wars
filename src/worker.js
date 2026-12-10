import {createRoom,join,command,tick,view} from '../public/engine.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
export default {
 async fetch(request,env){
  const u=new URL(request.url);
  if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
  if(request.method!=='POST')return json({error:'POST required'},405);
  if(request.headers.get('Origin')&&request.headers.get('Origin')!==u.origin)return json({error:'Cross-origin request refused'},403);
  try{
   const raw=await request.text();if(raw.length>16000)return json({error:'Request too large'},413);
   const body=JSON.parse(raw||'{}');
   if(u.pathname==='/api/create'){
    if(env.HOST_KEY && body.hostKey!==env.HOST_KEY)return json({error:'Teacher access key required.'},403);
    delete body.hostKey;
    for(let i=0;i<4;i++){const c=code(),stub=env.ROOMS.get(env.ROOMS.idFromName(c));const res=await stub.fetch('https://room/create',{method:'POST',body:JSON.stringify(body)});if(res.status!==409){const result=await res.json();return json({...result,code:c},res.status);}}
    return json({error:'Could not allocate room. Try again.'},503);
   }
   const m=u.pathname.match(/^\/api\/room\/([A-Z2-9]{6})$/);if(!m)return json({error:'Room not found'},404);
   return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch('https://room/action',{method:'POST',body:JSON.stringify(body)});
  }catch(e){return json({error:e instanceof SyntaxError?'Invalid request':'Server unavailable. Try again.'},400);}
 }
};
export class Room{
 constructor(ctx,env){this.ctx=ctx;this.room=null;}
 async fetch(req){
  return this.ctx.blockConcurrencyWhile(async()=>{
   const storage=this.ctx.storage;
   if(!this.room)this.room=await storage.get('room')||null;
   const now=Date.now(),a=await req.json();
   if(new URL(req.url).pathname==='/create'){
    if(this.room)return json({error:'Room exists'},409);
    this.room=createRoom(a,now);await storage.put('room',this.room);await storage.setAlarm(now+6*3600000);
    return json({token:this.room.host,state:view(this.room,this.room.host,now)});
   }
   const r=this.room;if(!r)return json({error:'Room not found or expired.'},404);
   let changed=false;
   try{
    if(a.type==='join'){
     const p=join(r,a.name,now);await storage.put('room',r);return json({token:p.token,state:view(r,p.token,now)});
    }
    // Authenticate before ticking or making any change.
    if(![r.host,r.spectator,...r.players.map(p=>p.token)].includes(a.token))return json({error:'Invalid room access.'},403);
    if(a.type==='state'){if(now-r.lastTick>=1800)changed=tick(r,now);}
    else{
     if(a.type==='build'&&!['mill','quarry','mine','wall','tower','barracks','workshop','wizard'].includes(a.key))throw Error('Unknown building.');
     if(a.type==='attack'&&!['archer','knight','catapult','cannon','dragon'].includes(a.key))throw Error('Unknown attack.');
     changed=true;command(r,a.token,a,now);
    }
    if(changed)await storage.put('room',r);
    return json({state:view(r,a.token,now)});
   }catch(e){if(changed)await storage.put('room',r);return json({error:e.message||'Action refused'},400);}
  });
 }
 async alarm(){this.room=null;await this.ctx.storage.deleteAll();}
}
