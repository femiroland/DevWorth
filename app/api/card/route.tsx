import {ImageResponse} from "next/og";
import {getProfile,getRepo} from "@/lib/github";
import {analyzeSite} from "@/lib/website";
import {profileScore,repoBreakdown,r2,usd} from "@/lib/score";
// DevWorth share card: mosaic backdrop + isometric tower, in bronze, silver or gold.
// Figures are looked up here, so editing the link can't change the value or tier.
const W=1200,H=630,N=12,TW=22,TH=11,HZ=20,CX=910,Y0=330;
const hash=(s:string)=>{let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=(h<<13)|(h>>>19)}return h>>>0};
const rng=(a:number)=>()=>{a|=0;a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const iso=(x:number,y:number,z:number)=>`${(CX+(x-y)*TW).toFixed(1)},${(Y0+(x+y)*TH-z*HZ).toFixed(1)}`;
const poly=(pts:[number,number,number][])=>pts.map(p=>iso(...p)).join(" ");
const cut=(s:string,n:number)=>s.length>n?s.slice(0,n-1)+"…":s;
const n$=(n:number)=>n.toLocaleString("en-US");
const TIERS={
 bronze:{label:"BRONZE TIER",hi:"#f3c7a0",mid:"#b0703f",lo:"#6a3d24",base:"#140f0c",bg:["#140f0c","#18120e","#1d1510","#231912","#2a1d15","#33231a"]},
 silver:{label:"SILVER TIER",hi:"#f7f9fc",mid:"#9aa6b5",lo:"#525c6b",base:"#0d0f13",bg:["#0d0f13","#111419","#161a20","#1b2028","#222831","#29303b"]},
 gold:{label:"GOLD TIER",hi:"#ffeaa0",mid:"#d4a72c",lo:"#7d5a12",base:"#050403",bg:["#050403","#0a0805","#100c06","#171108","#20170a","#2b1f0c"]}};
type Card={kind:string;handle:string;name:string;value:number;avatar?:string;stats:[string,string][];line:string};
async function load(t:string):Promise<Card|null>{
 if(/^@[a-z\d-]+$/i.test(t)){
  const p=await getProfile(t.slice(1)),s=profileScore(p.repos,p.user.followers);
  const langs:Record<string,number>={};s.ranked.forEach(x=>{const l=x.repo.language;if(l)langs[l]=(langs[l]||0)+1});
  const lang=Object.entries(langs).sort((a,b)=>b[1]-a[1])[0]?.[0],top=s.ranked[0]?.repo.name;
  return{kind:"PROFILE WORTH",handle:"@"+p.user.login,name:p.user.name||p.user.login,value:s.total,avatar:p.user.avatar_url,
   stats:[["Stars",n$(s.stars)],["Followers",n$(p.user.followers)],["Forks",n$(s.forks)],[p.truncated?"Repos (recent)":"Repos",n$(s.ranked.length)]],
   line:[top&&"Top project: "+cut(top,28),lang&&"Mostly "+lang].filter(Boolean).join("  ·  ")}}
 if(/^[a-z\d-]+\/[\w.-]+$/i.test(t)){
  const {repo:r,contributors}=await getRepo(t),b=repoBreakdown({stars:r.stargazers_count,forks:r.forks_count,contrib:contributors,pushed:r.pushed_at});
  return{kind:"REPOSITORY WORTH",handle:r.owner.login+" /",name:r.name,value:b.value,avatar:r.owner.avatar_url,
   stats:[["Stars",n$(r.stargazers_count)],["Forks",n$(r.forks_count)],["Contributors",n$(contributors)],["Language",cut(r.language||"None",11)]],
   line:cut(r.description||"",60)}}
 if(/^[a-z\d.-]+\.[a-z]{2,}$/i.test(t)){
  const a=await analyzeSite(t);
  return{kind:"WEBSITE WORTH",handle:"Website",name:a.host,value:a.value,
   stats:[["Score",a.score+"/100"],["Signals",a.signals.filter(x=>x.found).length+"/"+a.signals.length],["Repos linked",String(a.repos.length)],["Response",a.ms+" ms"]],
   line:"Estimated from public website signals"}}
 return null}
export async function GET(req:Request){
 const url=new URL(req.url),t=(url.searchParams.get("t")||"DevWorth").slice(0,70),dl=url.searchParams.get("dl");
 let d:Card|null=null,failed=false;
 try{d=await load(t)}catch{failed=true}
 if(failed&&dl)return new Response("Couldn't build your card right now. Please try again shortly.",{status:503});
 const value=d?r2(d.value):0,T=TIERS[value>=5e5?"gold":value>=1e5?"silver":"bronze"],c=d?T:TIERS.silver;
 const K=dl?2:1,p=(n:number)=>n*K,v=d?usd(d.value):"";
 const level=Math.min(1,Math.max(.25,Math.log10(value+1)/7.4)),r=rng(hash(t)),gr=rng(hash(t)+7);
 const tiles:{x:number;y:number;f:string}[]=[];
 for(let i=0;i<W/24;i++)for(let j=0;j<H/24;j++){const g=Math.max(0,1-Math.hypot(i*24-CX,j*24-390)/560);tiles.push({x:i*24,y:j*24,f:c.bg[Math.min(5,Math.floor(gr()*3+g*3))]})}
 const cells:{x:number;y:number;h:number}[]=[];
 for(let x=0;x<N;x++)for(let y=0;y<N;y++){const b=Math.max(0,1-Math.hypot(x-5.5,y-5.5)/6.4);cells.push({x,y,h:Math.round(level*11*Math.pow(b,1.5)*(.55+.45*r()))})}
 cells.sort((a,b)=>a.x+a.y-(b.x+b.y));
 const top=Math.max(...cells.map(q=>q.h));cells.find(q=>q.h===top)!.h+=2;
 return new ImageResponse(<div style={{display:"flex",position:"relative",width:p(W),height:p(H),background:c.base,color:"#f4f5f6",fontFamily:"sans-serif"}}>
  <svg width={p(W)} height={p(H)} viewBox={`0 0 ${W} ${H}`} style={{position:"absolute",left:0,top:0}}>
   <defs><linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c.hi}/><stop offset=".3" stopColor={c.mid}/><stop offset=".5" stopColor={c.lo}/><stop offset=".7" stopColor={c.hi}/><stop offset="1" stopColor={c.mid}/></linearGradient></defs>
   {tiles.map(q=><rect key={q.x+"-"+q.y} x={q.x} y={q.y} width={23} height={23} fill={q.f}/>)}
   <polygon points={poly([[0,N,0],[N,N,0],[N,N,-.6],[0,N,-.6]])} fill={c.mid}/>
   <polygon points={poly([[N,N,0],[N,0,0],[N,0,-.6],[N,N,-.6]])} fill={c.lo}/>
   {Array.from({length:N*N},(_,i)=>{const x=i%N,y=Math.floor(i/N);return <polygon key={"p"+i} points={poly([[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]])} fill={(x+y)%2?c.mid:c.lo}/>})}
   {cells.filter(q=>q.h>0).flatMap(({x,y,h})=>[
    <polygon key={`l${x}-${y}`} points={poly([[x,y+1,h],[x+1,y+1,h],[x+1,y+1,0],[x,y+1,0]])} fill={c.mid}/>,
    <polygon key={`r${x}-${y}`} points={poly([[x+1,y+1,h],[x+1,y,h],[x+1,y,0],[x+1,y+1,0]])} fill={c.lo}/>,
    <polygon key={`t${x}-${y}`} points={poly([[x,y,h],[x+1,y,h],[x+1,y+1,h],[x,y+1,h]])} fill={c.hi} stroke={c.mid}/>])}
   <rect x={6} y={6} width={W-12} height={H-12} rx={18} fill="none" stroke="url(#foil)" strokeWidth={12}/>
  </svg>
  {d&&<div style={{display:"flex",position:"absolute",right:p(52),top:p(46),padding:`${p(10)}px ${p(22)}px`,border:`${p(2)}px solid ${c.mid}`,borderRadius:p(40),background:c.base,color:c.hi,fontSize:p(20),letterSpacing:p(3)}}>{c.label}</div>}
  <div style={{display:"flex",flexDirection:"column",justifyContent:"space-between",position:"absolute",left:p(60),top:p(46),bottom:p(40),width:p(660)}}>
   <div style={{display:"flex",alignItems:"center"}}><div style={{display:"flex",fontSize:p(32),fontWeight:700}}>DevWorth</div><div style={{display:"flex",marginLeft:p(18),fontSize:p(17),letterSpacing:p(3),color:c.hi}}>{d?d.kind:""}</div></div>
   {d?<div style={{display:"flex",flexDirection:"column"}}>
    <div style={{display:"flex",alignItems:"center"}}>
     {d.avatar&&<img src={d.avatar+"&s=256"} width={p(92)} height={p(92)} style={{borderRadius:p(46),border:`${p(3)}px solid ${c.mid}`,marginRight:p(20)}}/>}
     <div style={{display:"flex",flexDirection:"column"}}><div style={{display:"flex",fontSize:p(d.name.length>20?34:46),fontWeight:700}}>{cut(d.name,28)}</div><div style={{display:"flex",fontSize:p(24),color:"#ffffffaa"}}>{d.handle}</div></div></div>
    <div style={{display:"flex",marginTop:p(24),fontSize:p(17),letterSpacing:p(3),color:"#ffffff99"}}>ESTIMATED WORTH · USD</div>
    <div style={{display:"flex",fontSize:p(v.length>9?100:124),fontWeight:700,lineHeight:1.1,color:c.hi}}>{v}</div>
    <div style={{display:"flex",marginTop:p(14)}}>{d.stats.map(([k,x])=><div key={k} style={{display:"flex",flexDirection:"column",width:p(158),paddingLeft:p(14),borderLeft:`${p(3)}px solid ${c.mid}`,marginRight:p(8)}}><div style={{display:"flex",fontSize:p(30),fontWeight:700}}>{x}</div><div style={{display:"flex",fontSize:p(16),color:"#ffffff99"}}>{k}</div></div>)}</div>
    <div style={{display:"flex",marginTop:p(18),fontSize:p(20),color:"#ffffffcc"}}>{d.line}</div></div>
   :<div style={{display:"flex",flexDirection:"column"}}><div style={{display:"flex",fontSize:p(62),fontWeight:700,lineHeight:1.1}}>{failed?"Card unavailable right now":"Know your worth. Show your work."}</div></div>}
   <div style={{display:"flex",fontSize:p(17),color:"#ffffff88"}}>{`Illustrative estimate, not a verified market or sale price · ${url.host}`}</div></div></div>,
 {width:p(W),height:p(H),headers:{"Cache-Control":failed?"no-store":"public, max-age=0, s-maxage=3600",...(dl?{"Content-Disposition":`attachment; filename="devworth-${d?T.label.split(" ")[0].toLowerCase():"card"}.png"`}:{})}})}
