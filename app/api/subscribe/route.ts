import {NextRequest,NextResponse} from "next/server";import {limited} from "@/lib/ratelimit";import * as sub from "@/lib/subscribers";
export async function POST(req:NextRequest){
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]??"anon";
 if(limited("s:"+ip,5))return NextResponse.json({error:"Too many requests. Wait a minute."},{status:429});
 const b=await req.json().catch(()=>({}));
 if(b.consent!==true)return NextResponse.json({error:"Tick the box to agree to receive emails."},{status:400});
 const e=typeof b.email==="string"?b.email.trim().toLowerCase():"";
 if(e.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e))return NextResponse.json({error:"Enter a valid email address."},{status:400});
 if(!sub.configured())return NextResponse.json({error:"The email list isn't configured on this deployment."},{status:503});
 const msg={message:"Check your inbox to confirm your subscription."};
 try{if(await sub.status(e)==="active")return NextResponse.json(msg);
  await sub.upsert(e);
  await sub.send(e,"Confirm your DevWorth updates",`<p>Confirm that you want occasional DevWorth product emails.</p><p><a href="${sub.link("verify",e)}">Confirm subscription</a></p><p>If this wasn’t you, ignore this email and nothing will be sent. <a href="${sub.link("unsubscribe",e)}">Unsubscribe</a></p>`);
  return NextResponse.json(msg)}
 catch{return NextResponse.json({error:"Couldn't subscribe right now. Try again later."},{status:502})}}
