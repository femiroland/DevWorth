"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {detect} from "@/lib/detect";
export default function Search(){
 const r=useRouter();const [q,setQ]=useState("");const [err,setErr]=useState("");
 function go(v:string){const d=detect(v);setErr("");
  if(d.error)return setErr(d.error);
  if(d.kind==="profile")return r.push(`/u/${d.value}`);
  if(d.kind==="website"){try{return r.push(`/site/${encodeURIComponent(new URL(/^https?:/i.test(d.value)?d.value:"https://"+d.value).hostname)}`)}catch{return setErr("That isn't a valid website address.")}}
  r.push(`/r/${d.value}`)}
 return(<form onSubmit={e=>{e.preventDefault();go(q)}} className="w-full max-w-2xl" noValidate>
  <div className="flex flex-col gap-3 sm:flex-row">
   <label htmlFor="q" className="sr-only">GitHub username, repository, or website</label>
   <input id="q" value={q} onChange={e=>setQ(e.target.value)} placeholder="username, owner/repo, or website" aria-invalid={!!err} aria-describedby="qe" autoComplete="off" autoCapitalize="off" spellCheck={false}
    className="h-14 flex-1 rounded-full border border-white/10 bg-white/5 px-6 backdrop-blur text-lg placeholder:text-white/35 focus:border-silver"/>
   <button className="metal h-14 rounded-full px-7 font-semibold text-ink transition active:scale-[.98]">Calculate worth</button></div>
  <p id="qe" role="alert" className="mt-3 min-h-6 text-sm text-silver">{err}</p>
  <p className="text-sm text-white/50">Try{" "}{["torvalds","gaearon","sindresorhus"].map(n=>
   <button type="button" key={n} onClick={()=>{setQ(n);go(n)}} className="mr-3 underline decoration-white/20 underline-offset-4 hover:text-white">{n}</button>)}</p>
 </form>)}
