import {ImageResponse} from "next/og";
export async function GET(req:Request){
 const q=new URL(req.url).searchParams,t=(q.get("t")||"DevWorth").slice(0,60),v=(q.get("v")||"").slice(0,24),s=(q.get("s")||"").slice(0,90);
 const res=new ImageResponse(<div style={{display:"flex",flexDirection:"column",justifyContent:"space-between",width:"100%",height:"100%",padding:72,background:"linear-gradient(135deg,#0a0a0b 0%,#1d1e21 100%)",color:"#f4f5f6",fontFamily:"sans-serif"}}>
  <div style={{display:"flex",fontSize:34,color:"#c9ccd1"}}>DevWorth</div>
  <div style={{display:"flex",flexDirection:"column"}}><div style={{display:"flex",fontSize:v?64:80,fontWeight:700}}>{t}</div>{v&&<div style={{display:"flex",fontSize:132,fontWeight:700,color:"#d9dbe0",marginTop:8}}>{v}</div>}<div style={{display:"flex",fontSize:30,color:"#ffffff99",marginTop:8}}>{s}</div></div>
  <div style={{display:"flex",fontSize:24,color:"#ffffff73"}}>Illustrative estimate, not a verified market or sale price · devworth.ai</div></div>,{width:1200,height:630});
 if(q.get("dl"))res.headers.set("Content-Disposition",'attachment; filename="devworth-card.png"');return res}
