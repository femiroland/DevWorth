// DevWorth worth engine v2. Deterministic. Unknown inputs count as zero and are never guessed.
export type Repo={name:string;html_url:string;description:string|null;language:string|null;stargazers_count:number;forks_count:number;watchers_count:number;pushed_at:string;fork:boolean;archived:boolean;full_name?:string;owner?:{login:string;avatar_url:string}};
export const CAP={repo:25e6,profile:6e7,fol:6e5};
export const r2=(n:number)=>n<1e4?Math.round(n):+n.toPrecision(2);
export const usd=(n:number)=>"$"+r2(n).toLocaleString("en-US");
export const mult=(pushed?:string|null,now=Date.now())=>{if(!pushed)return .7;const d=(now-Date.parse(pushed))/864e5;return d<=90?1:d<=365?.7:.4};
export type Inp={stars:number;forks?:number|null;contrib?:number|null;pushed?:string|null};
export function repoBreakdown(x:Inp,now=Date.now()){
 const s=x.stars,f=Math.min(x.forks??0,s*1.5),c=x.contrib??0,any=s+f+c>0;
 const parts={stars:any?30*s**.95:0,forks:any?20*f**.9:0,contrib:any?400*c**.8:0,base:any?250:0};
 const raw=parts.stars+parts.forks+parts.contrib+parts.base,m=mult(x.pushed,now),g=(s>=1000&&x.forks!=null&&x.forks<s*.01)?.75:1;
 const uncapped=raw*m*g;return{...parts,raw,mult:m,guard:g,value:Math.min(CAP.repo,uncapped),capped:uncapped>CAP.repo}}
export const repoValue=(x:Inp,now?:number)=>repoBreakdown(x,now).value;
export const followerValue=(n:number)=>Math.min(CAP.fol,2*n**.9);
export const diminish=(a:number[])=>[...a].sort((x,y)=>y-x).reduce((t,v,i)=>t+v*(i<3?[1,.6,.4][i]:.25),0);
export function profileScore(repos:Repo[],followers:number,now=Date.now()){
 const original=repos.filter(r=>!r.fork&&!r.archived);
 const ranked=original.map(r=>({repo:r,value:repoValue({stars:r.stargazers_count,forks:r.forks_count,pushed:r.pushed_at},now)})).sort((a,b)=>b.value-a.value);
 const repoTotal=diminish(ranked.map(x=>x.value)),audience=followerValue(followers);
 return{ranked,repoTotal,audience,total:Math.min(CAP.profile,repoTotal+audience),excludedForks:repos.filter(r=>r.fork).length,
  stars:original.reduce((s,r)=>s+r.stargazers_count,0),forks:original.reduce((s,r)=>s+r.forks_count,0)}}
