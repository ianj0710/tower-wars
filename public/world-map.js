// Stable shared map coordinates; never derived from leaderboard rank or viewer.
export function worldLayout(players){
 const sorted=[...players].sort((a,b)=>a.id.localeCompare(b.id)),n=sorted.length;
 const cols=n<=2?2:n<=4?2:n<=8?4:n<=18?6:8;
 const rows=Math.max(1,Math.ceil(n/cols)),width=Math.max(440,cols*143),height=Math.max(340,rows*135+40);
 const positions=sorted.map((p,i)=>{
  const c=i%cols,r=Math.floor(i/cols),left=c<cols/2;
  const x=cols===2?(left?26:74):(left?10+36*(c+.5)/(cols/2):54+36*(c-cols/2+.5)/(cols/2));
  const jx=((i*7)%5-2)*.75,jy=((i*11)%5-2)*1.3;
  return {id:p.id,x:n===1?50:x+jx,y:((r+.5)/rows)*100+jy,player:p};
 });
 return {positions,cols,rows,width,height};
}
export function attackArc(from,to,progress=0){
 const x=from.x,y=from.y-5,X=to.x,Y=to.y-5;
 const bend=Math.min(24,Math.max(9,Math.hypot(X-x,Y-y)*.26)),cx=(x+X)/2,cy=(y+Y)/2-bend;
 const t=Math.max(0,Math.min(1,progress)),u=1-t;
 return {x:u*u*x+2*u*t*cx+t*t*X,y:u*u*y+2*u*t*cy+t*t*Y,cx,cy,X,Y};
}
export function mapScenery(layout){
 const {positions,rows}=layout;
 // A continuous landscape with a central river; villages are deliberately on either bank.
 let trees='',hills='',roads='',flowers='';
 for(let i=0;i<36;i++){
  const x=(i*173+21)%1000,y=(i*127+19)%650;
  if(Math.abs(x-500)<65||positions.some(p=>Math.abs(p.x*10-x)<65&&Math.abs(p.y*6.5-y)<62))continue;
  const scale=.65+(i%4)*.12;
  trees+='<g transform="translate('+x+' '+y+') scale('+scale+')"><ellipse cy="7" rx="13" ry="5" fill="#3b654a" opacity=".3"/><path d="M-2-7h4v15h-4z" fill="#80613d"/><path d="M0-35-13-10h7l-12 13h36L6-10h7Z" fill="'+['#3e7850','#4f8957','#63975e'][i%3]+'" stroke="#376b46" stroke-width="1.2"/></g>';
 }
 for(let i=0;i<13;i++){
  const x=(i*181+35)%1000,y=(i*121+53)%650;
  if(Math.abs(x-500)<75||positions.some(p=>Math.abs(p.x*10-x)<80&&Math.abs(p.y*6.5-y)<75))continue;
  hills+='<ellipse cx="'+x+'" cy="'+y+'" rx="49" ry="24" fill="#759c60" opacity=".32"/><path d="M'+(x-38)+' '+(y+4)+'q38-38 76 0" fill="none" stroke="#d0dda4" opacity=".4" stroke-width="3"/>';
 }
 for(const p of positions){
  const x=p.x*10,y=p.y*6.5;
  roads+='<path d="M'+x+' '+y+' Q'+((x+500)/2)+' '+(y+18)+' '+(p.x<50?465:535)+' '+y+'" fill="none" stroke="#d1bc89" stroke-width="7" stroke-linecap="round" opacity=".75"/>';
 }
 for(let i=0;i<50;i++){const x=(i*193+31)%1000,y=(i*107+17)%650;if(Math.abs(x-500)>55)flowers+='<path d="M'+x+' '+y+'l3-4 3 4" fill="none" stroke="#6b965c" opacity=".35"/>';}
 const bridges=Array.from({length:Math.min(4,rows)},(_,i)=>{const y=(i+.5)*650/Math.min(4,rows);return '<g transform="translate(500 '+y+')"><path d="M-39-6H39V6H-39Z" fill="#aa8457" stroke="#6d563c" stroke-width="2"/><path d="M-32-6v12m10-12v12m10-12v12m10-12v12m10-12v12m10-12v12m10-12v12" stroke="#74583e" opacity=".7"/></g>';}).join('');
 return '<svg class="map-landscape" viewBox="0 0 1000 650" preserveAspectRatio="none" aria-hidden="true"><rect width="1000" height="650" fill="#b6cc8e"/><path d="M0 0H1000V96Q860 130 710 64T360 79T0 76Z" fill="#8fb17a"/><path d="M0 548Q220 490 420 575T1000 544V650H0Z" fill="#91b176"/>'+hills+flowers+roads+'<path d="M500-20Q458 90 506 180T496 340T507 500T500 680" fill="none" stroke="#7b9e86" stroke-width="55"/><path d="M500-20Q458 90 506 180T496 340T507 500T500 680" fill="none" stroke="#75b6c5" stroke-width="39"/><path class="river-ripple" d="M500-20Q458 90 506 180T496 340T507 500T500 680" fill="none" stroke="#c1e5da" stroke-width="3" stroke-dasharray="11 17" opacity=".7"/>'+bridges+trees+'</svg>';
}
