import {getRepo,getProfile} from "@/lib/github";import {repoValue,profileScore,usd} from "@/lib/score";
export const revalidate=3600;export const metadata={title:"Leaderboard · DevWorth"};
const REPOS=["kubernetes/kubernetes","facebook/react","torvalds/linux","microsoft/vscode","golang/go","rust-lang/rust","ohmyzsh/ohmyzsh","tensorflow/tensorflow","vuejs/core","flutter/flutter"];
const USERS=["torvalds","gaearon","sindresorhus","yyx990803","tj","addyosmani"];
const ok=<T,>(r:PromiseSettledResult<T>)=>r.status==="fulfilled"?[r.value]:[];
export default async function Page(){
 const [rr,pp]=await Promise.all([Promise.allSettled(REPOS.map(getRepo)),Promise.allSettled(USERS.map(getProfile))]);
 const repos=rr.flatMap(ok).map(x=>({n:x.repo.full_name,stars:x.repo.stargazers_count,c:x.contributors,v:repoValue({stars:x.repo.stargazers_count,forks:x.repo.forks_count,contrib:x.contributors,pushed:x.repo.pushed_at})})).sort((a,b)=>b.v-a.v);
 const users=pp.flatMap(ok).map(p=>{const s=profileScore(p.repos,p.user.followers);return{n:p.user.login,f:p.user.followers,stars:s.stars,v:s.total}}).sort((a,b)=>b.v-a.v);
 const T=({h,rows}:{h:string[];rows:(string|number)[][]})=>(<div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[.03] backdrop-blur"><table className="w-full text-left text-sm"><thead className="text-white/50"><tr>{h.map(x=><th key={x} className="p-3 font-normal">{x}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i} className="border-t border-white/10">{r.map((c,j)=><td key={j} className="p-3 font-mono">{c}</td>)}</tr>)}</tbody></table></div>);
 return(<div className="pt-6"><h1 className="text-3xl font-semibold">Leaderboard</h1>
  <p className="mt-2 max-w-2xl text-white/60">A reference set chosen by DevWorth, not user submissions. Live public GitHub data, scored by the same engine and refreshed hourly. Ranked by estimated value.</p>
  <h2 className="mt-10 text-xl font-medium">Repositories</h2><div className="mt-3"><T h={["#","Repository","Stars","Contributors","Value"]} rows={repos.map((r,i)=>[i+1,r.n,r.stars.toLocaleString(),r.c.toLocaleString(),usd(r.v)])}/></div>
  <h2 className="mt-10 text-xl font-medium">Profiles</h2><div className="mt-3"><T h={["#","Profile","Followers","Original stars","Value"]} rows={users.map((u,i)=>[i+1,u.n,u.f.toLocaleString(),u.stars.toLocaleString(),usd(u.v)])}/></div>
  {(repos.length<REPOS.length||users.length<USERS.length)&&<p className="mt-4 text-sm text-white/50">Some entries couldn’t load, usually from GitHub’s rate limit. Set GITHUB_TOKEN to raise it.</p>}
  <p className="mt-10 text-sm text-white/50">A user-driven website leaderboard needs stored results, which this version doesn’t keep. Websites are scored on demand.</p></div>)}
