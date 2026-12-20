import {NextRequest,NextResponse} from "next/server";import * as sub from "@/lib/subscribers";
export async function GET(req:NextRequest){
 const e=req.nextUrl.searchParams.get("e")??"",t=req.nextUrl.searchParams.get("t")??"";
 const go=(m:string)=>NextResponse.redirect(new URL("/notice?m="+m,req.url));
 if(!sub.configured()||!e||!t||!sub.valid(e,"unsubscribe",t))return go("invalid");
 try{await sub.setStatus(e,"unsubscribed");return go("unsubscribe")}catch{return go("error")}}
