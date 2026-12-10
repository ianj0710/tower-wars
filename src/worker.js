import {createRoom,join,command,tick,view} from '../public/engine.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
const INTERVAL=4000, TTL=6*3600000;
export default {
 async fetch(request,env){
  const u=new URL(request.url);
  if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
  if(request.headers.get('Origin')&&request.headers.get('Origin')!==u.origin)return json({error:'Cross-origin request refused'},403);
  try{
   const ws=u.pathname.match(/^\/api\/room\/([A-Z2-9]{6})\/live$/);
   if(ws&&request.headers.get('Upgrade')?.toLowerCase()==='websocket'){
    return env.ROOMS.get(env.ROOMS.idFromName(ws[1])).fetch(new Request('https://room/live',request));
   }
   if(request.method!=='POST')return json({error:'POST required'},405);
   const raw=await request.text();if(raw.length>16000)return json({error:'Request too large'},413);
   const body=JSON.parse(raw||'{}');
   if(u.pathname==='/api/create'){
    if(env.HOST_KEY&&body.hostKey!==env.HOST_KEY)return json({error:'Teacher access key required.'},403);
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
 constructor(ctx,env){this.ctx=ctx;this.room=null;this.loaded=false;this.nextAlarm=0;}
 async load(){if(!this.loaded){this.room=await this.ctx.storage.get('room')||null;this.loaded=true;}return this.room;}
 valid(token){const r=this.room;return typeof token==='string'&&r&&[r.host,r.spectator,...r.players.map(p=>p.token)].includes(token);}
 sockets(){return this.ctx.getWebSockets().filter(s=>s.deserializeAttachment()?.token);}
 async schedule(now,force=false){
  const r=this.room;if(!r)return;
  const expiry=r.created+TTL;
  const at=Math.min(expiry,r.status==='running'?(this.sockets().length?now+INTERVAL:r.end):expiry);
  if(force||!this.nextAlarm||this.nextAlarm<=now||at<this.nextAlarm){await this.ctx.storage.setAlarm(at);this.nextAlarm=at;}
 }
 deliver(ws,now){const token=ws.deserializeAttachment()?.token;if(!this.valid(token))return;try{ws.send(JSON.stringify({type:'state',state:view(this.room,token,now)}));}catch{}}
 broadcast(now){for(const ws of this.sockets())this.deliver(ws,now);}
 async fetch(req){
  return this.ctx.blockConcurrencyWhile(async()=>{
   const storage=this.ctx.storage,r=await this.load(),now=Date.now(),path=new URL(req.url).pathname;
   if(path==='/live'){
    if(!r)return json({error:'Room not found or expired.'},404);
    if(this.ctx.getWebSockets().length>=80)return json({error:'Room connections full'},429);
    const [client,server]=Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);server.serializeAttachment({token:null});
    return new Response(null,{status:101,webSocket:client});
   }
   const a=await req.json();
   if(path==='/create'){
    if(r)return json({error:'Room exists'},409);
    this.room=createRoom(a,now);await storage.put('room',this.room);await this.schedule(now,true);
    return json({token:this.room.host,state:view(this.room,this.room.host,now)});
   }
   if(!r)return json({error:'Room not found or expired.'},404);
   let changed=false;
   try{
    if(a.type==='join'){
     const p=join(r,a.name,now);await storage.put('room',r);this.broadcast(now);
     return json({token:p.token,state:view(r,p.token,now)});
    }
    if(!this.valid(a.token))return json({error:'Invalid room access.'},403);
    const previous=r.status;
    if(a.type==='state'){if(now-r.lastTick>=1800)changed=tick(r,now);}
    else{
     if(a.type==='build'&&!['mill','quarry','mine','wall','tower','barracks','workshop','wizard'].includes(a.key))throw Error('Unknown building.');
     if(a.type==='attack'&&!['archer','knight','catapult','cannon','dragon'].includes(a.key))throw Error('Unknown attack.');
     changed=true;command(r,a.token,a,now);
    }
    if(changed)await storage.put('room',r);
    if(previous!==r.status||['extend','attack'].includes(a.type))this.broadcast(now);
    if(previous!==r.status||a.type==='extend')await this.schedule(now,true);
    return json({state:view(r,a.token,now)});
   }catch(e){if(changed)await storage.put('room',r);return json({error:e.message||'Action refused'},400);}
  });
 }
 async webSocketMessage(ws,message){
  return this.ctx.blockConcurrencyWhile(async()=>{
   const r=await this.load(),now=Date.now();
   if(!r){ws.close(1008,'Room expired');return;}
   if(typeof message!=='string'||message.length>300){ws.close(1008,'Invalid message');return;}
   let a;try{a=JSON.parse(message);}catch{ws.close(1008,'Invalid message');return;}
   if(a.type!=='auth'||!this.valid(a.token)){ws.close(1008,'Invalid access');return;}
   // A single stream per credential, so refreshing a page does not accumulate duplicate streams.
   for(const other of this.sockets())if(other!==ws&&other.deserializeAttachment()?.token===a.token){try{other.close(1000,'Reconnected');}catch{}}
   ws.serializeAttachment({token:a.token});
   if(tick(r,now))await this.ctx.storage.put('room',r);
   this.deliver(ws,now);await this.schedule(now);
  });
 }
 webSocketClose(ws,code,reason){try{ws.close(code===1006?1000:code,reason);}catch{}}
 webSocketError(ws){try{ws.close(1011,'Connection error');}catch{}}
 async alarm(){
  return this.ctx.blockConcurrencyWhile(async()=>{
   this.nextAlarm=0;const r=await this.load(),now=Date.now();if(!r)return;
   if(now>=r.created+TTL){for(const ws of this.ctx.getWebSockets()){try{ws.close(1000,'Room expired');}catch{}}this.room=null;await this.ctx.storage.deleteAll();return;}
   if(tick(r,now))await this.ctx.storage.put('room',r);
   this.broadcast(now);await this.schedule(now,true);
  });
 }
}
