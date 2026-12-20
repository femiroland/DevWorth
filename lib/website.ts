import dns from "node:dns/promises";import net from "node:net";
export class SiteError extends Error{constructor(public status:number,m:string){super(m)}}
export function isPrivateIp(ip:string):boolean{
 if(net.isIPv4(ip)){const [a,b]=ip.split(".").map(Number);
  return a===0||a===10||a===127||a>=224||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&b===168)||(a===100&&b>=64&&b<=127)}
 const x=ip.toLowerCase();return x==="::1"||x==="::"||/^f[cd]/.test(x)||x.startsWith("fe80")||x.startsWith("::ffff:")}
export function normalizeHost(raw:string):string{
 let h:string;try{h=new URL(/^https?:\/\//i.test(raw)?raw:"https://"+raw).hostname.toLowerCase()}catch{throw new SiteError(400,"That isn't a valid website address.")}
 if(!h.includes(".")||h.length>253||/[^a-z0-9.-]/.test(h))throw new SiteError(400,"Enter a public domain such as example.com.");return h}
async function assertPublic(host:string){
 if(net.isIP(host)){if(isPrivateIp(host))throw new SiteError(400,"Private and internal addresses aren't allowed.");return}
 let addrs;try{addrs=await dns.lookup(host,{all:true})}catch{throw new SiteError(404,"That domain didn't resolve.")}
 if(!addrs.length||addrs.some(a=>isPrivateIp(a.address)))throw new SiteError(400,"Private and internal addresses aren't allowed.")}
async function safeFetch(url:string,max=300_000){
 let u=new URL(url);
 for(let hop=0;hop<=3;hop++){
  if(u.protocol!=="https:"&&u.protocol!=="http:")throw new SiteError(400,"Only http and https are supported.");
  if(u.port&&!["80","443"].includes(u.port))throw new SiteError(400,"Only standard ports are allowed.");
  await assertPublic(u.hostname);
  const t0=Date.now(),res=await fetch(u,{redirect:"manual",signal:AbortSignal.timeout(6000),headers:{"User-Agent":"DevWorthBot/1.0 (+https://devworth.ai)"}});
  if(res.status>=300&&res.status<400&&res.headers.get("location")){u=new URL(res.headers.get("location")!,u);continue}
  let body="";if(res.body){const r=res.body.getReader(),d=new TextDecoder();let n=0;
   while(n<max){const {done,value}=await r.read();if(done)break;n+=value.length;body+=d.decode(value,{stream:true})}r.cancel().catch(()=>{})}
  return{status:res.status,ms:Date.now()-t0,body,url:u.toString()}}
 throw new SiteError(502,"Too many redirects.")}
export type Signal={key:string;label:string;points:number;found:boolean;detail?:string};
export const SIGNALS=[["https","Served over HTTPS",15],["title","Page title",10],["desc","Meta description",10],["og","Social preview image",10],["viewport","Mobile viewport tag",5],["sitemap","sitemap.xml",15],["robots","robots.txt",5],["docs","Link to documentation",10],["repo","Link to a GitHub repository",15],["speed","Responds in under 1.5s",5]] as const;
export const CAP_VALUE=40_000;
export async function analyzeSite(raw:string){
 const host=normalizeHost(raw);let https=true,page;
 try{page=await safeFetch("https://"+host)}catch(e){if(e instanceof SiteError&&e.status===400)throw e;
  try{page=await safeFetch("http://"+host);https=false}catch(e2){if(e2 instanceof SiteError)throw e2;throw new SiteError(502,"Couldn't reach that website.")}}
 const html=page.body,has=(re:RegExp)=>re.test(html);
 const repos=[...new Set([...html.matchAll(/github\.com\/([\w.-]+\/[\w.-]+)/gi)].map(m=>m[1].replace(/\.git$/,"").toLowerCase()))].filter(r=>!/^(sponsors|orgs|topics|features|marketplace)\//.test(r)).slice(0,5);
 const [sm,rb]=await Promise.all([safeFetch(`${https?"https":"http"}://${host}/sitemap.xml`,20000).catch(()=>null),safeFetch(`${https?"https":"http"}://${host}/robots.txt`,20000).catch(()=>null)]);
 const found:Record<string,boolean>={https,title:has(/<title[^>]*>\s*\S/i),desc:has(/<meta[^>]+name=["']description["'][^>]+content=["'][^"']+/i),og:has(/property=["']og:image["']/i),viewport:has(/name=["']viewport["']/i),
  sitemap:!!sm&&sm.status===200&&/<(urlset|sitemapindex)/i.test(sm.body),robots:!!rb&&rb.status===200&&/user-agent/i.test(rb.body),docs:has(/href=["'][^"']*(docs|documentation)/i),repo:repos.length>0,speed:page.ms<1500};
 const signals:Signal[]=SIGNALS.map(([key,label,points])=>({key,label,points,found:found[key]}));
 const score=signals.reduce((s,x)=>s+(x.found?x.points:0),0);
 const raw$=CAP_VALUE*(score/100)**2,value=raw$<1e4?Math.round(raw$):+raw$.toPrecision(2);
 return{host,score,value,signals,repos,ms:page.ms,status:page.status}}
