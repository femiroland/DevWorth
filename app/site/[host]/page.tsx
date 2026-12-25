import {ogMeta} from "@/lib/og";
import {analyzeSite,SiteError,CAP_VALUE} from "@/lib/website";import Counter from "@/components/Counter";import {usd} from "@/lib/score";
export const revalidate=3600;
type P={params:Promise<{host:string}>};
export async function generateMetadata({params}:P){
 const host=decodeURIComponent((await params).host),title=`${host} on DevWorth`;let img=`/api/card?t=${encodeURIComponent(host)}`,desc=`Estimated value of ${host} from public signals.`;
 try{const a=await analyzeSite(host);img=`/api/card?t=${encodeURIComponent(a.host)}&v=${encodeURIComponent(usd(a.value))}`;desc=`${a.host} is estimated at ${usd(a.value)} from public signals. Illustrative estimate.`}catch{}
 return ogMeta(title,desc,img)}
export default async function Page({params}:P){
 const {host}=await params;
 try{const a=await analyzeSite(decodeURIComponent(host));
 return(<article className="pt-6">
  <p className="text-sm text-white/50">Website estimate</p><h1 className="text-2xl font-semibold">{a.host}</h1>
  <p className="metal mt-8 bg-clip-text text-6xl font-semibold tracking-tight text-transparent sm:text-8xl [-webkit-background-clip:text]"><Counter to={a.value}/></p>
  <p className="mt-2 text-sm text-white/45">Illustrative estimate from observable public signals (score {a.score}/100). Not a verified market or sale price.</p>
  <h2 className="mt-12 text-xl font-medium">Observed signals</h2>
  <ul className="mt-4 divide-y divide-white/10 rounded-xl border border-white/10 bg-graphite">
   {a.signals.map(s=><li key={s.key} className="flex justify-between gap-4 p-4"><span>{s.label}</span><span className={s.found?"text-white":"text-white/40"}>{s.found?`Found · +${s.points}`:`Not found · 0/${s.points}`}</span></li>)}</ul>
  <h2 className="mt-12 text-xl font-medium">Not observable</h2>
  <p className="mt-2 text-white/60">Revenue, traffic, users, customers, and domain history are private or need paid data. DevWorth doesn’t estimate them and doesn’t fill them in.</p>
  {a.repos.length>0&&<><h2 className="mt-12 text-xl font-medium">Linked repositories</h2>
   <p className="mt-2 text-white/60">{a.repos.join(", ")}. If one of these is already in a GitHub profile total, don’t add this website estimate to it. That would count the same project twice.</p></>}
  <p className="mt-12 text-sm text-white/55">Formula: {usd(CAP_VALUE)} × (score/100)², rounded to 2 significant figures above $10,000. Weights are in the README.</p>
 </article>)}
 catch(e){const m=e instanceof SiteError?e.message:"Something went wrong. Try again.";
  return(<div role="alert" className="mt-16 rounded-xl border border-white/10 bg-graphite p-6"><h1 className="text-xl font-medium">Couldn’t analyze that website</h1><p className="mt-2 text-white/60">{m}</p><a href="/" className="mt-4 inline-block underline">Try another search</a></div>)}}
