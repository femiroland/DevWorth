import {ImageResponse} from "next/og";
// DevWorth share card: mosaic backdrop + isometric tower. Original art, drawn in code, unique per name and scaled by value.
const W=1200,H=630,N=12,TW=22,TH=11,HZ=20,CX=880,Y0=300;
const hash=(s:string)=>{let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=(h<<13)|(h>>>19)}return h>>>0};
const rng=(a:number)=>()=>{a|=0;a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const iso=(x:number,y:number,z:number)=>`${(CX+(x-y)*TW).toFixed(1)},${(Y0+(x+y)*TH-z*HZ).toFixed(1)}`;
const poly=(pts:[number,number,number][])=>pts.map(p=>iso(...p)).join(" ");
const num=(s:string|null)=>s&&/^\d+$/.test(s)?(+s).toLocaleString("en-US"):null;
export async function GET(req:Request){
 const q=new URL(req.url).searchParams,t=(q.get("t")||"DevWorth").slice(0,70),v=(q.get("v")||"").slice(0,24),dl=q.get("dl");
 const val=Number((v.match(/[\d,.]+/)?.[0]||"0").replace(/,/g,"")),level=Math.min(1,Math.max(.25,Math.log10(val+1)/7.4));
 const kind=t.startsWith("@")?"PROFILE WORTH":t.includes("/")?"REPOSITORY WORTH":/\./.test(t)?"WEBSITE WORTH":"WORTH";
 const [owner,name]=t.includes("/")?t.split("/",2):["",t],r=rng(hash(t));
 const tiles:string[]=[],bg=["#0a0a0b","#0e0f10","#121314","#17181a","#1c1d20","#222427"];
 const gr=rng(hash(t)+7);for(let i=0;i<W/24;i++)for(let j=0;j<=H/24;j++){const g=Math.max(0,1-Math.hypot(i*24-CX,j*24-380)/560);tiles.push(`${i*24},${j*24},${bg[Math.min(5,Math.floor(gr()*3+g*3))]}`)}
 // tower cells, drawn back to front
 const cells:{x:number;y:number;h:number}[]=[];
 for(let x=0;x<N;x++)for(let y=0;y<N;y++){const d=Math.hypot(x-5.5,y-5.5),b=Math.max(0,1-d/6.4);cells.push({x,y,h:Math.round(level*11*Math.pow(b,1.5)*(.55+.45*r()))})}
 cells.sort((a,b)=>a.x+a.y-(b.x+b.y));
 const top=Math.max(...cells.map(c=>c.h));const spike=cells.find(c=>c.h===top)!;spike.h+=2;
 const stat=(k:string,label:string)=>{const n=num(q.get(k));return n?{n,label}:null};
 const stats=[stat("st","star"),stat("c","people"),stat("f","fork")].filter(Boolean) as {n:string;label:string}[];
 const icon=(l:string)=>l==="star"?<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>:l==="people"?<><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.4-3.6 3-5.5 6-5.5s5.600 1.900 6 5.500"/><circle cx="17" cy="9" r="2.4"/></>:<><circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="5" r="2.2"/><circle cx="12" cy="19" r="2.2"/><path d="M6 7.200c0 4 6 4 6 9.600M18 7.200c0 4-6 4-6 9.600"/></>;
 const res=new ImageResponse(<div style={{display:"flex",position:"relative",width:W,height:H,background:"#0a0a0b",color:"#f4f5f6",fontFamily:"sans-serif"}}>
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position:"absolute",left:0,top:0}}>
   {tiles.map(s=>{const [x,y,c]=s.split(",");return <rect key={s+x+y} x={+x} y={+y} width={23} height={23} fill={c}/>})}
   <polygon points={poly([[0,N,0],[N,N,0],[N,N,-.6],[0,N,-.6]])} fill="#6d7178"/>
   <polygon points={poly([[N,N,0],[N,0,0],[N,0,-.6],[N,N,-.6]])} fill="#464a50"/>
   {Array.from({length:N*N},(_,i)=>{const x=i%N,y=Math.floor(i/N);return <polygon key={"p"+i} points={poly([[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]])} fill={(x+y)%2?"#d3d6db":"#c4c8ce"}/>})}
   {cells.filter(c=>c.h>0).flatMap(c=>{const {x,y,h}=c,k=x+"-"+y;return[
    <polygon key={"l"+k} points={poly([[x,y+1,h],[x+1,y+1,h],[x+1,y+1,0],[x,y+1,0]])} fill="#8d939b"/>,
    <polygon key={"r"+k} points={poly([[x+1,y+1,h],[x+1,y,h],[x+1,y,0],[x+1,y+1,0]])} fill="#585d64"/>,
    <polygon key={"t"+k} points={poly([[x,y,h],[x+1,y,h],[x+1,y+1,h],[x,y+1,h]])} fill={h>8?"#ffffff":"#eceef1"}/>]})}
  </svg>
  <div style={{display:"flex",flexDirection:"column",justifyContent:"space-between",position:"absolute",left:72,top:56,bottom:52,width:600}}>
   <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
    <div style={{display:"flex",alignItems:"center"}}><svg width="34" height="34" viewBox="0 0 34 34"><polygon points="17,3 31,10 17,17 3,10" fill="#f2f3f5"/><polygon points="17,11 31,18 17,25 3,18" fill="#9aa0a8"/><polygon points="17,19 31,26 17,33 3,26" fill="#5c6168"/></svg><div style={{display:"flex",marginLeft:12,fontSize:30,fontWeight:700}}>DevWorth</div></div>
    <div style={{display:"flex",fontSize:18,letterSpacing:3,color:"#c9ccd1"}}>{kind}</div></div>
   <div style={{display:"flex",flexDirection:"column"}}>
    {owner&&<div style={{display:"flex",fontSize:24,color:"#c9ccd1",marginBottom:6}}>{owner} /</div>}
    <div style={{display:"flex",fontSize:name.length>20?46:62,fontWeight:700,lineHeight:1.05,maxWidth:560}}>{name}</div>
    {v&&<><div style={{display:"flex",fontSize:18,letterSpacing:3,color:"#ffffff99",marginTop:36}}>WORTH · USD</div>
     <div style={{display:"flex",fontSize:v.length>9?96:120,fontWeight:700,lineHeight:1.05,color:"#ffffff"}}>{v}</div></>}
    {stats.length>0&&<div style={{display:"flex",marginTop:22}}>{stats.map(s=><div key={s.label} style={{display:"flex",alignItems:"center",marginRight:34,fontSize:26,color:"#e4e6ea"}}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#c9ccd1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{marginRight:10}}>{icon(s.label)}</svg>{s.n}</div>)}</div>}</div>
   <div style={{display:"flex",fontSize:18,color:"#ffffff80"}}>Illustrative estimate, not a verified market or sale price · devworth.ai</div></div></div>,{width:W,height:H});
 if(dl)res.headers.set("Content-Disposition",'attachment; filename="devworth-card.png"');
 return res}
