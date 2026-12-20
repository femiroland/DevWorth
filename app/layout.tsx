import "./globals.css";import type {Metadata} from "next";
const url=process.env.NEXT_PUBLIC_SITE_URL??"https://devworth.ai";
const og="/api/card?t="+encodeURIComponent("What’s your GitHub profile worth?");
export const metadata:Metadata={metadataBase:new URL(url),title:"DevWorth: What’s your GitHub profile worth?",description:"Explore the estimated value of your GitHub profile, repositories, and websites.",
 openGraph:{title:"DevWorth",description:"What’s your GitHub profile worth?",type:"website",images:[{url:og,width:1200,height:630}]},twitter:{card:"summary_large_image",images:[og]}};
const L=({h,c}:{h:string;c:[string,string][]})=>(<div><h4 className="mb-3 font-mono text-xs text-white/50">{h}</h4>{c.map(([t,u])=><a key={t} href={u} className="block py-1 text-sm text-silver hover:text-white">{t}</a>)}</div>);
export default function Root({children}:{children:React.ReactNode}){return(<html lang="en"><body>
 <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3">Skip to content</a>
 <header className="sticky top-0 z-10 border-b border-white/10 bg-ink/70 backdrop-blur-xl"><nav aria-label="Main" className="mx-auto flex max-w-5xl items-center gap-1 px-5 py-3 text-sm"><a href="/" className="mr-auto font-semibold tracking-tight">DevWorth</a>
  {[["Calculator","/"],["Leaderboard","/leaderboard"],["Compare","/compare"],["Privacy","/privacy"]].map(([t,u])=><a key={t} href={u} className="rounded-full px-3 py-1.5 text-white/60 hover:bg-white/10 hover:text-white">{t}</a>)}</nav></header>
 <main id="main" className="mx-auto max-w-5xl px-5 pb-24">{children}</main>
 <footer className="border-t border-white/10 bg-black/40"><div className="mx-auto grid max-w-5xl gap-8 px-5 py-12 sm:grid-cols-4"><div><p className="font-semibold">DevWorth</p><p className="mt-2 text-sm text-white/50">Illustrative valuations from public data. No account needed.</p></div>
  <L h="PRODUCT" c={[["Calculator","/"],["Leaderboard","/leaderboard"],["Compare","/compare"]]}/><L h="VALUE" c={[["Profiles","/"],["Repositories","/r/facebook/react"],["Websites","/site/github.com"]]}/><L h="LEGAL" c={[["Privacy","/privacy"]]}/></div>
  <p className="mx-auto max-w-5xl border-t border-white/10 px-5 py-5 text-xs text-white/45">All dollar figures are illustrative estimates, not verified market or sale prices.</p></footer></body></html>)}
