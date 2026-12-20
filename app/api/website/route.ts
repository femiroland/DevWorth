import {NextRequest,NextResponse} from "next/server";
import {analyzeSite,SiteError} from "@/lib/website";import {limited} from "@/lib/ratelimit";
export async function GET(req:NextRequest){
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]??"anon";
 if(limited("w:"+ip,10))return NextResponse.json({error:"Too many requests. Wait a minute."},{status:429});
 try{return NextResponse.json(await analyzeSite(req.nextUrl.searchParams.get("url")??""),{headers:{"Cache-Control":"s-maxage=3600"}})}
 catch(e){const s=e instanceof SiteError?e.status:500;return NextResponse.json({error:e instanceof SiteError?e.message:"Something went wrong."},{status:s})}}
