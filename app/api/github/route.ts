import {NextRequest,NextResponse} from "next/server";
import {getProfile,GhError} from "@/lib/github";
import {profileScore} from "@/lib/score";
const hits=new Map<string,{n:number;t:number}>();
function limited(ip:string){const now=Date.now(),h=hits.get(ip);if(!h||now-h.t>6e4){hits.set(ip,{n:1,t:now});return false}return ++h.n>30}
export async function GET(req:NextRequest){
 // In-memory limiter: per-instance only. Use Upstash/Vercel KV in production (see README).
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]??"anon";
 if(limited(ip))return NextResponse.json({error:"Too many requests. Wait a minute."},{status:429});
 try{const p=await getProfile(req.nextUrl.searchParams.get("user")??"");
  return NextResponse.json({user:p.user,score:profileScore(p.repos,p.user.followers),truncated:p.truncated})}
 catch(e){const s=e instanceof GhError?e.status:500;return NextResponse.json({error:e instanceof GhError?e.message:"Something went wrong."},{status:s})}}
