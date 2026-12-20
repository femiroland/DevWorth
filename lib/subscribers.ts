import {createHmac,timingSafeEqual} from "node:crypto";
// Stores only: email, consent_at, status. Verify/unsubscribe links are stateless HMACs, so no token columns.
const U=process.env.SUPABASE_URL,K=process.env.SUPABASE_SERVICE_KEY;
export const configured=()=>!!(U&&K&&process.env.EMAIL_TOKEN_SECRET&&process.env.RESEND_API_KEY&&process.env.EMAIL_FROM);
const H=()=>({apikey:K!,Authorization:`Bearer ${K}`,"Content-Type":"application/json"});
export const token=(e:string,p:string)=>createHmac("sha256",process.env.EMAIL_TOKEN_SECRET!).update(p+":"+e).digest("hex");
export const valid=(e:string,p:string,t:string)=>{const a=Buffer.from(token(e,p)),b=Buffer.from(t);return a.length===b.length&&timingSafeEqual(a,b)};
export const site=()=>process.env.NEXT_PUBLIC_SITE_URL??"http://localhost:3000";
export const link=(path:"verify"|"unsubscribe",e:string)=>`${site()}/api/${path}?e=${encodeURIComponent(e)}&t=${token(e,path)}`;
export async function status(e:string):Promise<string|null>{const r=await fetch(`${U}/rest/v1/subscribers?email=eq.${encodeURIComponent(e)}&select=status`,{headers:H(),cache:"no-store"});if(!r.ok)throw new Error("db");return (await r.json())[0]?.status??null}
export async function upsert(email:string){const r=await fetch(`${U}/rest/v1/subscribers?on_conflict=email`,{method:"POST",headers:{...H(),Prefer:"resolution=merge-duplicates"},body:JSON.stringify({email,consent_at:new Date().toISOString(),status:"pending"})});if(!r.ok)throw new Error("db")}
export async function setStatus(e:string,s:"active"|"unsubscribed"){const r=await fetch(`${U}/rest/v1/subscribers?email=eq.${encodeURIComponent(e)}`,{method:"PATCH",headers:H(),body:JSON.stringify({status:s})});if(!r.ok)throw new Error("db")}
export async function send(to:string,subject:string,html:string){const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.EMAIL_FROM,to,subject,html})});if(!r.ok)throw new Error("mail")}
