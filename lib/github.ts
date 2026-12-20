import {Repo} from "./score";
export class GhError extends Error{constructor(public status:number,m:string){super(m)}}
async function req(path:string,nf="Not found on GitHub."){
 const h:Record<string,string>={Accept:"application/vnd.github+json","User-Agent":"devworth"};
 if(process.env.GITHUB_TOKEN)h.Authorization=`Bearer ${process.env.GITHUB_TOKEN}`;
 const res=await fetch("https://api.github.com"+path,{headers:h,next:{revalidate:3600}});
 if(res.status===404)throw new GhError(404,nf);
 if(res.status===403||res.status===429){const reset=res.headers.get("x-ratelimit-reset");const mins=reset?Math.max(1,Math.ceil((+reset*1000-Date.now())/6e4)):null;
  throw new GhError(429,`GitHub's rate limit was reached.${mins?` Try again in about ${mins} min.`:""}`)}
 if(!res.ok&&res.status!==204)throw new GhError(502,"GitHub is unavailable right now. Try again shortly.");
 return res}
const gh=async<T,>(p:string,nf?:string)=>(await req(p,nf)).json() as Promise<T>;
export async function getProfile(user:string){
 if(!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(user))throw new GhError(400,"That isn't a valid GitHub username.");
 const nf="No public GitHub user with that name.";
 const [u,repos]=await Promise.all([gh<{login:string;avatar_url:string;name:string|null;bio:string|null;followers:number;public_repos:number;html_url:string}>(`/users/${user}`,nf),gh<Repo[]>(`/users/${user}/repos?per_page=100&sort=pushed`,nf)]);
 return{user:u,repos,truncated:u.public_repos>100}}
export async function getRepo(full:string){
 if(!/^[\w.-]+\/[\w.-]+$/.test(full))throw new GhError(400,"That isn't a valid owner/repo.");
 const nf="No public repository with that name.";
 const [repo,c]=await Promise.all([gh<Repo&{full_name:string;owner:{login:string;avatar_url:string}}>(`/repos/${full}`,nf),req(`/repos/${full}/contributors?per_page=1&anon=true`,nf)]);
 let contributors=0;const link=c.headers.get("link"),m=link?.match(/[?&]page=(\d+)>; rel="last"/);
 if(m)contributors=+m[1];else if(c.status===200){contributors=((await c.json()) as unknown[]).length}
 return{repo,contributors}}
