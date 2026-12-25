import {ogMeta} from "@/lib/og";
import {getRepo,GhError} from "@/lib/github";import {repoBreakdown,usd,r2} from "@/lib/score";import Counter from "@/components/Counter";import Method from "@/components/Method";import ShareBar from "@/components/ShareBar";
type P={params:Promise<{owner:string;repo:string}>};
export async function generateMetadata({params}:P){
 const {owner,repo}=await params,title=`${owner}/${repo} on DevWorth`;let img=`/api/card?t=${encodeURIComponent(owner+"/"+repo)}`,desc=`Estimated value of ${owner}/${repo}.`;
 try{const {repo:r,contributors}=await getRepo(`${owner}/${repo}`),b=repoBreakdown({stars:r.stargazers_count,forks:r.forks_count,contrib:contributors,pushed:r.pushed_at});
  img=`/api/card?t=${encodeURIComponent(r.full_name)}&v=${encodeURIComponent(usd(b.value))}&st=${r.stargazers_count}&c=${contributors}&f=${r.forks_count}`;desc=`${r.full_name} is estimated at ${usd(b.value)}. Illustrative estimate.`}catch{}
 return ogMeta(title,desc,img)}
export default async function Page({params}:P){
 const {owner,repo}=await params;
 try{const {repo:r,contributors}=await getRepo(`${owner}/${repo}`);
  const b=repoBreakdown({stars:r.stargazers_count,forks:r.forks_count,contrib:contributors,pushed:r.pushed_at});
  const rows:[string,number][]=[["Stars",b.stars],["Forks",b.forks],["Contributors",b.contrib],["Base",b.base]];
  return(<article className="pt-6">
   <p className="text-sm text-white/50">Repository estimate</p><h1 className="text-2xl font-semibold"><a href={r.html_url} className="hover:underline">{r.full_name}</a></h1>
   {r.description&&<p className="mt-2 max-w-2xl text-white/60">{r.description}</p>}
   <p className="metal mt-8 bg-clip-text text-6xl font-semibold tracking-tight text-transparent sm:text-8xl [-webkit-background-clip:text]"><Counter to={r2(b.value)}/></p>
   <p className="mt-2 text-sm text-white/45">Illustrative estimate, not a verified market or sale price.{b.capped&&" Capped at the engine ceiling."}</p>
   <ShareBar title={`${r.full_name} on DevWorth`} card={`/api/card?t=${encodeURIComponent(r.full_name)}&v=${encodeURIComponent(usd(b.value))}&s=${encodeURIComponent("Estimated repository value")}`}/>
   <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-4">
    {[["Stars",r.stargazers_count.toLocaleString()],["Forks",r.forks_count.toLocaleString()],["Contributors",contributors.toLocaleString()],["Language",r.language??"None"],["Last push",r.pushed_at.slice(0,10)],["Recency ×",b.mult],["Guard ×",b.guard],["Archived",r.archived?"Yes":"No"]].map(([k,v])=>
     <div key={k as string} className="bg-graphite/90 p-4 backdrop-blur"><dt className="text-sm text-white/50">{k}</dt><dd className="font-mono text-xl">{v}</dd></div>)}</dl>
   <h2 className="mt-12 text-xl font-medium">Score breakdown</h2>
   <ul className="mt-4 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[.03] backdrop-blur">
    {rows.map(([k,v])=><li key={k} className="flex justify-between p-4"><span>{k}</span><span className="font-mono">{usd(v)}</span></li>)}
    <li className="flex justify-between p-4"><span>× recency × guard</span><span className="font-mono">×{(b.mult*b.guard).toFixed(2)}</span></li></ul>
   <Method kind="repo"/></article>)}
 catch(e){const m=e instanceof GhError?e.message:"Something went wrong. Try again.";
  return(<div role="alert" className="mt-16 rounded-2xl border border-white/10 bg-graphite p-6"><h1 className="text-xl font-medium">Couldn’t calculate that repository</h1><p className="mt-2 text-white/60">{m}</p><a href="/" className="mt-4 inline-block underline">Try another search</a></div>)}}
