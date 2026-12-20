import CompareForm from "@/components/CompareForm";import {detect} from "@/lib/detect";import {getProfile,getRepo,GhError} from "@/lib/github";import {profileScore,repoValue,usd} from "@/lib/score";
export const metadata={title:"Compare · DevWorth"};
async function load(raw:string){const d=detect(raw);
 if(d.kind==="profile"){const p=await getProfile(d.value),s=profileScore(p.repos,p.user.followers);return{kind:"profile",name:p.user.login,value:s.total,stars:s.stars,extra:`${s.ranked.length} original repos · ${p.user.followers.toLocaleString()} followers`}}
 if(d.kind==="repo"){const {repo,contributors}=await getRepo(d.value);return{kind:"repo",name:repo.full_name,value:repoValue({stars:repo.stargazers_count,forks:repo.forks_count,contrib:contributors,pushed:repo.pushed_at}),stars:repo.stargazers_count,extra:`${repo.forks_count.toLocaleString()} forks · ${contributors.toLocaleString()} contributors`}}
 throw new GhError(400,d.error??"Compare two GitHub profiles or two repositories.")}
export default async function Page({searchParams}:{searchParams:Promise<{a?:string;b?:string}>}){
 const {a="",b=""}=await searchParams;let out=null,err="";
 if(a||b){try{const [x,y]=await Promise.all([load(a),load(b)]);if(x.kind!==y.kind)throw new GhError(400,"Compare two profiles or two repositories, not one of each.");out=[x,y]}catch(e){err=e instanceof GhError?e.message:"Something went wrong. Try again."}}
 const hi=out?Math.max(out[0].value,out[1].value,1):1;const w=out&&out[0].value>=out[1].value?0:1;
 return(<div className="pt-6"><h1 className="text-3xl font-semibold">Compare</h1><p className="mt-2 max-w-2xl text-white/60">Paste two GitHub profile or repository URLs. The engine weighs both with the same rules and caps.</p>
  <CompareForm a={a} b={b}/>{err&&<p role="alert" className="mt-4 text-silver">{err}</p>}
  {out&&<><div className="mt-10 grid gap-4 sm:grid-cols-2">{out.map((o,i)=><div key={i} className="rounded-2xl border border-white/10 bg-white/[.04] p-6 backdrop-blur"><p className="text-sm text-white/50">{o.kind}{i===w?" · higher value":""}</p><p className="mt-1 text-lg font-medium">{o.name}</p><p className="metal mt-3 bg-clip-text font-mono text-4xl font-semibold text-transparent [-webkit-background-clip:text]">{usd(o.value)}</p>
   <div className="mt-4 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-silver" style={{width:`${o.value/hi*100}%`}}/></div><p className="mt-4 text-sm text-white/55">★ {o.stars.toLocaleString()} · {o.extra}</p></div>)}</div>
  <p className="mt-6 text-white/70">{out[w].name} is estimated at {out[1-w].value>0?(out[w].value/out[1-w].value).toFixed(1)+"×":"far more than"} {out[1-w].name}. Illustrative estimates, not market prices.</p></>}</div>)}
