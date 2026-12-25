import {ogMeta} from "@/lib/og";
import {getProfile,GhError} from "@/lib/github";import {profileScore,usd,r2} from "@/lib/score";import Method from "@/components/Method";import ShareBar from "@/components/ShareBar";import Counter from "@/components/Counter";import type {Metadata} from "next";
type P={params:Promise<{user:string}>};
export async function generateMetadata({params}:P):Promise<Metadata>{
 const {user}=await params,title=`${user} on DevWorth`;let img=`/api/card?t=${encodeURIComponent("@"+user)}`,desc=`Estimated GitHub profile value for ${user}.`;
 try{const p=await getProfile(user),s=profileScore(p.repos,p.user.followers);
  img=`/api/card?t=${encodeURIComponent("@"+p.user.login)}&v=${encodeURIComponent(usd(s.total))}&st=${s.stars}&c=${p.user.followers}&f=${s.forks}`;desc=`${p.user.login}’s GitHub profile is estimated at ${usd(s.total)}. Illustrative estimate.`}catch{}
 return ogMeta(title,desc,img)}
export default async function Page({params}:P){
 const {user}=await params;
 try{const p=await getProfile(user);const s=profileScore(p.repos,p.user.followers);
 return(<article className="pt-6">
  <div className="flex items-center gap-4"><img src={p.user.avatar_url} alt="" width={64} height={64} className="rounded-full border border-white/10"/>
   <div><h1 className="text-2xl font-semibold">{p.user.name??p.user.login}</h1><a className="text-white/55 hover:text-white" href={p.user.html_url}>@{p.user.login}</a></div></div>
  <p className="mt-10 text-sm text-white/50">Estimated profile value</p>
  <p className="metal bg-clip-text text-6xl font-semibold tracking-tight text-transparent sm:text-8xl [-webkit-background-clip:text]"><Counter to={r2(s.total)}/></p>
  <p className="mt-2 text-sm text-white/45">Illustrative estimate, not a verified market or sale price.</p>
  <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-4">
   {[["Original repos",s.ranked.length],["Stars",s.stars],["Forks",s.forks],["Followers",p.user.followers]].map(([k,v])=>
    <div key={k as string} className="bg-graphite p-4"><dt className="text-sm text-white/50">{k}</dt><dd className="text-2xl font-medium">{(v as number).toLocaleString()}</dd></div>)}</dl>
  <ShareBar title={`${p.user.login} on DevWorth`} card={`/api/card?t=${encodeURIComponent("@"+p.user.login)}&v=${encodeURIComponent(usd(s.total))}&s=${encodeURIComponent("Estimated GitHub profile value")}`}/>
  <h2 className="mt-12 text-xl font-medium">Repositories by estimated value</h2>
  {s.ranked.length===0?<p className="mt-4 text-white/55">No original public repositories to value yet.</p>:
  <ol className="mt-4 divide-y divide-white/10 rounded-xl border border-white/10 bg-graphite">
   {s.ranked.slice(0,15).map(r=><li key={r.repo.name} className="flex items-center justify-between gap-4 p-4">
    <div className="min-w-0"><a href={r.repo.html_url} className="font-medium hover:underline">{r.repo.name}</a>
     <p className="truncate text-sm text-white/50">{r.repo.language??"No language"} · ★ {r.repo.stargazers_count} · {r.repo.forks_count} forks</p></div>
    <span className="shrink-0 tabular-nums">{usd(r.value)}</span></li>)}</ol>}
  <Method kind="profile" excluded={s.excludedForks} truncated={p.truncated}/>
 </article>)}
 catch(e){const m=e instanceof GhError?e.message:"Something went wrong. Try again.";
  return(<div role="alert" className="mt-16 rounded-xl border border-white/10 bg-graphite p-6"><h1 className="text-xl font-medium">Couldn’t calculate that profile</h1><p className="mt-2 text-white/60">{m}</p><a href="/" className="mt-4 inline-block underline">Try another search</a></div>)}}
